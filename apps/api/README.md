# Trimora backend

The Go backend workspace for Trimora, inside the shared Turborepo repository. The goal is a reliable free image-processing service and a clear demonstration of Go HTTP design, concurrency, persistence, testing, and operations.

**This is a learning/implementation scaffold.** The current Gin entry point serves a development health endpoint; the image-job and account API remain unimplemented. The folder layout, typed no-op functions, initial domain/transport types, configuration example, and roadmap are prepared. Unfinished operations return explicit not-implemented errors; handler placeholders return HTTP 501. No working handlers, database driver, codec, queue, storage implementation, or infrastructure have been installed. The worker entry point still exits with a scaffold message; API startup is being implemented.

Optional accounts are now in scope: Google/GitHub sign-in, Go-owned revocable cookie sessions, and guest compression. See [ADR 0006](docs/decisions/0006-account-authentication.md) and P03-A. All auth functions are placeholders.

## Start here

1. Open the [function map](docs/function-map.md) to navigate the typed stubs, then read [TODO.md](TODO.md): work from P00 through P09 in order.
2. Read [architecture](docs/01-architecture.md), especially the accepted accountless ownership decision (ADR 0003).
3. Review the [shared API contract](docs/frontend-api-contract.md) and [route map](internal/httpapi/routes.md).
4. Complete P01: replace the API entry point with a real server, health/readiness, configuration, and capabilities.
5. Complete the image processor in P02 before adding durable asynchronous processing.

You do not need to implement every package at once. Finish each milestone's acceptance check before moving on.

## Verify the scaffold

From the monorepo root, use `npm run build:api`, `npm run test:api`, or `npm run test:race`. Commands below run from `apps/api`. See the [root guide](../../README.md) for all workspace commands.

Use Go 1.27 or newer. The module path is `github.com/prathibha97/trimora/apps/api`. It is a Go module inside the existing `prathibha97/trimora` repository, not a separate repository.

```sh
go test ./...
go vet ./...
make build
rg 'TODO\(P[0-9]+' cmd internal
```

The first two commands compile/check the scaffold; there are no behavior tests yet. `make build` builds both entry points. `make run-api` starts the current API without a watcher; `make run-worker` still exits until its startup TODOs are implemented.

`.env.example` documents all planned configuration settings. `config.Load` reads process environment variables and validates them; it does not automatically read `.env`. Add future configuration alongside its feature. Never commit a real `.env` file.

## Folder map

```text
cmd/
  api/main.go                 API process entry point — P01
  worker/main.go              Worker process entry point — P04
internal/
  app/                        Dependency construction and process lifecycle
  config/                     Environment parsing and validation
  httpapi/                    Routes, DTOs, HTTP middleware, response mapping
  job/                        Settings, jobs, lifecycle rules, application use cases
  postgres/                   SQL persistence, transactions, durable claims/leases
  storage/                    Private originals/results; filesystem first
  imageproc/                  Inspection, transforms, encoding, codec boundaries
  worker/                     Bounded execution, heartbeat, cancellation, retries
  cleanup/                    Expiry, deletion reconciliation, orphan cleanup
  session/                    Fixed-lifetime anonymous owner tokens (ADR 0003)
  observability/              slog, metrics, protected profiling
migrations/                   Real schema migrations once P03 begins
api/                          OpenAPI/HTTP examples once contract decisions are settled
testdata/                     Small, documented image fixtures
scripts/                      Developer commands once implemented and useful
deploy/                       Container/hosting checklist; no resources provisioned
docs/
  01-architecture.md          Boundaries, process flow, accepted ownership design
  02-data-model.md            Schema, idempotency, leases, race conditions
  03-image-processing.md      Codec decision, pipeline, format semantics
  04-testing-and-evidence.md  Tests, race checks, benchmarks, portfolio evidence
  05-frontend-integration.md  Handoff after the backend is independently complete
  frontend-api-contract.md   Snapshot of the existing frontend handoff
  decisions/                 Architecture decision records
TODO.md                       Single ordered implementation backlog
Makefile                      fmt, vet, test, race, check, build, run targets
.env.example                  Planned configuration; not loaded yet
```

Package `doc.go` files contain `TODO(Pxx)` pointers, not pretend implementations. Add source files alongside those notes as you complete a phase. Keep dependencies inward: transport/SQL/storage/worker adapters may use `job`; `job` should not import them.

## Suggested work loop

1. Pick one unchecked phase task.
2. Write its observable acceptance case.
3. Implement the smallest working change.
4. Run focused tests, then `make check`; run `make race` for concurrent changes.
5. Mark the task complete and commit a small change with its phase ID.
6. Record a decision or measurement when it explains a meaningful tradeoff.

Suggested commit: `feat(P01): add validated API configuration and health routes`.

No accounts, payments, subscriptions, public API keys, Redis, microservices, or frontend integration are needed to begin. Anonymous ownership is an access-control mechanism, not a signup system.

## API hot reload with Air

From the repository root run `npm run dev:api`, or run `make dev` from `apps/api`. Air is pinned as a Go tool in go.mod/go.sum, so no global installation is required. The first run downloads/builds the pinned tool if needed. Use `make run-api` for a single run without watching.

`.air.toml` builds `cmd/api`, watches Go/module/checksum files inside `apps/api`, and restarts the API after edits. Test files, fixtures, frontend files and generated output do not trigger rebuilds. Temporary binaries/logs live in ignored `.local/air`; failed builds stop the old binary to avoid serving stale code. Ctrl-C stops the watcher and API. Interrupt is sent before the 2-second forced-stop deadline; graceful HTTP draining remains a P01 implementation task. Restart the command after changing Air's own config or the root go.work file.

Air does not load `.env` automatically in this configuration; supply environment values explicitly until config.Load is implemented. Hot reload is for development only. See the [Air documentation](https://github.com/air-verse/air).

## Reading the configuration code

`Config` uses [caarlos0/env](https://github.com/caarlos0/env) to keep the variable name and default beside each field:

```go
Environment string `env:"TRIMORA_ENV" envDefault:"development"`
```

1. `env` identifies the environment variable; `envDefault` supplies the value when it is missing or empty.
2. `env.ParseAs[Config]()` handles strings, integers, durations, booleans, slices and nested structs.
3. `Load` cleans address/origin whitespace and calls `Validate` for our application rules. Parsing errors name the field without logging raw values.

All 30 variables remain documented in `.env.example`. It is an example, not an automatically loaded file. No custom parsing helpers remain. Positive limits, required persistence settings and lifetime/lease constraints still need validation with their consuming features; loading a setting does not enable enforcement.
