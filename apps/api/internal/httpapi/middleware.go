package httpapi

import (
	"net/http"

	"github.com/prathibha97/trimora/apps/api/internal/config"

	"github.com/prathibha97/trimora/apps/api/internal/scaffold"
	"github.com/prathibha97/trimora/apps/api/internal/session"
)

// RequestID associates a bounded validated ID with request context and response.
// TODO(P01): Generate IDs when missing/invalid. Test untrusted oversized headers and propagation.
func RequestID(next http.Handler) (http.Handler, error) {
	return nil, scaffold.NotImplemented("httpapi.RequestID")
}

// Recover converts panics to safe responses and records diagnostic context.
// TODO(P01): Preserve correct response semantics. Test panic before/after response headers.
func Recover(next http.Handler) (http.Handler, error) {
	return nil, scaffold.NotImplemented("httpapi.Recover")
}

// CORS applies an explicit origin allowlist and preflight policy.
// TODO(P07): Validate methods/headers and credentials policy. Test rejected origins and preflight.
func CORS(next http.Handler, allowedOrigins []string) (http.Handler, error) {
	return nil, scaffold.NotImplemented("httpapi.CORS")
}

// RequireOwner resolves anonymous ownership into request context.
// TODO(P03): Read Authorization: Bearer per ADR 0003; never accept owner IDs or URL tokens. Test absent/expired tokens.
func RequireOwner(next http.Handler, sessions *session.Service) (http.Handler, error) {
	return nil, scaffold.NotImplemented("httpapi.RequireOwner")
}

// RateLimit bounds requests and queue admission without unbounded in-memory keys.
// TODO(P07): Define trusted proxy/IP handling and distributed quota policy. Test concurrent limits.
func RateLimit(next http.Handler, limits config.RateLimits) (http.Handler, error) {
	return nil, scaffold.NotImplemented("httpapi.RateLimit")
}
