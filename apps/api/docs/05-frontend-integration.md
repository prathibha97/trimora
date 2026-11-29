# Frontend integration — after the backend works

The frontend lives in `apps/web` in this same `prathibha97/trimora` repository. Its mock should remain unchanged while you complete backend milestones.

## Handoff package

Prepare the actual API base URL, version, current OpenAPI/examples, capabilities, anonymous-ownership behavior, public error codes, HTTP timeouts, CORS policy, result expiry, codec/metadata guarantees, and deployment revision. Resolve the ownership addendum with the existing contract before connecting a browser.

## Remote adapter tasks

- Implement the frontend `ImageService` boundary by combining real upload, polling, cancellation, deletion, and download operations.
- Keep anonymous tokens inside the adapter; no signup is required.
- Measure client upload progress separately from server processing. Support indeterminate progress.
- Map RFC3339 times to frontend epoch milliseconds; enforce server expiry even if the browser clock is wrong.
- Parse Retry-After and API errors into actionable per-image UI states.
- Cancel polling on AbortSignal without silently canceling accepted work. Send an explicit durable cancel when the user cancels a job.
- Handle the completion/cancel race and deletion acknowledgment/failures accurately.
- Supply preview/download URLs that browsers and ZIP fetch can access under the chosen ownership model.
- Advertise only real formats and metadata capabilities. Normalize the frontend default format if the capability set changes.
- Remove preview statements only after behavior is real; update help/privacy for server uploads, retention, logging, and deletion.

## End-to-end cases

Run the frontend acceptance scenarios against the backend: actual upload progress, queueing, partial success, per-image overrides, original fallback, unique ZIP names, alpha/background, orientation, invalid/animated/oversized files, cancellation, transient failure, rate limits, expiry, and deletion.

Do not replace UI mock timers with arbitrary real timers. Use actual server state. Keep the backend independently testable so frontend integration cannot hide persistence or worker bugs.
