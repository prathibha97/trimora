# Persistence and concurrency design — P03 to P06

Use this as a schema design checklist, not executable SQL. Follow [ADR 0003](decisions/0003-anonymous-ownership.md): fixed session expiry, owner-scoped tombstones, cumulative processing deadlines, and no cleanup cascade before object reconciliation.

## Suggested records

| Record | Fields to consider | Required behavior |
|---|---|---|
| Anonymous session/owner | opaque ID, token hash, created_at, expires_at | Token cannot be recovered from a database/log dump; define lifetime and cleanup |
| Job | ID, owner_id, validated settings, input key/name/bytes/hash, status, progress, error, created/updated times | Owner-scoped reads; constrained states and limits; no raw image data in rows |
| Result on job | object key, MIME, actual bytes, oriented output dimensions, metadata policy, completed_at, expires_at | Visible only after conditional completion; expiry never extended by polling |
| Lease on job | owner/worker ID, random token or monotonic generation, lease_until, heartbeat_at, attempt count, next_attempt_at | A stale worker cannot publish or renew a different claim |
| Idempotency | owner_id, key, canonical fingerprint, job_id, expiry | Unique owner/key; concurrent replay resolves to the same accepted job |
| Deletion/cleanup state | revoked_at/tombstone, delete_pending, last error, retry_at | Access is revoked immediately; bytes are deleted eventually and idempotently |

Keep initial queue state on the jobs table rather than adding a separate broker. Add indexes based on actual claim/lookup queries: owner+ID, queued/retryable jobs by eligibility, lease expiry, and result/deletion cleanup eligibility.

## Claim transaction

1. Select an eligible job with row locking and `SKIP LOCKED`.
2. Set processing state, attempt/lease generation, lease deadline, and heartbeat.
3. Commit.
4. Perform IO and image processing outside the transaction.
5. Publish only with a conditional update checking ID, processing state, live lease generation, and absence of cancellation/deletion.

A heartbeat or an unexpired deadline alone is not a fencing mechanism. Use an attempt token/generation to prevent a reclaimed worker from overwriting newer work.

## Race cases to decide and test

- Same idempotency key arrives concurrently with same bytes/settings.
- Same key arrives with different settings or bytes.
- Storage write succeeds but job transaction fails, or vice versa.
- Worker crashes after writing output but before publishing it.
- Worker A's lease expires; B claims; A returns late.
- Cancellation arrives before claim, during work, or after completion.
- Deletion arrives while a worker writes a result.
- Expiry occurs during a download request.
- Physical deletion fails after access is revoked.

Retry transient infrastructure failures within a bounded budget. Corrupt image/settings errors are permanent. A user retry is a fresh job with a fresh idempotency attempt; automatic worker retries remain attempts of the existing job.

## Source

PostgreSQL documents `SKIP LOCKED` as useful for multiple consumers of a queue-like table, while warning that its inconsistent view is not appropriate for general-purpose reads: [SELECT locking clauses](https://www.postgresql.org/docs/current/sql-select.html).
