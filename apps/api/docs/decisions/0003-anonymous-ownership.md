# ADR 0003 — Anonymous ownership for free launch

Status: accepted guest-only design baseline, 2026-11-30. [ADR 0006](0006-account-authentication.md) supersedes launch-wide account/cookie deferrals and adds optional accounts; all lifetime/no-recovery rules below apply to guests only. Implementation remains P03–P09 work.

## Context and review

Free launch needs no accounts, passwords, email, or billing. Opaque job IDs alone do not authorize access. The earlier proposal left token recovery, lifetime extension, and browser image authentication unresolved. This decision settles those points without implementing authentication or changing the frontend mock.

## Decision

### Credentials and transport

`POST /v1/sessions` creates a fresh anonymous owner and returns 201 with `{ "token": "<opaque bearer credential>", "expiresAt": "<RFC3339 UTC>" }`. It accepts no caller-selected owner or token. Send `Cache-Control: no-store`. Generate at least 32 random bytes with Go `crypto/rand`, encode with unpadded base64url, and store only its SHA-256 hash plus a separate random owner ID and timestamps. Random high-entropy tokens do not need password hashing. Never return the persisted hash or accept an owner ID as authority.

Use HTTPS in production and `Authorization: Bearer <token>` for **every** job operation, including downloads. Loopback HTTP is local development only. Do not accept session credentials in URLs, multipart bodies, or cookies. Reject malformed/oversized credentials before database lookup; never log credentials or authorization headers. This is a private opaque session mechanism, not an OAuth authorization server or a JWT system.

Public endpoints are health, readiness (without private diagnostics), capabilities, and session issuance. Apply issuance/source/global quotas before public launch; creating new sessions must not bypass global or source limits. CORS allows explicit frontend origins and required methods/headers, including Authorization and Idempotency-Key. Expose Location, Retry-After, and Content-Disposition. CORS is not authorization; no credentialed cookie mode is needed.

### Browser lifecycle and token loss

The future remote adapter owns one shared, lazily initialized issuance promise per tab so concurrent uploads use one owner. Keep its credential only in memory, never localStorage, sessionStorage, IndexedDB, persisted application state, URLs, or analytics. A reload, closed tab, or lost token loses access to old jobs. Other tabs are independent. There is no anonymous recovery, refresh token, account linking, or token rotation in v1.

Do not issue a replacement token and retry an old job operation automatically: it belongs to a different owner. Surface lost-session state; preserve original browser Files where still available, and require an explicit new submission. Unknown outcomes after network failure are retried with the same token and idempotency key while that session remains live. Already accepted jobs continue independently and expire normally even after token loss.

This consciously accepts JavaScript/XSS exposure of a live in-memory token. Keep a restrictive CSP and avoid unsafe scripts/HTML. An HttpOnly cookie/BFF would reduce token extraction but adds cookie/CSRF and deployment boundaries; reconsider it for persistent accounts or durable browser sessions.

### Fixed lifetimes and admission

Session expiry is fixed at issuance: `created_at + SESSION_TTL` (planned default 2h). Authentication requires server time strictly before expiry; polling, downloads, idempotent replay, and new submissions never extend it. This replaces the earlier sliding-extension proposal.

Define Q = maximum queue wait, J = hard processing/recovery budget after first claim (all retries, lease recovery and backoff included), R = result retention, G = 60 seconds admission grace. Validate positive durations and `SESSION_TTL >= Q + J + R + G`. A new job is admitted only if the live session has at least that much remaining time. With current examples this is 5m + 1m + 1h + 1m = 67m. A valid session with less time gets 409 `session_near_expiry`; do not silently replace its credential while older jobs still need it. The UI can finish/download old jobs, then start a new workspace session explicitly.

An accepted job must start or fail by its queue deadline; retries must never reset the overall processing deadline. At completion set result expiry once to completion time + R, which must be before owner expiry. Enforce both deadlines even if cleanup is delayed. Idempotent replay of an existing job does not re-run admission or extend any deadline. Persist enough owner/job state for cleanup after session expiry; do not cascade-delete metadata before object reconciliation. These constraints require new schema/deadline fields during implementation.

### Authorization, errors, and replay

Derive owner ID solely from the validated stored token hash. Scope reads, cancellations, deletions, downloads, and idempotency queries by owner. Use unique `(owner_id, idempotency_key)` and a canonical content/settings fingerprint. Same owner/key/payload replays; changed payload returns 409. Different owners may reuse a key without seeing each other's jobs. Check existing replay before charging new-job quota; enforce streaming/request bounds regardless.

Missing, invalid, or expired tokens return 401 `unauthorized` with `WWW-Authenticate: Bearer` and the common error envelope. A live owner requesting another owner's job gets the same 404 `job_not_found` as an unknown ID, before exposing status/expiry. An authorized expired result returns 410 `expired`. A deleted own job is hidden from reads/downloads; retain an owner-scoped tombstone for idempotent DELETE responses. A foreign DELETE must not modify anything and returns 404. Dependency failure is 503, not an authentication failure.

### Downloads and deletion

`result.url` is the API's protected download route, not a public or signed object URL. The adapter fetches bytes with Authorization, validates HTTP status, then creates a local Blob URL for preview/download and uses authenticated bytes for ZIP assembly. Revoke local URLs on removal, expiry, disposal, and replacement. Download responses use `Cache-Control: private, no-store` and safe content headers. Never embed a bearer token in an image URL. Signed URLs and the signing key are deferred; if introduced later, they need a separate capability lifetime/revocation decision.

Authorize and check deletion/expiry immediately before opening/streaming output. Revocation blocks new requests; it cannot recall bytes already downloaded or reliably retract an in-flight transfer. The deletion contract must distinguish access revocation from eventual physical cleanup: return 204 only after known objects are removed; return 503 `deletion_pending` when access is revoked but physical cleanup needs retries. Repeated owner DELETE retries cleanup; only acknowledge server deletion in the UI after 204. Do not purge tombstones before their documented replay/cleanup window.

## Alternatives and consequences

Job-ID-only access is rejected because leaked identifiers would grant mutation rights. Persistent browser bearer storage is rejected because it increases credential exposure. Signed download links are deferred because they add leaked-link/revocation semantics. Cookie/BFF sessions remain a future option; launch has no persistent account recovery promise.

Users must download before expiry and keep the tab open. The adapter must explain reload/session loss before integration. Files still on the server are removed by retention/cleanup even if credentials disappear. Subscriptions later require a separate account/ownership migration decision; never infer identity or auto-merge owners from IP addresses.

## Required acceptance evidence

- Two owners cannot read, cancel, delete, download, or replay one another's jobs, even with known IDs/keys; foreign and absent IDs have equivalent public responses.
- Session creation uses cryptographic randomness, persists only hashes, emits no-store, and does not disclose tokens through logs/errors.
- Missing/malformed/expired tokens, exact expiry boundaries, DB outages, CORS preflight, and issuance abuse have explicit tests.
- Concurrent first uploads share one token; lost tokens do not cause silent old-job retries under a new owner.
- Near-expiry admission, replay near expiry, queue timeout, cumulative retries, fixed retention, and cleanup after owner expiry are tested with controlled time.
- Browser preview/download/ZIP uses authenticated fetch and disposes Blob URLs; no bearer credential reaches browser storage or URLs.
- Delete failures retain immediate revocation, return retryable errors, reconcile physical bytes, and never falsely acknowledge deletion.

## Evidence and revisit triggers

Bearer transport guidance: [RFC 6750](https://www.rfc-editor.org/rfc/rfc6750.html), especially header transport and URI leakage. Browser-storage guidance: [OWASP HTML5 Security](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html). Session entropy/lifecycle guidance: [OWASP Session Management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html). These support the controls; the fixed lifetime, no-recovery product policy and download adapter are Trimora design decisions.

Revisit for persistent history, accounts/subscriptions, cross-device recovery, larger results that make Blob buffering impractical, or a deployment requiring cookie/BFF sessions. No backend behavior has been implemented by accepting this ADR.
