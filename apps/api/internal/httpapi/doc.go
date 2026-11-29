// Package httpapi contains http routes, transport dtos, and middleware.
// TODO(P01): Build a net/http ServeMux; add health, readiness, and capabilities.
// TODO(P03): Add strict multipart/settings validation and consistent error envelopes.
// TODO(P04): Add job creation, polling, cancellation, deletion, and downloads.
// TODO(P07): Add scoped ownership, quotas, CORS, request IDs, and request limits.
// Map transport DTOs to job models; do not embed SQL or codec calls in handlers.
package httpapi
