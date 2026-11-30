// Package session contains accepted accountless ownership for anonymous jobs.
// Design: docs/decisions/0003-anonymous-ownership.md (accepted; implementation pending).
// TODO(P03): Issue random short-lived bearer tokens and persist only their hashes.
// Scope every job read/mutation and idempotency key to its anonymous owner.
// No signup, password, account profile, or subscription is required.
// Never log tokens or rely on knowing a job ID as the sole ownership check.
package session
