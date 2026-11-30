# Trimora project TODO index

## Repository setup

- [x] Put Next.js in `apps/web` and the Go module in `apps/api`.
- [x] Add npm workspaces, Turborepo task configuration, and one npm lockfile.
- [x] Preserve frontend behavior/tests and the backend's package-level TODO markers.
- [x] Keep one canonical API contract under `docs/api-contract.md`.
- [x] Prepare web-only Vercel build configuration and a coordinated migration checklist.
- [ ] Deploy the new source layout with Vercel Root Directory set to `apps/web` at release time.

## What to implement next

Follow [apps/api/TODO.md](apps/api/TODO.md) in order. That file is the detailed backend backlog; this index does not duplicate its checkboxes.

| Phase | Outcome |
| --- | --- |
| P00 | Review architecture, accountless ownership, and the shared contract |
| P01 | Real API startup, configuration, health/readiness, graceful shutdown |
| P02 | Proven JPEG/PNG/WebP image processor |
| P03 | Owner-scoped persistence, bounded uploads, storage, idempotency |
| P03-A | Optional Google/GitHub accounts, cookie sessions, CSRF, revocation, stable owners |
| P04 | Durable queue and bounded workers |
| P05 | Cancellation, crash recovery, fencing, retries |
| P06 | Expiry, downloads, deletion, reconciliation |
| P07 | Quotas, CORS, protected downloads, public-service hardening |
| P08 | Tests, profiling, benchmarks, operational/portfolio evidence |
| P09 | Independent backend deployment, then frontend adapter integration |

## After the backend acceptance checks pass

- [ ] Implement the remote adapter in `apps/web/src/features/compression/services`.
- [ ] Validate responses, ownership credentials, cancellation acknowledgments, and expiry.
- [ ] Run the [frontend acceptance scenarios](docs/frontend-acceptance.md) against real endpoints.
- [ ] Update preview/help/privacy content to actual upload and retention behavior.

Keep shared packages empty until there is a genuine consumer relationship. Do not move Go internals into JavaScript packages merely to make the tree look larger.
