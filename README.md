# Trimora

**Big on detail. Small on size.**

Trimora is a free image optimization platform and a Go proficiency portfolio project. This Turborepo monorepo contains the Next.js frontend and a Go backend scaffold in one Git repository. They share an API contract, while the API and worker remain independently runnable processes.

## Start here

- [Project TODO index](TODO.md)
- [Backend implementation roadmap](apps/api/TODO.md) — P00 through P09
- [Backend architecture](apps/api/docs/01-architecture.md)
- [Shared API contract](docs/api-contract.md)
- [Monorepo commands and caching](docs/monorepo.md)
- [Vercel migration checklist](docs/vercel-monorepo.md)

## Structure

```text
apps/
  web/                       Next.js frontend, shadcn UI, browser preview, 22 tests
    src/
    tests/
    package.json
    turbo.json
    vercel.json
  api/                       Go module; API and worker executables
    cmd/api/
    cmd/worker/
    internal/
    migrations/
    docs/
    TODO.md
    go.mod
    package.json             Thin wrapper around Go commands
    turbo.json
packages/                    Reserved for shared code once something is actually shared
docs/                        Shared contract, frontend notes, monorepo/deployment guides
package.json                 npm workspaces and root commands
package-lock.json            One JavaScript dependency lockfile
turbo.json                   Task graph and common task policies
TODO.md                      Where to navigate next
```

## Requirements and setup

Use Node.js 24 LTS through `.nvmrc` (or the supported engines in `package.json`), npm 11.19.1, and Go 1.27+ for backend commands. The Go build wrapper uses the included Makefile and requires `make`. Frontend-only commands do not require Go.

```sh
git clone https://github.com/prathibha97/trimora.git
cd trimora
nvm install
nvm use
npm ci
npm run dev
```

`npm run dev` starts only the web app at [localhost:3000](http://localhost:3000). The Go entry points are still exercises and intentionally exit with a scaffold notice until implemented. This migration does not create a fake API or connect the frontend to unfinished backend code.

## Root commands

| Command | Purpose |
| --- | --- |
| `npm run dev` / `npm run dev:web` | Run Next.js |
| `npm run dev:api` | Run Go API with Air hot reload |
| `npm run dev:worker` | Run Go worker; available once P04 is implemented |
| `npm run build` | Build web and Go executables |
| `npm run build:web` / `npm run build:api` | Build one app |
| `npm run lint` | Web ESLint and Go vet |
| `npm run typecheck` | Web TypeScript and Go compilation |
| `npm test` | Frontend tests and Go tests |
| `npm run test:web` / `npm run test:api` | Test one app |
| `npm run test:race` | Run Go tests with the race detector |
| `npm run test:watch` | Watch frontend tests |
| `npm run format:api` | Format Go packages |
| `npm run check` | Lint, type checks, and tests across workspaces |
| `npm start` | Serve a previously built web app |

You can also work directly in `apps/api` with `go test ./...`, `go vet ./...`, and `make build`. Turborepo coordinates commands; it does not replace Go modules or install the Go SDK.

## Current implementation

The frontend has batch and per-image settings, signature validation, animated-image rejection, format/quality/resize controls, JPEG backgrounds, comparison, original/output and ZIP downloads, cancellation, retry, rate-limit, expiry/deletion states, responsive navigation, light/dark themes, and help/privacy pages.

Browser codecs produce real preview files. Server upload/progress/queue/failure/retention behavior and metadata retention remain simulated. Images are not sent to a backend. See [frontend acceptance](docs/frontend-acceptance.md).

The backend contains package boundaries, domain/transport types, planned configuration, two deliberate placeholder entry points, and an ordered learning roadmap. No handlers, database driver, codec, queue, or storage implementation has been installed. Backend compile checks currently report no behavior tests; that is not evidence of a working service.

## Boundaries and integration

The canonical contract is [docs/api-contract.md](docs/api-contract.md). Frontend types live in `apps/web/src/features/compression/types.ts`; backend DTOs live in `apps/api/internal/httpapi/dto.go`. The proposed anonymous-ownership extension is documented in the backend architecture and must be agreed before exposing jobs publicly.

Implement the backend milestones first, then replace the web app's mock `ImageService` adapter. Keep authentication UI, payments, and subscriptions out of the free-launch scope. Anonymous owner tokens are not user accounts.

## Deployment

The existing Vercel project continues to serve the currently deployed frontend. Before deploying this monorepo layout, set that project's Root Directory to `apps/web`. The app-local Vercel config installs from the workspace root and builds only `@trimora/web`; the Go scaffold must not be built as part of the web deployment.

Apply that setting alongside the source-layout release, not while the production branch still uses the old root layout. Details are in the [Vercel checklist](docs/vercel-monorepo.md). Backend hosting remains undecided and can use the same repository with an independent deployment.

## Tooling notes

Turborepo is pinned to 2.11.13. Web build/test checks may use local Turbo caching; Go tasks deliberately bypass Turbo caching so database state, SDK/native codec changes, and target-platform binaries are not mistaken for reusable results. Go still manages its own compiler cache.

ESLint stays on 9.x and TypeScript on 6.0.x to match the current Next.js lint dependencies. No remote cache account, secret, or service was provisioned by this migration.

## Postman API toolkit

Import the [collection and local environment](postman/README.md) for endpoint-by-endpoint implementation checks. Requests cover guest/account auth and image-job workflows; endpoints are still scaffolded.

## License

Original Trimora code is [MIT licensed](LICENSE). Third-party dependencies and assets retain their own terms; see [third-party notices](THIRD_PARTY_NOTICES.md) and the [licensing review](docs/licensing/review.md).
