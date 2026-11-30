# Backend function map

These are typed implementation exercises, not a working backend. Each unfinished function returns `scaffold.ErrNotImplemented` (wrapped with its name); HTTP handler placeholders return **501**. Constructors and middleware deliberately fail until implemented. The API/worker entry points still exit with the scaffold notice.

## Implementation order

| Phase | File | Functions to implement | Completion evidence |
| --- | --- | --- | --- |
| P00 | [ownership decision](decisions/0003-anonymous-ownership.md) | Reviewed: implement accepted ADR 0003 during P03 | Memory-only bearer, fixed expiry, authenticated downloads; no recovery |
| P01 | [config/config.go](../internal/config/config.go) | `Load`, `Validate` | Invalid/missing settings fail clearly; valid settings load |
| P01 | [observability/logger.go](../internal/observability/logger.go) | `NewLogger` | Structured logs without credentials or private image data |
| P01 | [httpapi/server.go](../internal/httpapi/server.go) | `NewRouter`, `NewServer`, `Serve`, `Health`, `Ready`, `Capabilities` | Real HTTP checks and bounded graceful shutdown |
| P01 | [httpapi/middleware.go](../internal/httpapi/middleware.go) | `RequestID`, `Recover` | ID propagation and safe panic responses |
| P01 | [app/run.go](../internal/app/run.go), [cmd/api](../cmd/api/main.go) | `RunAPI`, then replace scaffold startup in `main` | Startup/shutdown release dependencies correctly |
| P02 | [job/validation.go](../internal/job/validation.go) | `ValidateSettings`, `OutputDimensions` | Table tests for limits, resizing, invalid settings |
| P02 | [imageproc/processor.go](../internal/imageproc/processor.go) | `NewEngine`, `Inspect`, `Process`, `Close` | Real fixtures verify encoding, orientation, transparency, metadata, and resource limits |
| P03 | [storage/filesystem.go](../internal/storage/filesystem.go) | `NewFileStore`, `resolveKey`, `Put`, `Open` | Private bounded atomic writes and path isolation |
| P03 | [postgres/store.go](../internal/postgres/store.go) | `Open`, `CreateOrReplay`, `CreateSession`, `FindSessionByTokenHash` | Select a driver, write migrations, test transactions against PostgreSQL |
| P03 | [session/service.go](../internal/session/service.go) | `Create`, `Authenticate` | Follow ADR 0003; store hashes, enforce fixed expiry |
| P03 | [job/service.go](../internal/job/service.go), [job/validation.go](../internal/job/validation.go) | `Create`, `Fingerprint` | Idempotent upload replay/conflict handling and partial-upload cleanup |
| P03 | [httpapi/server.go](../internal/httpapi/server.go), [middleware](../internal/httpapi/middleware.go) | `CreateSession`, `CreateJob`, `RequireOwner` | Multipart limits and owner isolation |
| P04 | [worker/runner.go](../internal/worker/runner.go), [postgres/store.go](../internal/postgres/store.go) | `Run`, `ProcessClaim`, `Claim`, `Get` | Durable claims and bounded execution |
| P04 | [job/service.go](../internal/job/service.go), [httpapi/server.go](../internal/httpapi/server.go), [app/run.go](../internal/app/run.go) | `Get`, `GetJob`, `RunWorker`, worker `main` | Jobs survive process restart and expose real status |
| P05 | [worker/runner.go](../internal/worker/runner.go), [postgres/store.go](../internal/postgres/store.go) | `WatchClaim`, `RenewLease`, `Complete`, `Fail`, `CancelRequested`, `MarkCanceled`, `ReclaimExpired` | Lease fencing, retry limits, crash recovery, joined goroutines |
| P05 | [job/validation.go](../internal/job/validation.go), [job/service.go](../internal/job/service.go), [httpapi/server.go](../internal/httpapi/server.go) | `ValidateTransition`, `Cancel`, `RequestCancel` adapter, `CancelJob` | Terminal states remain stable under cancel/complete races |
| P06 | [cleanup/reconciler.go](../internal/cleanup/reconciler.go), [postgres/store.go](../internal/postgres/store.go) | `Run`, `Sweep`, `SweepOrphans`, `Candidates`, `Revoke`, `MarkCleaned`, `ObjectReferenced` | Retryable deletion, expiry, and safe orphan cleanup |
| P06 | [storage/filesystem.go](../internal/storage/filesystem.go), [job/service.go](../internal/job/service.go), [httpapi/server.go](../internal/httpapi/server.go) | `Delete`, `List`, job `Delete`, `MarkDeleted` adapter, `DeleteJob`, `Download` | Immediate revocation and authorized private downloads |
| P07 | [httpapi/middleware.go](../internal/httpapi/middleware.go) | `CORS`, `RateLimit` | Explicit origins, quotas, trusted proxy handling |
| P08–P09 | [full roadmap](../TODO.md) | Add remaining metrics, profiling, deployment, and frontend adapter work | Real evidence and integration acceptance checks |

## Account authentication — P03-A

Follow [ADR 0006](decisions/0006-account-authentication.md). Implement `auth.Service.BeginLogin`, `CompleteLogin`, `Authenticate`, `CurrentUser`, `Logout`, and `RevokeAllSessions` in [auth/service.go](../internal/auth/service.go). Matching [HTTP stubs](../internal/httpapi/auth.go) cover login, callback, current user, CSRF, logout, and logout-all. Add provider/repository/principal adapters and real security tests during implementation. Guest compression stays available.

## Working through a function

1. Read its `TODO(Pxx)` and test hints, then the matching roadmap section and shared API contract.
2. Adjust these initial signatures if your accepted design needs it. Interfaces belong to their consumers; the PostgreSQL adapter has compile-time interface assertions.
3. Replace the entire placeholder return with real behavior. Preserve cancellation, error handling, and ownership boundaries.
4. Add meaningful behavior tests, including failure/concurrency cases where applicable. Do not add tests that merely assert a placeholder returns an error.
5. Complete the phase acceptance check before marking a roadmap item done.

`scaffold.NotImplemented` is a temporary helper, not production error handling. Remove each use as you implement that operation. HTTP placeholders currently return plain-text 501 responses; replace them with the contract's real JSON/error and streaming behavior. No middleware is wired, no route is serving, and no database driver or image codec is selected.

These stubs cover the main implementation boundaries, not every future helper or feature. Migrations, signing details, metrics, retries/backoff policy, deployment, and frontend integration still require design and implementation under the roadmap.

## Navigation and verification

From `apps/api`:

```sh
rg 'TODO\(P[0-9]+' cmd internal
rg 'scaffold.NotImplemented|StatusNotImplemented' internal
go test ./...
go vet ./...
make build
```

At this stage the Go commands verify compilation/static checks; there are no behavior tests yet. Do not treat successful compilation as a working backend.
