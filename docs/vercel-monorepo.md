# Vercel migration checklist

The existing project is `prathibha97s-projects/trimora`. Its public aliases currently serve the previously deployed root-layout frontend. This document prepares the monorepo deployment; it does not claim a new release has been made.

## Target settings

| Setting | Value |
| --- | --- |
| Git repository | `prathibha97/trimora` |
| Production branch | Keep the existing `main` setting |
| Root Directory | `apps/web` |
| Framework | Next.js |
| Install command | App-local vercel.json: `cd ../.. && npm ci` |
| Build command | App-local vercel.json: `cd ../.. && npm run build:web` |
| Output Directory | Framework default `.next` relative to `apps/web` |

Allow the web project to include files outside its root directory if the Vercel setting requires it for the root workspace lockfile/config. Install/build orchestration runs at the repository root, but the filtered task builds only the web workspace. Do not add `rootDirectory` to vercel.json; set it in the project dashboard/API.

## Release order

1. Verify `npm ci`, `npm run check`, and `npm run build` locally. Verify the web-only task graph excludes `@trimora/api`.
2. Push the new source layout on the development branch and open a PR when ready.
3. Coordinate the Vercel Root Directory change to `apps/web` with that source-layout release. Do not change it while deploying a branch whose source is still at the old root layout.
4. If project-wide preview settings cannot safely target old and new layouts simultaneously, use a temporary preview project or delay preview until the coordinated setting/source switch. Keep the current production deployment serving while the replacement build is prepared.
5. Verify the web preview builds without Go tooling, loads the workspace, and runs sample optimization.
6. Verify the production revision, HTTPS, aliases, and the same sample flow after release. No new domain, account, or backend host is required.

The local checkout has no authenticated Vercel CLI link. If linking later, verify the owner/project and use repository-aware linking (`vercel link --repo`) deliberately. Do not auto-link an arbitrary directory or create a second production project accidentally.

Backend deployment remains a separate implementation milestone. A shared Git repository does not imply that a durable Go worker runs in the Next.js deployment.

[Official Vercel monorepo guidance](https://vercel.com/docs/monorepos/turborepo)
