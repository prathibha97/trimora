package httpapi

import (
	"net/http"

	"github.com/prathibha97/trimora/apps/api/internal/auth"
	"github.com/prathibha97/trimora/apps/api/internal/scaffold"
	"github.com/prathibha97/trimora/apps/api/internal/session"
)

// Account auth routes are defined in ADR 0006; no route is wired yet.

// BeginLogin is an account-auth HTTP boundary.
// TODO(P03-A): Validate exact Origin, allowlisted provider/path; set browser transaction cookie and redirect.
// Test: success, malformed/forged requests, dependency failure, and ADR 0006 security cases.
func (h *Handler) BeginLogin(w http.ResponseWriter, r *http.Request) {
	http.Error(w, "BeginLogin: not implemented", http.StatusNotImplemented)
}

// CompleteLogin is an account-auth HTTP boundary.
// TODO(P03-A): Validate one-use browser-bound callback via auth.Service; set fresh secure cookie and redirect.
// Test: success, malformed/forged requests, dependency failure, and ADR 0006 security cases.
func (h *Handler) CompleteLogin(w http.ResponseWriter, r *http.Request) {
	http.Error(w, "CompleteLogin: not implemented", http.StatusNotImplemented)
}

// CurrentUser is an account-auth HTTP boundary.
// TODO(P03-A): Resolve live account session and return minimal user/expiry fields with no-store.
// Test: success, malformed/forged requests, dependency failure, and ADR 0006 security cases.
func (h *Handler) CurrentUser(w http.ResponseWriter, r *http.Request) {
	http.Error(w, "CurrentUser: not implemented", http.StatusNotImplemented)
}

// CSRFToken is an account-auth HTTP boundary.
// TODO(P03-A): Return a session-bound CSRF token only to a live account session; no-store.
// Test: success, malformed/forged requests, dependency failure, and ADR 0006 security cases.
func (h *Handler) CSRFToken(w http.ResponseWriter, r *http.Request) {
	http.Error(w, "CSRFToken: not implemented", http.StatusNotImplemented)
}

// Logout is an account-auth HTTP boundary.
// TODO(P03-A): Require Origin/CSRF; revoke current session before confirming and clearing cookie.
// Test: success, malformed/forged requests, dependency failure, and ADR 0006 security cases.
func (h *Handler) Logout(w http.ResponseWriter, r *http.Request) {
	http.Error(w, "Logout: not implemented", http.StatusNotImplemented)
}

// LogoutAll is an account-auth HTTP boundary.
// TODO(P03-A): Require Origin/CSRF and fresh authentication; revoke all sessions transactionally.
// Test: success, malformed/forged requests, dependency failure, and ADR 0006 security cases.
func (h *Handler) LogoutAll(w http.ResponseWriter, r *http.Request) {
	http.Error(w, "LogoutAll: not implemented", http.StatusNotImplemented)
}

// RequirePrincipal normalizes guest or account authentication into verified owner context.
// TODO(P03-A): Reject simultaneous bearer/cookie credentials; never downgrade invalid
// account auth to guest. Derive owner solely from validated server-side records.
// Test: guest/account isolation, ambiguous credentials, expired cookie, and DB failure.
func RequirePrincipal(next http.Handler, accounts *auth.Service, guests *session.Service) (http.Handler, error) {
	return nil, scaffold.NotImplemented("httpapi.RequirePrincipal")
}

// ProtectAccountMutation enforces Origin and session-bound CSRF for cookie mutations.
// TODO(P03-A): Apply to every unsafe cookie-authenticated job/auth route; exempt only
// explicitly validated OAuth callbacks, which use their browser-bound transaction.
// Test: missing/foreign Origin, missing/wrong CSRF, and valid guest bearer behavior.
func ProtectAccountMutation(next http.Handler) (http.Handler, error) {
	return nil, scaffold.NotImplemented("httpapi.ProtectAccountMutation")
}
