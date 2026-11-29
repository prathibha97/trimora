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

## Accountless ownership — proposed contract extension

The existing frontend handoff defines opaque job IDs but no owner/session credential. Before public uploads, implement access control without introducing user accounts.

Recommended design to review in P00:

1. `POST /v1/sessions` issues a cryptographically random short-lived bearer token. Store a hash and expiry server-side. No email, password, or profile is required.
2. The frontend's future remote adapter holds the token in memory and sends it with job requests. It stays inside the adapter, not presentation components.
3. Scope jobs and idempotency keys to the token's anonymous owner. Knowing a job ID is insufficient to read, cancel, delete, or sign a download.
4. For previews/downloads, return short-lived signed object URLs or let the adapter fetch protected bytes and create local object URLs. Direct `<img>` requests cannot attach an arbitrary bearer header.
5. Bound queue waiting and processing time. On an accepted job, extend the opaque session’s stored expiry so it covers the maximum queue wait + processing deadline + result lifetime, with a small grace period. Validate that configured lifetimes can satisfy this. Polling must not extend result expiry. Define recovery after an owner token is lost before implementation.

This endpoint and ownership model are a proposal/addendum, not part of the frozen shared API contract. Write the final decision and update the shared contract and this addendum when it is agreed. Do not silently change field names in the existing job/settings models.

## Request and resource lifecycle

Inspect headers/dimensions before full decode. Stream to a temporary key with strict byte bounds. Compute content/settings fingerprint; atomically create or replay the owner-scoped job. Commit accepted state only once a valid input object exists. Workers process outside database transactions, write a unique attempt output, and publish only if their lease/token/state is still current.

Use request contexts for request-owned operations. Accepted jobs have a separate lifecycle; canceling a polling request must not cancel an accepted job. Explicit cancellation is durable. Every request, worker, temporary object, reader, and codec allocation needs a documented owner and cleanup path.

## Hosting

Keep backend hosting undecided until the codec, memory budget, durable worker model, and shared storage are proven. The frontend's existing Vercel project does not force this backend to use the same runtime or deployment.
