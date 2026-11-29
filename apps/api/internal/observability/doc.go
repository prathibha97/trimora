// Package observability contains structured logs, measurements, and profiling.
// TODO(P01): Use log/slog with request/job IDs and safe error details.
// TODO(P08): Measure queue wait, processing duration, input/output bytes, and failure counts.
// Keep labels bounded; do not use filenames, tokens, or job IDs as metric labels.
// Enable pprof only on a restricted debug listener/environment, never by default publicly.
package observability
