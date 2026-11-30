# Frontend integration — after the backend works

The frontend lives in `apps/web` in this same `prathibha97/trimora` repository. Its mock should remain unchanged while you complete backend milestones.

## Handoff package

Prepare the actual API base URL, version, current OpenAPI/examples, capabilities, anonymous-ownership behavior, public error codes, HTTP timeouts, CORS policy, result expiry, codec/metadata guarantees, and deployment revision. Follow the accepted ownership model in ADR 0003 and the shared contract before connecting a browser.

## Remote adapter tasks

- Implement the frontend `ImageService` boundary by combining real upload, polling, cancellation, deletion, and download operations.
- Keep anonymous tokens in adapter memory only, with one shared issuance promise per tab. Explain reload/token loss; no signup or recovery is provided.
- Measure client upload progress separately from server processing. Support indeterminate progress.
- Map RFC3339 times to frontend epoch milliseconds; enforce server expiry even if the browser clock is wrong.
- Parse Retry-After and API errors into actionable per-image UI states.
- Cancel polling on AbortSignal without silently canceling accepted work. Send an explicit durable cancel when the user cancels a job.
- Handle the completion/cancel race and deletion acknowledgment/failures accurately.
- Fetch protected download URLs with Authorization and create/dispose local Blob URLs for previews/downloads; use authenticated bytes for ZIP assembly.
- Advertise only real formats and metadata capabilities. Normalize the frontend default format if the capability set changes.
- Remove preview statements only after behavior is real; update help/privacy for server uploads, retention, logging, and deletion.

## End-to-end cases

Run the frontend acceptance scenarios against the backend: actual upload progress, queueing, partial success, per-image overrides, original fallback, unique ZIP names, alpha/background, orientation, invalid/animated/oversized files, cancellation, transient failure, rate limits, expiry, and deletion.

Do not replace UI mock timers with arbitrary real timers. Use actual server state. Keep the backend independently testable so frontend integration cannot hide persistence or worker bugs.

## Optional account integration — P03-A backend prerequisite

Follow [ADR 0006](decisions/0006-account-authentication.md): Google/GitHub sign-in, account menu/logout, same-origin HttpOnly cookies, CSRF-aware unsafe requests, and explicit guest/account workspace switching. Account credentials never enter JavaScript. Keep guest bearer secrets in memory. Do not send both credentials or silently transfer guest jobs; account sign-in restores only the same owner's unexpired server jobs. Add account routes/UI after backend security acceptance; current mock mode remains unchanged.
