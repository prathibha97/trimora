// Package worker contains bounded background processing and cancellation.
// TODO(P04): Run a fixed number of workers; do not spawn unlimited image goroutines.
// TODO(P04): Claim persisted work, process with deadlines, and publish atomically.
// TODO(P05): Observe durable cancel requests, renew leases, and reject stale completion.
// TODO(P05): Retry only transient failures within a bounded attempt budget.
// TODO(P08): Drain on shutdown and leave recoverable leases if the process crashes.
package worker
