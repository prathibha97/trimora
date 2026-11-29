# Trimora web

The Next.js frontend workspace in the Trimora monorepo. Source code lives in `src`, frontend tests in `tests`, and shadcn configuration in `components.json`.

## Run from the repository root

```sh
npm ci
npm run dev:web
npm run build:web
npm run test:web
```

The default root `npm run dev` also starts this app. `npm start` serves its production build. The Go SDK is not required for these frontend-only commands.

## Run app scripts directly

```sh
npm run lint --workspace=@trimora/web
npm run typecheck --workspace=@trimora/web
npm run test:watch --workspace=@trimora/web
```

The root Turbo typecheck task builds Next.js types first in a fresh checkout. App-local direct typechecking assumes generated Next.js types already exist.

## Pages and current behavior

- `/`: branded landing page.
- `/compress`: image workspace, per-image settings, comparison, real preview downloads.
- `/help` and `/privacy`: current preview behavior and settings guidance.
- `/preview`: deterministic server lifecycle and failure scenarios.

Image processing uses browser codecs. Upload/queue/server progress/rate limits/expiry and metadata retention are simulated until the Go backend in `../api` is implemented and integrated. No image is uploaded by this version.

## Guides

- [Project setup](../../README.md)
- [Architecture](../../docs/frontend-architecture.md)
- [Shared API contract](../../docs/api-contract.md)
- [Acceptance scenarios](../../docs/frontend-acceptance.md)
- [Vercel monorepo deployment](../../docs/vercel-monorepo.md)

Keep Next.js, TypeScript, ESLint, PostCSS, Vitest, and shadcn configuration local to this app. Run shadcn CLI commands from `apps/web`. Add shared UI packages only when another real consumer exists.
