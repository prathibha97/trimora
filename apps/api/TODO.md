# Trimora backend — implementation roadmap

See the [function map](docs/function-map.md) for typed no-op functions in implementation order. Stubs are navigation aids; milestone tasks remain unfinished.

Work in order. Every phase has a concrete finish line. The source tags `TODO(P01)` etc. point back here. Do not mark a phase complete just because the package compiles.

## Prepared for you

- [x] Separate module, API/worker entry points, package boundaries, and build commands.
- [x] Initial job/settings types and frontend-compatible transport field names.
- [x] Frontend shared API contract, route map, configuration example, and architecture notes.
- [x] Ordered implementation and acceptance plan.
- [ ] Backend behavior, tests, database, codecs, deployment, and integration — your work below.

## P00 — Review the boundaries

**Read:** [architecture](docs/01-architecture.md), [shared API contract](docs/frontend-api-contract.md), [routes](internal/httpapi/routes.md).

- [x] Keep the backend in `apps/api` within the Trimora monorepo; module path is `github.com/prathibha97/trimora/apps/api`.
- [x] Review repository/codec licensing: MIT selected for original code; see [T006 review](../../docs/licensing/review.md). Codec selection and exact release-artifact notices remain T014/P02 and T061/P09 work.
- [x] Review anonymous ownership: [ADR 0003](docs/decisions/0003-anonymous-ownership.md) accepts memory-only bearer credentials, fixed expiry/admission budgets, no recovery, and authenticated downloads. Implementation remains P03–P09.
- [ ] Keep the API and worker as two executables in one module; keep PostgreSQL as the initial durable queue.
- [ ] List the launch guarantees: JPEG/PNG/WebP, orientation, alpha/backgrounds, metadata capability, dimensions, idempotency, cancellation, expiry, and deletion.
- [ ] Keep the frontend mock unchanged until P09 passes. Track any contract changes in the backend addendum rather than silently changing field names.

**Done when:** you can explain the request-to-download flow and who is allowed to operate on a job.

## P01 — Run a real API process

**Edit:** [API entry point](cmd/api/main.go), [app](internal/app), [config](internal/config), [HTTP](internal/httpapi), [observability](internal/observability).

- [ ] Read and validate the current API environment/address with local defaults (`development`, `127.0.0.1:8080`). Add timeout, database, worker, image and auth configuration alongside the feature that consumes it; enforce their limits/lifetime budgets then.
- [ ] Start `net/http` with explicit header/read/write/idle timeouts and a header-size limit.
- [ ] Add `/healthz` and `/readyz`; readiness must reflect the dependencies actually required by the implemented stage.
- [ ] Add `/v1/capabilities`, derived from config and demonstrated codec features. Initially advertise only proven formats and metadata behavior.
- [ ] Add request IDs, safe `log/slog` events, consistent error envelopes, and panic recovery.
- [ ] Handle SIGINT/SIGTERM using contexts and graceful server shutdown.
- [ ] Test invalid config, health/readiness behavior, request ID propagation, and capability JSON field names.

**Done when:** the API starts, a health request returns 200, shutdown completes cleanly, and startup fails clearly for invalid config. No job endpoint should pretend to work yet.

## P02 — Prove the image processor

**Edit:** [imageproc](internal/imageproc), [job models](internal/job/model.go), [fixtures](testdata), [processing guide](docs/03-image-processing.md).

- [ ] Select a codec strategy and record it in an ADR. Prove WebP encoding, not just decoding; note native dependencies and thread/memory behavior.
- [ ] Implement reusable settings validation with frontend-compatible null/resize rules.
- [ ] Inspect signatures, dimensions, and APNG/WebP animation before full decode; reject corrupt/truncated inputs and unsupported formats.
- [ ] Apply orientation first; resize without cropping; prevent upscaling unless requested.
- [ ] Preserve alpha for supported PNG/WebP outputs and flatten JPEG onto the requested color.
- [ ] Implement lossy JPEG/WebP quality and lossless PNG semantics. Measure actual output bytes, even when larger.
- [ ] Remove metadata by default. Keep `supportsMetadataRetention=false` until retained fields and orientation/ICC handling are implemented and tested.
- [ ] Enforce input/output pixel limits and output dimensions. Put a deadline/resource budget around native work and document whether cancellation is cooperative or needs process isolation.
- [ ] Test oriented dimensions, aspect ratio, alpha, JPEG background, invalid input, animation, and larger-than-original output.

**Done when:** a library-level test can convert/resize real files to all launch formats, with correct output properties and bounded resources. Do this before a worker or public upload endpoint.

## P03 — Persist ownership, uploads, and jobs

**Edit:** [postgres](internal/postgres), [migrations](migrations), [storage](internal/storage), [session](internal/session), [job](internal/job), [schema guide](docs/02-data-model.md).

- [ ] Add one PostgreSQL driver and one migration runner; record their commands. Start with `database/sql` and explicit SQL unless you have a measured reason to add an ORM.
- [ ] Implement migrations for anonymous owners/sessions, jobs, and scoped idempotency, including constraints and indexes.
- [ ] Implement the agreed accountless token issuer/validator. Add its configuration and validate session TTL against queue + cumulative processing/recovery + result retention + 60s grace. Hash random bearer tokens; expire them; test that owner A cannot read or mutate owner B's jobs.
- [ ] Implement private filesystem storage with server-generated keys, atomic writes, bounded streaming, path containment, and reader cleanup.
- [ ] Parse multipart file + JSON settings with request/file/settings/count limits. Clean partial uploads on disconnect or validation failure.
- [ ] Compute a replay fingerprint from file content and canonical validated settings. Scope keys to an owner; same key+payload returns the same job, changed payload returns 409.
- [ ] Reconcile storage writes and database failures: no accepted job without a valid input object, and no permanent orphan on rollback.
- [ ] Test with a real disposable PostgreSQL instance, including concurrent idempotency requests and interrupted uploads.

**Done when:** a queued job survives an API restart, replay is deterministic, and another anonymous owner cannot access it. No image should be processed inside a long database transaction.

## P03-A — Optional account authentication

**Read:** [ADR 0006](docs/decisions/0006-account-authentication.md). **Edit:** [auth service](internal/auth/service.go), [HTTP handlers](internal/httpapi/auth.go), principal middleware, PostgreSQL migrations and repositories.

- [ ] Implement Google/GitHub authorization-code login with maintained libraries, browser-bound single-use state, PKCE and OIDC checks.
- [ ] Persist provider-subject identities, stable account owners, hashed sessions and login transactions; never auto-link by email.
- [ ] Implement secure HttpOnly cookie sessions, idle/absolute expiry, current user, CSRF token, logout and fresh-auth logout-all.
- [ ] Resolve guest bearer or account cookie into one owner; reject ambiguous credentials and preserve guest workspace boundaries.
- [ ] Configure/test same-origin proxy and exact callbacks; retain result TTL across sign-in/session expiry.
- [ ] Test protocol attacks, CSRF, fixation, provider outages, revocation and cross-owner isolation with real persistence.
- [ ] Complete prelaunch account deletion/export policy, abuse controls and privacy behavior.

**Done when:** guests can still compress, returning users sign in to the same owner, logout revokes access, and signing in cannot expose another owner's jobs. All functions remain TODOs until these behaviors are proven.

## P04 — Process durable jobs with bounded workers

**Edit:** [worker entry point](cmd/worker/main.go), [worker](internal/worker), [postgres](internal/postgres), [app](internal/app), [HTTP](internal/httpapi).

- [ ] Atomically claim queued rows using `FOR UPDATE SKIP LOCKED` and a lease/fencing token; release the transaction before processing.
- [ ] Run a fixed worker count. Bound codec internal threads as well as Go goroutines; fail jobs that exceed their queue-wait deadline.
- [ ] Read originals, process with a deadline, write output to a unique attempt key, then conditionally publish its metadata/state.
- [ ] Implement `POST /v1/jobs` returning 202 + Location and `GET /v1/jobs/{id}` for polling.
- [ ] Return honest stages/progress; use null when a codec cannot measure percent complete.
- [ ] Preserve partial batch success: jobs are independent, and one malformed image must not stop other workers.
- [ ] Test two workers cannot publish the same claim; restart the API without losing worker progress.

**Done when:** separate API and worker processes can accept, process, and report multiple jobs without unbounded goroutines or duplicate completion.

## P05 — Handle cancellation, crashes, and retry races

**Edit:** [worker](internal/worker), [job](internal/job), [postgres](internal/postgres), [HTTP](internal/httpapi).

- [ ] Persist cancel requests; make cancellation idempotent and owner-scoped.
- [ ] Observe cancellation during work and prevent a canceled/deleted job from publishing a late result.
- [ ] Renew leases using the current fencing token. Reclaim stale claims after a worker crash, with a bounded retry budget.
- [ ] Classify permanent image/settings failures separately from retryable transient failures; add backoff/jitter for the latter.
- [ ] Define the completion-vs-cancel race response. A stale worker must never overwrite a newer attempt.
- [ ] Keep user retries as new jobs/new idempotency attempts; do not resubmit successful batch members.
- [ ] Test cancellation before claim, during encoding, after completion, and concurrent with a lease reclaim. Run the race detector.

**Done when:** killing a worker or canceling one job cannot corrupt state, leak published output, or erase a different job's result.

## P06 — Enforce expiry, downloads, and deletion

**Edit:** [cleanup](internal/cleanup), [storage](internal/storage), [HTTP](internal/httpapi), [postgres](internal/postgres).

- [ ] Set a fixed result expiry on completion. Polling or downloading must not extend it.
- [ ] Enforce expiry at request time; cleanup delay must not make an expired file downloadable.
- [ ] Return safe MIME type, filename, content length, and cache headers; return 410 for expired output.
- [ ] Implement idempotent deletion with immediate access revocation and retryable physical cleanup. Keep enough state to reconcile failures.
- [ ] Delete expired inputs/results, abandoned partial uploads, and failed/stale-attempt orphan outputs using bounded batches.
- [ ] Protect active work from cleanup with the same ownership/lease/state rules used by the worker.
- [ ] Test expiry at the boundary, repeated deletion, deletion during processing, storage-delete failure, and cleanup after a crash.

**Done when:** expired/deleted outputs cannot be retrieved even if object deletion is temporarily failing, and reconciliation eventually removes bytes.

## P07 — Make the free service safe to expose

**Edit:** [session](internal/session), [HTTP](internal/httpapi), [config](internal/config), [storage](internal/storage).

- [ ] Add owner/global request, byte, queued-job, and concurrent-job limits. Consider source-IP limits without trusting arbitrary forwarded headers.
- [ ] Return 429 with consistent Retry-After and retryAfterSeconds values; do not charge quota twice for an idempotent replay.
- [ ] Restrict CORS to configured frontend origins; handle OPTIONS and expose the headers the adapter needs.
- [ ] Implement authenticated downloads and adapter Blob URLs compatible with image preview and browser ZIP fetch (ADR 0003); defer signed URLs. Never expose permanent public object URLs.
- [ ] Keep CORS separate from authorization: every sensitive route must still check owner scope.
- [ ] Verify malformed JSON/unknown settings, path traversal, misleading MIME names, oversized images, decompression budgets, missing/expired tokens, and clock boundaries.
- [ ] If API/worker run on separate hosts, replace local disk with a private shared object store; verify both processes see the same namespace.
- [ ] Keep secrets out of logs, errors, metrics, Git, and signed-URL query logs.

**Done when:** the anonymous service has bounded operating costs and owner-scoped access, with no mandatory user account or subscription.

## P08 — Gather evidence for your Go portfolio

**Read:** [testing and evidence](docs/04-testing-and-evidence.md). **Edit:** package tests, observability, and benchmark fixtures.

- [ ] Cover the lifecycle using HTTP/SQL/storage/codec integration tests, not only mocks.
- [ ] Make deadlines, expiry, retry/backoff, and cleanup deterministic with injectable clocks or equivalent test seams.
- [ ] Run `go test ./...`, `go test -race ./...`, and `go vet ./...`; add repeatable CI once the dependency/services setup is real.
- [ ] Benchmark representative image sizes/formats and worker counts; record input corpus, codec versions, hardware, latency, throughput, CPU, and peak memory.
- [ ] Use CPU/heap profiles to investigate a real bottleneck; record before/after measurements rather than invented performance claims.
- [ ] Add bounded-cardinality metrics and safe structured events for queue wait, processing, failures, retries, bytes, expiry, and cleanup.
- [ ] Test overload, worker kill/restart, database interruption, storage failure, and shutdown while busy.
- [ ] Document meaningful tradeoffs and the difference between your Go service engineering and the third-party codec's encoding work.

**Done when:** another developer can reproduce correctness checks and your performance evidence from documented commands.

## P09 — Deploy independently, then hand off integration

**Read:** [deployment](deploy), [frontend integration](docs/05-frontend-integration.md), [acceptance matrix](docs/04-testing-and-evidence.md).

- [ ] Build real API/worker images including required codec libraries; configure database, shared storage, secrets, and resource limits.
- [ ] Apply migrations as a controlled release step; verify readiness, worker recovery, expiry, and cleanup in the deployed environment.
- [ ] Complete HTTP/API examples and OpenAPI from the implemented, reviewed contract, including anonymous ownership and errors.
- [ ] Run all backend acceptance cases directly with HTTP clients, without the frontend.
- [ ] Record API base URL, deployed revision, limits, codec/metadata capabilities, and integration notes.
- [ ] Only now implement the frontend's remote ImageService adapter and run its full scenario matrix against the real service.
- [ ] Update frontend preview/privacy/help statements before enabling real uploads; keep optional subscriptions for later.

**Done when:** the backend works independently and the integration work is a bounded adapter task, not a rewrite of backend behavior.
