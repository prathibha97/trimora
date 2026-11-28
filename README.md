# Trimora

A free image optimization platform with a Vercel-inspired interface. This repository is the completed frontend preview; a separate Go backend will be built next and integrated afterward.

## Run

Use Node.js 24 LTS (`nvm use`) and npm, or a runtime satisfying the package engines.

```sh
npm ci
npm run dev
```

- `/` — Trimora landing page
- `/compress` — image workspace
- `/help` — settings and format guide
- `/privacy` — current preview data handling
- `/preview` — deterministic lifecycle/failure scenarios

## Verify

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

## Included

Batch uploads, header validation, animation rejection, capability-based limits, format conversion, quality presets, custom dimensions, aspect ratio/upscaling controls, JPEG background colors, per-image overrides, metadata policy controls, queue/upload/processing states, cancellation, retry, rate-limit countdowns, result expiry/deletion, comparison, originals, unique ZIP entries, responsive navigation, help/privacy pages, and light/dark themes.

The mock adapter simulates server lifecycle while using browser codecs for real downloadable previews. It sends no image data to a backend. Metadata retention is simulated; local encoding may remove metadata even when retention is selected. A real Go codec/service must implement that policy. The preview’s progress and retention do not represent real server jobs.

## Backend handoff

- [Architecture](docs/frontend-architecture.md)
- [Go API contract](docs/api-contract.md)
- [Acceptance scenarios](docs/frontend-acceptance.md)

The UI depends on a typed `ImageService` boundary. Implement the Go service first, then replace the mock with a remote adapter. Accounts and subscriptions are deferred until after free launch.
