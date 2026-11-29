// Package postgres contains postgresql persistence and durable job claims.
// TODO(P03): Add a PostgreSQL driver and versioned migrations after schema review.
// TODO(P03): Implement jobs, owner scope, idempotency, and transactions.
// TODO(P04): Atomically claim jobs with row locking and lease/fencing tokens.
// Never hold a database transaction while decoding or encoding an image.
// TODO(P05): Add lease renewal, crash recovery, and race-safe conditional updates.
package postgres
