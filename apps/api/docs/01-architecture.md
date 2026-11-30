# Architecture and boundaries

## Initial shape

One Go module in `apps/api`, two processes. The Next.js app lives beside it in `apps/web`; Turborepo coordinates commands without coupling runtime behavior. The API handles HTTP, bounded uploads, ownership, idempotency, polling, and downloads. Workers claim persistent jobs and run image processing. PostgreSQL stores job state and queue claims. A storage package owns private input/result objects. A periodic worker task handles reconciliation and expiry.

```text
HTTP client -> API -> private input storage
                |             |
                v             |
            PostgreSQL <------+
                ^
                | claim / heartbeat / conditional completion
              worker -> image processor -> private result storage
                |
              cleanup -> expiry / deletion / orphan reconciliation
```

The diagram is a plan, not an implementation. Filesystem storage is appropriate locally only when API and worker share the same root/volume. Use a private object store when they run on separate hosts. Do not add Redis/Kafka or split every package into a service for the initial release.

## Dependency direction

- `cmd` calls `internal/app` to construct a process.
- HTTP, SQL, storage, codec, and worker adapters depend on the small job/use-case types they need.
- The job package does not import HTTP, database drivers, or codecs.
- Put each interface near its consumer once that consumer is implemented. Prefer a few narrow operations over a generic repository or dependency-injection framework.
- Put context, transaction, and resource ownership in function signatures where they matter; keep global state minimal.

## Accountless ownership — accepted design

[ADR 0003](decisions/0003-anonymous-ownership.md) settles the launch ownership boundary: random hashed bearer credentials, per-tab memory only, fixed session expiry, owner-scoped jobs/idempotency, and authenticated downloads converted to local Blob URLs. Token loss has no recovery. New-job admission reserves the entire queue + cumulative processing/retry + retention budget before owner expiry. Polling/replay never extends expiry.

The [shared API contract](../../../docs/api-contract.md) now includes this design. Implementation remains unfinished; see P03–P09 and the ADR acceptance cases. Signed URLs and persistent accounts are deferred.

## Optional accounts

[ADR 0006](decisions/0006-account-authentication.md) adds optional Google/GitHub sign-in, stable account owners, secure HttpOnly account cookies, CSRF protection and revocation. ADR 0003 is guest-only. Account sessions use a same-origin proxy; all job authorization remains in Go. No automatic guest-job transfer or email-based identity linking. Accounts do not extend result retention.

## Request and resource lifecycle

Inspect headers/dimensions before full decode. Stream to a temporary key with strict byte bounds. Compute content/settings fingerprint; atomically create or replay the owner-scoped job. Commit accepted state only once a valid input object exists. Workers process outside database transactions, write a unique attempt output, and publish only if their lease/token/state is still current.

Use request contexts for request-owned operations. Accepted jobs have a separate lifecycle; canceling a polling request must not cancel an accepted job. Explicit cancellation is durable. Every request, worker, temporary object, reader, and codec allocation needs a documented owner and cleanup path.

## Hosting

Keep backend hosting undecided until the codec, memory budget, durable worker model, and shared storage are proven. The frontend's existing Vercel project does not force this backend to use the same runtime or deployment.
