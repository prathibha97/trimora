# ADR 0001 — Two processes, one module

Status: proposed implementation baseline.

## Context

Trimora needs a request/response API and image jobs with independent deadlines, resource limits, cancellation, retries, and cleanup. The project should demonstrate Go service engineering while remaining manageable by one developer.

## Decision

Use one Go module with API and worker executables. Store jobs and queue claims in PostgreSQL. Start with shared private filesystem storage for local development; use an object-store adapter when deployment requires it. Keep cleanup as a worker task initially.

## Consequences

Shared models and packages keep changes easy to navigate. A durable database queue avoids a separate broker initially. Concurrency correctness now depends on leases, fencing, conditional updates, and meaningful PostgreSQL tests. Independent processes require shared storage and clear startup/shutdown ownership.

Revisit a dedicated broker, extra service, or different hosting model only when measured throughput, operational constraints, or recovery needs justify it.
