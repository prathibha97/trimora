# Frontend acceptance

The frontend is ready for backend implementation when these flows pass against the mock. Real server behavior remains an integration milestone.

| Flow                                                   | Where to review                                             |
| ------------------------------------------------------ | ----------------------------------------------------------- |
| Normal upload, queue, processing, results, ZIP         | `/compress`, try sample or choose files                     |
| Per-image format/quality/resize/background/metadata    | Settings icon on each row                                   |
| Batch change preserves explicit overrides              | Finish batch, override one image, change batch quality      |
| Dimensions, aspect ratio, upscaling                    | Custom dimensions; compare original and output sizes        |
| Transparency background                                | JPEG with a transparent PNG and a selected color            |
| Unsupported, animated, empty, oversized, corrupt files | Drop files; header validation is independent per file       |
| Original download and no-savings fallback              | `/preview`, larger-output scenario                          |
| Slow jobs, cancel one, cancel batch                    | `/preview`, slow scenario                                   |
| Mixed success, retry only failed                       | `/preview`, partial batch failure, load two samples         |
| Interrupted upload / service failure                   | `/preview`, corresponding scenario, retry                   |
| Rate limit countdown                                   | `/preview`, rate limit, wait for retry                      |
| Expiry, disabled downloads, reprocess                  | `/preview`, download expiry, wait eight seconds             |
| Capability failure and reload                          | `/preview`, loading failure; return to normal to recover    |
| Clear confirmation, remove file, delete result         | Workspace row actions and Clear all                         |
| Comparison slider, individual original/output          | Compare on completed image                                  |
| Mobile navigation and workspace                        | 390px viewport, light and dark                              |
| Help, privacy, 404, page error fallback                | `/help`, `/privacy`, missing path; error boundary component |
| Keyboard, labels, dialog focus, reduced motion         | Tab through controls; automated axe settings checks         |

Automated tests cover signature parsing/animation rejection, byte/pixel limits, geometry, invalid settings, override isolation, mock lifecycle/cancellation/retry/retention, and settings accessibility. Browser checks cover actual image encoding and downloads. This is not a claim of WCAG certification or production backend readiness.
