# Frontend architecture

The frontend is the `@trimora/web` npm workspace under `apps/web`. The backend is a Go module under `apps/api` in the same repository. The UI still uses the mock adapter until backend implementation and acceptance checks are complete.

```text
apps/web/
  src/app/                         Routes, metadata, page fallbacks, styles
  src/components/layout/           Brand, navigation, footer, theme control
  src/components/providers/        Application providers
  src/components/ui/               shadcn primitives
  src/features/compression/
    components/                    Uploads, settings, queue rows, comparison, workspace
    hooks/                         Queue, cancellation, downloads, expiry, navigation guard
    lib/                           Header validation, geometry, preview encoding, naming
    services/                      Mock adapter and shared service errors
    types.ts                       UI/service boundary
  src/lib/                         Shared frontend utilities
  tests/                           Validation, lifecycle, service, settings accessibility
  package.json                     Frontend-only dependencies and scripts
  turbo.json                       Web build outputs and type-generation dependency
  vercel.json                      Root installation, web-only build
```

## Boundaries

Components consume the workspace hook. It depends on ImageService; no presentation component calls future backend endpoints directly. The mock owns result URLs and the hook owns original-preview URLs. Both clean up resources on deletion and unmount. Batch changes invalidate only inheriting images; explicit per-image settings stay independent.

The [shared API contract](api-contract.md) is canonical. Frontend types live in `apps/web/src/features/compression/types.ts`; proposed Go transport types live in `apps/api/internal/httpapi/dto.go`. Resolve anonymous ownership before integration.

ImageService loads capabilities, processes with update callbacks and AbortSignal, deletes results, and disposes adapter resources. A future remote adapter combines real uploads, polling, cancellation, deletion, and downloads behind that same boundary.

## Current preview

Two mock jobs run concurrently at most. The local processor encodes real JPEG/PNG/WebP outputs, applies orientation, supports resizing and JPEG backgrounds, and measures actual bytes. Metadata retention, server stages, quotas, errors, and retention are simulated. Preserving metadata is not implemented by browser encoding.

Cancellation/retries preserve successful outputs. Expiry disables output downloads and offers reprocessing. ZIP entries have numbered names; optional fallback uses untouched originals if output is not smaller. Internal navigation asks before leaving a nonempty workspace, and browser unload prompts protect tab-close/refresh. No backend requests or persistent image history are added by the monorepo move.

## UI and verification

The existing Geist/shadcn/Tailwind/Lucide theme, responsive navigation, keyboard labels, focus-managed dialogs, and reduced-motion support are unchanged. Existing frontend tests move intact to `apps/web/tests`.

From the repository root:

```sh
npm run dev:web
npm run build:web
npm run test:web
npm run check
```

For shadcn changes, run its CLI from `apps/web` so the app-local components.json and aliases are used. Avoid creating a second root frontend config. See [monorepo commands](monorepo.md), [acceptance scenarios](frontend-acceptance.md), and [Vercel migration](vercel-monorepo.md).
