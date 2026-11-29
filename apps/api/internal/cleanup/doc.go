// Package cleanup contains expiry, deletion, and orphan reconciliation.
// TODO(P06): Enforce expires_at on reads, not just on a periodic cleanup tick.
// TODO(P06): Reconcile expired jobs, deleted jobs, partial uploads, and orphan outputs.
// TODO(P06): Retry failed physical deletions without restoring access to deleted files.
// Run as a periodic worker task first; add another executable only if operations need it.
package cleanup
