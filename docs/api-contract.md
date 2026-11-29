# Trimora — Go backend handoff

This is the proposed v1 integration contract derived from the completed frontend. It is a design contract, not a claim that these endpoints exist. Build the Go service in `apps/api` independently, then implement a remote `ImageService` adapter in `apps/web`. The frontend currently instantiates only the mock.

## Models and units

The canonical frontend types live in `apps/web/src/features/compression/types.ts`. MIME values are `image/jpeg`, `image/png`, `image/webp`. Sizes are integer bytes; dimensions are integer pixels; quality is an integer 10–100. HTTP timestamps are RFC3339 UTC; the adapter converts them into epoch milliseconds for UI timers. IDs are opaque strings. Filenames are sanitized on the server and `Content-Disposition` is attachment-safe.

`GET /v1/capabilities` returns:

```json
{
  "inputFormats": ["image/jpeg", "image/png", "image/webp"],
  "outputFormats": ["image/webp", "image/jpeg", "image/png"],
  "maxFiles": 20,
  "maxFileBytes": 20971520,
  "maxPixels": 40000000,
  "maxOutputDimension": 8192,
  "retentionSeconds": 3600,
  "supportsMetadataRetention": true
}
```

These are proposed initial limits. The server is authoritative; configure them from operating costs. Validate the same limits server-side, regardless of browser validation. If metadata retention is unavailable, report false and keep its UI option disabled.

## Create one image job

`POST /v1/jobs` accepts `multipart/form-data` with `file` (binary) and `settings` (JSON string). One job is one image, allowing independent failures, retries, cancellation, and per-image settings. The browser coordinates batches and ZIP assembly. The initial adapter submits at most two jobs concurrently; the server applies its own global concurrency limits.

Headers: `Idempotency-Key: <client-request-id>:<attempt>`. Repeating a key with the same payload returns the same job. Reusing the key with a different payload returns 409. A user retry increments the attempt, creating a fresh job. Do not log image bodies or sensitive metadata.

```json
{
  "format": "image/webp",
  "quality": 80,
  "backgroundColor": "#ffffff",
  "metadata": "remove",
  "resize": {
    "mode": "custom",
    "width": 1200,
    "height": null,
    "keepAspectRatio": true,
    "allowUpscale": false
  }
}
```

With `mode: original`, ignore width/height. With custom sizing, at least one bound is required. Aspect ratio on means fit inside bounds without cropping; null means automatic. Aspect ratio off sets supplied dimensions independently. Upscaling off caps output dimensions at original dimensions. Enforce both maximum dimension and output-pixel limits.

PNG uses lossless encoding and ignores quality. JPEG flattens transparency onto `backgroundColor`. Apply EXIF orientation before resize/metadata removal. Metadata policy never reintroduces stale orientation flags. Define the exact supported retained fields by format; preserve only compatible metadata, and return warnings for dropped fields. Reject animated PNG/WebP rather than silently flattening them. Inspect signatures and header dimensions before allocating decode buffers.

Return `202 Accepted` and `Location: /v1/jobs/<id>`:

```json
{
  "id": "job_opaque",
  "status": "queued",
  "progress": 0,
  "result": null,
  "error": null
}
```

Upload progress is measured by the client while sending the request; it is not a server job status. If the request is aborted mid-upload, discard partial storage. Accepted jobs disconnected from a client must still expire through server cleanup.

## Observe a job

`GET /v1/jobs/{id}` returns 200 and the current job. Poll roughly once per second while queued or processing, honor `Retry-After` if provided, and stop polling on a terminal state or abort. SSE is an optional later optimization.

Server status transitions:

```
queued -> processing -> completed -> expired
   |          |
   +----------+----> failed
   +----------+----> canceled
```

`ready` and `uploading` are client-only. Queue position may be omitted. Processing progress may be indeterminate; report an honest stage rather than fabricated precision in the real adapter. The current mock percentages are illustrative.

Completed response:

```json
{
  "id": "job_opaque",
  "status": "completed",
  "progress": 100,
  "result": {
    "url": "https://api.example.test/v1/jobs/job_opaque/download",
    "name": "photo-trimora.webp",
    "bytes": 135032,
    "width": 1200,
    "height": 800,
    "format": "image/webp",
    "expiresAt": "2026-11-28T12:00:00Z",
    "metadata": "remove"
  },
  "error": null,
  "warnings": []
}
```

The adapter maps response `id` to `JobResult.jobId`. Result URLs must be accessible for preview and CORS-enabled fetch, so the browser can build ZIP files. Signed URLs may expire no sooner than `expiresAt`; do not expose permanent public storage URLs. Refreshing a result URL must not silently extend retention. Treat client clocks as approximate; the server enforces expiry and returns 410 if necessary. Never claim output is smaller until actual bytes are known.

## Cancellation, retry, and deletion

- `POST /v1/jobs/{id}/cancel` is idempotent. Cancel queued/processing work and return its job. If completion won the race, return the completed state; the adapter deletes/discards it if the user canceled. Abort decoding/encoding through context cancellation when feasible.
- User retry submits a new POST with incremented attempt and the same original/settings. Completed jobs in the batch are not resubmitted.
- `DELETE /v1/jobs/{id}` returns 204 after removing both input and result and revoking access; repeated deletion is also 204. The adapter resolves `deleteJob` only after success, or reports an actionable deletion error. Deleting a result in the UI retains the original browser File for reprocessing.
- `GET /v1/jobs/{id}/download` returns the image with correct content type, filename, and expiry/cache controls. Expired results return 410. The adapter must surface a 410 as expired and offer reprocessing rather than downloading an error body.

The mock deletes only local object URLs. Before integrating, make deletion errors/retries and any long-running cancellation acknowledgment explicit in the remote adapter. Do not show successful server deletion before acknowledgment.

## Errors

Use a consistent JSON envelope:

```json
{
  "error": {
    "code": "rate_limited",
    "message": "Too many requests. Try again shortly.",
    "retryAfterSeconds": 10,
    "requestId": "req_opaque"
  }
}
```

| Status    | Example code                       | Frontend behavior                                                 |
| --------- | ---------------------------------- | ----------------------------------------------------------------- |
| 400 / 422 | invalid_settings, invalid_image    | Show per-image actionable error; keep original                    |
| 413       | file_too_large, pixel_limit        | Show the capability limit; allow removal/replacement              |
| 415       | unsupported_format, animated_image | Reject that file without blocking other files                     |
| 409       | idempotency_conflict               | Explain retry conflict; do not blindly repeat                     |
| 429       | rate_limited                       | Parse Retry-After; disable retry until countdown ends             |
| 503       | unavailable                        | Show temporary failure; preserve completed downloads              |
| 410       | expired                            | Disable output preview/download and offer reprocessing            |
| 404       | job_not_found                      | Treat unavailable job as lost; preserve original for reprocessing |

The server chooses safe public messages and keeps internal errors in structured logs. Failed job responses use the same code/message shape in `error`. A processing error on one job never erases other job results.

## Integration checklist

1. Implement the endpoints and verify the contract with server tests.
2. Implement `ImageService` in a remote adapter; validate external responses at that boundary.
3. Translate errors, timestamps, progress, and AbortSignals; handle network loss during polling and downloads.
4. Configure the real API origin and restricted CORS; proxying is an optional deployment choice.
5. Remove the preview banner only when uploads, expiry, cancellation, deletion, metadata, and downloads are real.
6. Update landing/help/privacy copy to actual server retention and storage behavior before public launch.
7. Run all frontend scenarios against the Go service, including orientation, alpha, corrupt/animated files, duplicate names, expiry, and mixed batches.

No accounts or billing are needed for free launch. Keep quota policies configurable so optional subscriptions can be added later.
