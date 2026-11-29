# Testing and portfolio evidence — P01 to P09

## Tests that demonstrate useful behavior

| Area | What to prove |
|---|---|
| Config/HTTP | Invalid settings fail clearly; capabilities match reality; handlers respect body/time limits and error shapes |
| Ownership | A valid token for one owner cannot read/cancel/delete another owner's job; expired credentials have defined behavior |
| Processing | Static JPEG/PNG/WebP work; orientation/alpha/background/resize rules are correct; unsupported animation/corruption is rejected |
| Persistence | Migrations work from empty DB; state survives restarts; concurrent replay is idempotent |
| Worker | Two workers cannot own the same live claim; concurrency stays bounded; stale completion is rejected |
| Failure handling | Deadlines, cancellation, lease reclaim, transient retry, and partial batch success work |
| Storage | Bounded streaming, atomic writes, path containment, orphan reconciliation, idempotent delete |
| Expiry | Read-time revocation works even when periodic cleanup or object deletion is delayed |
| Downloads | Exact image bytes/type/name, safe headers, CORS, signed URL expiry, and no accidental JSON error downloads |
| Shutdown | Busy workers stop/drain correctly; pending work is recoverable; resources are not leaked |

Use `httptest` for HTTP behavior and real disposable PostgreSQL for transaction/locking semantics. Avoid testing PostgreSQL claims with only a fake repository. Use temporary directories for filesystem integration tests. Keep clocks/deadlines controllable so expiry and lease tests do not rely on long sleeps.

## Verification commands

```sh
go test ./...
go test -race ./...
go vet ./...
go test -bench=. -benchmem ./internal/imageproc/...
```

The scaffold currently has no behavior tests; add them as each phase is implemented. A successful scaffold compile is not evidence that jobs work. If native codecs require setup, document it and ensure CI actually runs those tests instead of silently skipping the important path.

## Benchmark record template

- Revision and exact command:
- Go, codec, native library, and OS versions:
- CPU/RAM and container/resource limits:
- Fixture sources, sizes, dimensions, formats, and counts:
- Output settings and worker/codec thread counts:
- Queue wait, processing latency (including percentiles), throughput:
- Peak process memory and CPU:
- Output byte sizes and relevant image properties:
- Profile finding and measured change:
- Known limitations and reproduction steps:

Do not invent target numbers. Establish a baseline, profile a real constraint, then record a justified improvement. Keep benchmark image content non-private and redistributable.

## Final direct-HTTP acceptance

Before frontend integration: create anonymous ownership, submit a file, replay it, poll to completion, download and decode output, cancel another job, deny cross-owner access, expire a result, delete repeatedly, and verify cleanup after a worker restart. Exercise failure cases directly with HTTP clients and automated tests first.
