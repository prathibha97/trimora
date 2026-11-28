# Trimora

**Big on detail. Small on size.**

Trimora is a free image optimization platform for compressing, resizing, and converting images in a single workspace. It is the frontend revamp of Image Compressor Pro and the foundation for a separate Go backend built as a production-oriented portfolio project.

The frontend is ready for review against a mock service. The Go backend will be implemented independently and integrated afterward. Launch is planned to be completely free, without mandatory accounts; optional subscriptions are deferred until later.

## Project status

| Area | Status |
| --- | --- |
| Responsive frontend and Trimora branding | Implemented |
| Batch and per-image controls | Implemented |
| Download and comparison flows | Implemented |
| Job lifecycle and failure scenarios | Implemented against a mock service |
| Go backend and production uploads | Planned |
| Remote service integration | After backend implementation |
| Accounts and subscriptions | Deferred |

**This is a frontend preview, not a deployed processing service.** Images remain on the device and browser codecs produce real downloadable files. Upload progress, queueing, rate limits, server failures, and result retention are simulated. Metadata retention is also simulated: local encoding may remove metadata even when retention is selected.

## Features

### Images and settings

- File picker and drag-and-drop batches for static JPEG, PNG, and WebP images.
- Signature-based validation, animated-image rejection, and configurable byte/pixel limits.
- JPEG, PNG, and WebP output with quality presets and a slider for lossy encoding.
- Custom width and height, aspect-ratio control, and optional upscaling.
- Background color selection when JPEG output replaces transparency.
- Batch defaults with independent per-image overrides.
- Metadata removal/retention controls for the future backend contract.

### Workflow and downloads

- Uploading, queued, processing, completed, failed, canceled, expired, and deleted states.
- Per-image cancellation and retries that preserve successful results.
- Rate-limit countdowns and recoverable temporary service errors.
- Original/output and split-view comparisons with dimensions and actual file sizes.
- Individual original/output downloads and batch ZIP export.
- Original-file ZIP fallback when an output is not smaller, with numbered entries to avoid filename collisions.
- Result expiry, deletion, clear confirmation, and protection against accidentally leaving a nonempty workspace.

### Interface

- Vercel-inspired neutral theme using shadcn/ui, Geist typography, and Lucide icons.
- Responsive desktop/mobile navigation, persisted light/dark preferences, and reduced-motion support.
- Help and privacy pages, accessible controls, and page-error/404 states.
- A separate preview lab for deterministic failure and lifecycle scenarios.

## Tech stack

| Layer | Technology |
| --- | --- |
| Application | Next.js 16 App Router, React 19, TypeScript |
| UI | Tailwind CSS 4, shadcn/ui, Radix UI, Lucide |
| Typography and themes | Geist, next-themes |
| Preview processing | Browser Canvas and image APIs |
| Batch downloads | JSZip |
| Tests | Vitest, Testing Library, jsdom, axe-core |
| Planned backend | Go, behind a typed `ImageService` adapter |

## Run locally

Use Node.js 24 LTS through the included `.nvmrc`, or a runtime satisfying `package.json` engines. npm is the package manager; commit lockfile changes with dependency updates.

```sh
git clone https://github.com/prathibha97/image-compressor-pro.git
cd image-compressor-pro
git switch dev
nvm install
nvm use
npm ci
npm run dev
```

If you manage Node.js without nvm, install a supported version and start at `npm ci`.

Open [localhost:3000](http://localhost:3000).

| Route | Purpose |
| --- | --- |
| `/` | Landing page |
| `/compress` | Normal image workspace |
| `/help` | Format, quality, sizing, and workflow guide |
| `/privacy` | Current preview data handling |
| `/preview` | Development scenario lab, excluded from indexing |

For a local production build:

```sh
npm run build
npm start
```

## Verify

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

Use `npm run test:watch` while developing. The current suite contains 22 tests covering header parsing, animation rejection, EXIF orientation dimensions, limits, resizing, settings validation, override isolation, mock lifecycle, cancellation, retry, deletion, cleanup, and settings accessibility. Automated accessibility checks do not replace visual or assistive-technology testing.

ESLint stays on 9.x and TypeScript on 6.0.x to match the current Next.js lint dependencies. Exact package resolutions are recorded in `package-lock.json`.

## Preview scenarios

Open `/preview`, choose a scenario, and use **Load sample batch** or select your own images.

- Normal workflow.
- Slow processing and cancellation.
- Partial batch failure and retry.
- Interrupted upload.
- Rate limiting with a retry countdown.
- Temporary service unavailability.
- Workspace capability-loading failure.
- Short-lived downloads and expiry.
- Output larger than the original, using a real padded PNG for download testing.

Switching scenarios clears the demo batch. Download anything you want to retain first.

## Folder structure

```text
src/
  app/                       Routes, metadata, global styles, and page fallbacks
  components/
    layout/                  Branding, navigation, footer, and theme controls
    providers/               Shared application providers
    ui/                      shadcn components
  features/compression/
    components/              Uploads, settings, queue, comparison, and workspace
    hooks/                   Lifecycle orchestration and navigation protection
    lib/                     Validation, geometry, encoding, naming, and samples
    services/                Mock adapter and shared service errors
    types.ts                 UI/service contract
  lib/                       Shared utilities
tests/                       Regression and accessibility tests
docs/                        Architecture, API handoff, and acceptance scenarios
```

## Go backend handoff

The UI depends on the `ImageService` interface rather than calling HTTP endpoints directly. The current mock provides capabilities, job updates, completed results, deletion, and cleanup. Build the Go service against the proposed API contract, then implement a remote adapter without rewriting the presentation components.

- [Frontend architecture and service boundary](docs/frontend-architecture.md)
- [Proposed Go API contract and integration checklist](docs/api-contract.md)
- [Frontend acceptance scenarios](docs/frontend-acceptance.md)

The backend will make processing limits, progress, cancellation, metadata policies, storage, expiry, and deletion authoritative. Update the preview banner and privacy/help copy before enabling actual uploads. Authentication and billing are outside the free-launch scope.

## Current preview limits

- Up to 20 files per batch and 20 MB per file.
- Up to 40 megapixels per input and output image.
- Custom output dimensions up to 8192 pixels per side.
- Normal results expire after one hour; the expiry lab uses eight seconds.
- Static JPEG, PNG, and WebP only; no animation, SVG, HEIC, AVIF, GIF, or PDF processing.
- Local preview encoding does not implement metadata retention.
- Lossy compression and resizing may alter detail. Smaller output is not guaranteed.
- Original downloads and original-file ZIP fallback retain the input format and metadata.
- Images and results are held in browser memory. Refreshing, closing, or leaving the workspace clears the batch; downloaded files remain on your device.

These defaults come from the mock service capabilities. The Go backend may configure different limits; its capabilities response will be authoritative after integration.
