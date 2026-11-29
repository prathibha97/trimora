// Package session contains proposed accountless ownership for anonymous jobs.
// TODO(P00): Approve the anonymous-session extension in docs/01-architecture.md.
// TODO(P03): Issue random short-lived bearer tokens and persist only their hashes.
// Scope every job read/mutation and idempotency key to its anonymous owner.
// No signup, password, account profile, or subscription is required.
// Never log tokens or rely on knowing a job ID as the sole ownership check.
package session
