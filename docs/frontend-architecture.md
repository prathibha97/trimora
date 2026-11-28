# Trimora frontend

Trimora is a frontend-first, free image optimization product. Its backend will be a separate Go service. This revision completes the agreed frontend flows against an in-memory mock adapter; it does not implement a Go service, authentication, billing, or production uploads.

## Organization

```
src/app/                            Route composition, metadata, error pages, styles
  compress/                         Normal workspace
  help/                             Format, settings, and workflow guide
  privacy/                          Accurate current preview privacy information
  preview/                          Deterministic scenario lab (noindex)
src/components/layout/              Brand, navigation, footer, theme control
src/components/providers/           Shared providers
src/components/ui/                  shadcn primitives
src/features/compression/
  components/                       Upload, settings, queue rows, comparison, workspace
  hooks/                            Queue orchestration, cancellation, downloads, expiry
  lib/                              Header validation, geometry, local encoding, naming
  services/                         Mock ImageService implementation
  types.ts                          UI/service boundary
src/lib/                            Shared class utilities
tests/                              Validation, transitions, service, settings accessibility
```

Components consume the workspace hook. The hook depends on `ImageService`, whose capabilities and job results do not expose browser canvas objects. The mock adapter owns result URLs; the hook owns original-preview URLs. Both release resources on deletion and unmount. Batch defaults invalidate only images that inherit them; per-image overrides remain independent. Downloads use actual bytes, not made-up size counters.

## Integration boundary

`ImageService.getCapabilities(signal)` loads formats, limits, retention, and metadata support. `process(file, settings, { requestId, attempt, index, signal, onUpdate })` emits client upload / server queue / processing states and returns a completed result. `deleteJob(jobId)` removes a result. `dispose()` releases local resources.

The remote adapter should implement this interface by combining upload, polling, cancellation, and result download endpoints in [the API handoff](api-contract.md). Keep HTTP concerns in the adapter rather than changing components. No remote adapter is installed and no environment variable silently enables uploads.

There are two simultaneous mock jobs at most. Each has an AbortController. Canceling one leaves other jobs and completed outputs intact. Retrying excludes completed items and honors retry timestamps. Expiry prevents new output downloads, releases the result URL, closes comparison, and offers reprocessing. ZIP entries are numbered to preserve duplicate names. Originals remain available until removed or the workspace is cleared.

## Preview limitations

Local browser codecs produce real JPEG, PNG, or WebP outputs. They apply image orientation on decode and use a selected JPEG background. Metadata preservation is a simulated request; browser encoding may strip metadata regardless of the selection. Backend settings remain reviewable without falsely promising metadata retention. The larger-output lab emits an explicitly padded PNG so its no-savings state represents actual bytes. Simulated progress is not a codec progress measurement.

The mock keeps no persistent image history. The theme is saved in local storage. Refreshing or leaving the route clears the workspace; a browser unload prompt protects reload/tab-close while files are present. Internal route links ask before leaving a nonempty workspace, and the UI tells users to download before leaving.

## Design and accessibility

Geist typography, neutral semantic colors, restrained blue accents, light/dark support, shadcn components, and a vector Trimora mark. Navigation includes mobile and keyboard paths. Dialogs and sheets use Radix focus management. Controls have accessible names; status, errors, loading, validation, empty filters, cancellation, and expiry are visible. Reduced-motion preferences are respected. Automated axe checks cover settings semantics; actual contrast and browser rendering also need visual review.

## Commands

```
npm ci
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
```

Use `/preview` for all failure scenarios. It is deliberately separate from the ordinary workspace and excluded from indexing. Change scenarios only after downloading anything you want to retain: it resets the demo batch.

ESLint remains on 9.x and TypeScript on 6.0.x to match Next.js lint plugin peer ranges. The package lock records resolved versions.
