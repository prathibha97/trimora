# Decision records

Keep short records for consequential choices, not every coding style preference.

Accepted records:

- [0006 — Account authentication](0006-account-authentication.md): optional Google/GitHub accounts, Go-owned sessions and authorization; implementation pending.

- [0003 — Anonymous ownership](0003-anonymous-ownership.md): fixed-lifetime bearer sessions and authenticated downloads; implementation pending.

Next records to write:

- `0002-image-codec.md`: JPEG/PNG/WebP support, native dependencies, metadata, memory, cancellation, licenses.
- `0004-job-leases.md`: claim query, fencing, heartbeat, reclaim, cancellation/completion races.
- `0005-production-storage-and-host.md`: real resource requirements, storage sharing, operating limits, deployment/recovery.

Template: Status; Context; Decision; Alternatives considered; Consequences; Evidence; Revisit trigger. Link measurements/tests rather than claiming one option is universally best.
