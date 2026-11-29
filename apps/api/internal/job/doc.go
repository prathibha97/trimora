// Package job contains image jobs and lifecycle rules.
// TODO(P02): Validate settings independently of HTTP and codecs.
// TODO(P03): Define job creation, lookup, idempotency, and repository needs.
// TODO(P05): Enforce valid state transitions with conditional persistence updates.
// Add small interfaces at their point of use; avoid generic repository frameworks.
package job
