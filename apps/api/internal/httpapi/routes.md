# Route implementation map

All routes below are planned. There is no server/router implementation yet.

| Route | Phase | Responsibility | Minimum useful test |
|---|---|---|---|
| `GET /healthz` | P01 | Process liveness | Does not require a database round trip |
| `GET /readyz` | P01/P04 | Dependency readiness | 503 when required dependencies are unavailable |
| `GET /v1/capabilities` | P01/P02 | Actual formats, limits, retention, metadata support | Matches configured limits and proven codec support |
| `POST /v1/sessions` (ADR 0003) | P00/P03 | Fixed-lifetime accountless owner token; 201 + no-store | Random, expiring, scoped; no signup |
| `POST /v1/jobs` | P03/P04 | Bounded multipart upload, settings, idempotency, queue | Replay returns same job; changed payload returns 409 |
| `GET /v1/jobs/{id}` | P04 | Current state and eligible result | Other owner cannot read it; expired result is not exposed |
| `POST /v1/jobs/{id}/cancel` | P05 | Durable cancellation request | Completion/cancel race has a defined outcome |
| `DELETE /v1/jobs/{id}` | P06 | Immediate access revocation + physical deletion | Repeated deletion is harmless; other owner cannot delete |
| `GET /v1/jobs/{id}/download` | P06/P07 | Correct bytes/type/name and expiry enforcement | Expired result returns 410, never a JSON file download |

Use `net/http` and its method/path ServeMux patterns initially. Add middleware for request IDs, safe logging, recovery, CORS, request size/time limits, owner scope, and quotas as their phases require them. Keep public error shapes consistent with `dto.go` and the shared API contract.

Input `settings` is a JSON string inside multipart form data, not a JSON-encoded browser File. Bound the whole request, each file, settings text, file count, and decoded pixel dimensions separately.

## Optional account routes — P03-A

See [ADR 0006](../../docs/decisions/0006-account-authentication.md) for login/callback/me/csrf/logout/logout-all endpoints and deployment requirements. Placeholders are in `auth.go`; use `RequirePrincipal` for guest-or-account job routes and `ProtectAccountMutation` for unsafe cookie requests. All are unimplemented. Guest bearer requests keep ADR 0003; accounts use revocable HttpOnly cookies through the same-origin proxy. Reject ambiguous credentials.
