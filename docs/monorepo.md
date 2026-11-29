# Monorepo guide

Trimora uses npm workspaces and Turborepo. Package names are `@trimora/web` and `@trimora/api`. Their names—not their filesystem folder names—are used by root task filters.

## Ownership

| Location | Owns |
| --- | --- |
| Root | npm installation, lockfile, task orchestration, shared contract, project navigation |
| `apps/web` | Next.js, TypeScript, shadcn components, UI tests, app-local Vercel configuration |
| `apps/api` | Go module, API and worker entry points, Go tests/builds, backend roadmap |
| `packages` | Only future code consumed by multiple workspaces |

Install JavaScript dependencies at the root. To add a web dependency use `npm install <package> --workspace=@trimora/web`; to add a root tool use `npm install -D <tool>` at the root. To add a Go dependency, run `go get` from `apps/api`. Commit its go.mod/go.sum changes in the same repository.

The Go workspace package.json has no npm application dependencies. Its scripts invoke Go or the Go Makefile. This follows Turborepo's documented multi-language script-wrapper model rather than enabling experimental native Go discovery.

## Task graph

Root build targets both apps. `build:web` explicitly filters out API/worker builds and does not require a Go SDK. The web typecheck depends on its own build so generated Next.js types exist in a fresh checkout. Its tests and ESLint remain local to `apps/web`. Next.js tracing and Turbopack roots explicitly point at the repository root so hoisted workspace dependencies are included.

The default dev command starts only Next.js because the backend entry points intentionally exit until implemented. Once P01/P04 work, run `npm run dev:api` and `npm run dev:worker` in additional terminals, or invoke `npx turbo run dev worker` deliberately to run all service tasks. There is no fabricated backend listener or mock health server.

## Caching

- Web builds cache `.next/**` excluding `.next/cache/**`, plus generated `next-env.d.ts`.
- Web typechecks cache their TypeScript build-info file; tests/lint cache results with no declared file output.
- Go build, vet, compilation, test, and race tasks disable Turbo caching. This avoids stale results from database state, changing native dependencies, SDK versions, or different target-platform binaries.
- Go still uses its own compiler cache; behavior tests use `-count=1`.
- Development, worker, formatting, and race tasks never use Turbo result caching.
- Generated node_modules, .next, .turbo, bin, local storage, coverage, and real environment files are ignored at every workspace depth.

Go SDK variables are explicitly passed through Turbo's strict environment filtering. Runtime/test tasks also pass `DATABASE_URL` and `TRIMORA_*`. Add future necessary variables to that allowlist rather than disabling strict mode. Do not print secrets in task output or place private image fixtures in cacheable build directories.

Each app's turbo.json extends the root policy. Exported `NEXT_PUBLIC_*` values participate in the web build hash, and the build explicitly includes `.env*` files in its input hash even when Git ignores them; keep web environment files under `apps/web` and backend configuration under `apps/api`.

## Verification

```sh
npm ci
npm run check
npm run build
npm run test:race
npx turbo run build --filter=@trimora/web --dry=json
```

The filtered dry run should contain the web build only. Go currently has no behavior tests: compilation of its scaffold and successful vet do not prove the future backend works. Keep real PostgreSQL/codec tests out of Turbo cache once implemented.

## Sources

- [Turborepo multi-language scripts](https://turborepo.dev/docs/guides/multi-language)
- [Task configuration and environment filtering](https://turborepo.dev/docs/reference/configuration)
- [Next.js monorepo file tracing](https://nextjs.org/docs/app/api-reference/config/next-config-js/output)
- [Deploying Turborepo on Vercel](https://vercel.com/docs/monorepos/turborepo)
