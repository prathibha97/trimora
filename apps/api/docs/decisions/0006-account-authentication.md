# ADR 0006 — Optional account authentication

Status: accepted product scope, 2026-11-30. Google and GitHub sign-in with optional guest compression confirmed by the user. Technical baseline below is pending implementation and deployment verification.

## Scope and ownership

Guest compression remains free without signup. Accounts support returning identity and access to the account's still-retained jobs. Login never extends image retention or restores expired/deleted files. Subscriptions remain later work; authentication and billing entitlements are separate boundaries.

ADR 0003 continues to govern guest bearer credentials only. This ADR supersedes its launch-wide statements that accounts/cookies are deferred. The memory-only/no-recovery policy applies to guests; account users recover access by signing in again with the same provider identity.

Use a stable internal owner record for each account, independent of its sessions. Jobs and idempotency remain scoped to owner ID. Multiple sessions of an account resolve to that same owner. Guest owners remain separate. Signing in does **not** automatically transfer guest jobs: keep the guest workspace/credential until the user explicitly switches workspace, or warn before discarding it. No silent resubmission. A future claim/merge feature needs proof of both identities and transactional ownership/idempotency rules.

## Authentication boundary

Keep account auth in Go to fit the project's learning goal; do not introduce a second TypeScript identity database. Use maintained OAuth2 and OIDC libraries, not custom protocol or JWT verification. Google uses validated OIDC subject; GitHub uses its authenticated user API's stable ID. Never use display name, username, email, or a browser-supplied user ID as identity. Unique provider+subject maps to one account. Do not automatically link accounts with matching emails. Launch offers no identity-linking UI; signing into a different provider creates a separate account.

Authorization-code flow: allowlisted provider, exact registered redirect URI, S256 PKCE where the provider supports it, single-use random state bound to a short-lived browser transaction cookie and server record; Google also requires nonce and issuer/audience/signature/time validation. Set transaction expiry to 10 minutes; consume atomically and reject replay/mismatch. Allow only relative allowlisted return paths, never arbitrary redirects. Never put app session tokens in callback URLs. Request minimum profile scopes; do not retain provider access/refresh tokens after identity resolution unless a future feature requires them.

Issue a fresh opaque random account session credential after login; persist only its hash and internal session/user/owner IDs. Rotate at authentication; never upgrade an existing guest secret into an account credential. Planned limits: 7-day absolute session lifetime and 24-hour idle timeout, enforced server-side. Rate-limit idle timestamp updates without bypassing expiry. Logout immediately revokes one session; logout-all requires fresh authentication (within 10 minutes), revokes all account sessions, and expires the current cookie. Do not report revocation success if persistence fails. Account disable/deletion invalidates access. Full account deletion/export remains an explicit prelaunch privacy task, not an implied implemented feature.

## Browser and deployment

Use a host-only `__Host-trimora_session` cookie: Secure, HttpOnly, SameSite=Lax, Path=/, no Domain, bounded Max-Age. Keep account secrets out of JavaScript and browser storage. OAuth transaction cookies use the same protections and short expiry. Loopback development must have an explicit separate cookie configuration; never weaken production settings.

Expose Go `/v1/*` through the frontend's same-origin reverse proxy. The Go service remains an independently testable backend, but browser account requests use the web origin, avoiding third-party cookie dependence. Configure proxy cookie/header preservation, body/streaming limits, timeouts, and exact public callback URLs before deployment; do not assume the current Vercel setup already provides this. Trust only configured proxy headers. Arbitrary Vercel preview hosts are not OAuth callback allowlists; use a registered stable environment.

Cookie authentication requires CSRF protection: exact Origin checks plus a session-bound synchronizer token on unsafe account requests, including cookie-authenticated uploads/cancel/delete and logout. Expose a no-store endpoint to obtain the token only after authentication. Login initiation is a same-origin POST with an exact Origin check; callback uses its one-use browser-bound state because the provider redirects cross-site. GET endpoints never mutate jobs. Keep cookies SameSite=Lax for top-level OAuth callbacks; do not rely on SameSite or CORS as the sole CSRF defense.

A shared principal resolver accepts either guest bearer or account cookie. Reject ambiguous requests containing both; never fall back to guest access when an account credential fails validation. Normalize verified identities into an internal owner ID and keep all existing ownership checks. Account expiration returns 401; the client may sign in again to regain the same owner, without replaying mutations blindly. Guests keep ADR 0003's lifetime reservation; accounts instead retain jobs under stable owners across session expiry. Both use fixed result retention and the same bounded queue/processing deadlines.

Downloads use the same protected job route. The adapter may fetch with the account cookie (same-origin) or guest bearer and build local Blob URLs. Return private/no-store, safe filenames, and owner-scoped 404s. Revoke local Blob URLs on workspace switch/signout; already downloaded bytes cannot be recalled.

## Planned HTTP contract

All routes below are unimplemented; HTTP stubs return 501.

| Method and path | Behavior |
| --- | --- |
| POST `/v1/auth/{provider}/login` | Check Origin, create transaction, set short-lived transaction cookie, return 303 to provider |
| GET `/v1/auth/{provider}/callback` | Validate browser-bound state/code, create account session cookie, return 303 to allowlisted local path |
| GET `/v1/auth/me` | 200 `{user:{id,displayName},session:{expiresAt}}`; otherwise 401; never return hashes/tokens |
| GET `/v1/auth/csrf` | 200 `{csrfToken}` for live account session, no-store |
| POST `/v1/auth/logout` | CSRF-protected session revocation and cookie expiry; 204 only after successful revocation |
| POST `/v1/auth/logout-all` | CSRF + fresh-auth check, revoke account sessions; 204 |

Existing guest `/v1/sessions` remains. Public health/capabilities/session/login endpoints need abuse limits. Common JSON errors apply except successful browser redirects. No passwords, password reset, magic-link email delivery, provider linking, or JWT refresh endpoint at launch. Account recovery uses the provider; losing that provider has no email-based bypass.

## Implementation and evidence — P03-A

- Select and pin maintained OAuth/OIDC libraries; register Google/GitHub apps separately per environment. Keep client secrets server-only; do not provision accounts or commit secrets in the scaffold.
- Add users, provider identities, stable owners, hashed account sessions, single-use browser-bound login transactions, and constraints/migrations. Extend consumer-owned repository interfaces only while implementing their use cases.
- Implement service and HTTP stubs, provider adapters, safe cookie configuration, CSRF, principal resolution, and transactional session revocation.
- Test state/nonce/PKCE mismatches and replay, open redirects, cookie flags, CSRF, concurrent first login, provider outages, session fixation, idle/absolute expiry, logout/revocation, and no automatic email linking.
- Test guest/account/foreign-owner isolation, ambiguous credentials, cross-session account access, no automatic guest-job transfer, and fixed retention after re-login.
- Before public launch: implement account deletion/export policy, data minimization, safe security events, source/account/global throttles, and privacy copy. No retained images beyond advertised TTL.
- P09 frontend: sign-in screen, provider buttons, callback errors, current-user menu, signout, guest/account workspace switch, expired session recovery, and CSRF-aware adapter. Keep mock mode unchanged until backend acceptance passes.

## Sources and revisit triggers

[Go OAuth2 library](https://pkg.go.dev/golang.org/x/oauth2), [OAuth Security BCP](https://www.rfc-editor.org/rfc/rfc9700.html), and [OWASP Session Management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) inform protocol/session controls. Product choices and cookie/proxy deployment are Trimora decisions. Revisit managed auth or an identity service if implementing and maintaining these controls exceeds project scope; revisit linking, passkeys/MFA and persistent account history separately.
