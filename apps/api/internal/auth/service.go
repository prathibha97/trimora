package auth

import (
	"context"
	"time"

	"github.com/prathibha97/trimora/apps/api/internal/scaffold"
)

type Provider string

const (
	Google Provider = "google"
	GitHub Provider = "github"
)

// UserID and OwnerID are internal IDs, never client-supplied authority.
type User struct {
	ID, OwnerID, DisplayName string
	CreatedAt                time.Time
}

// Identity keys accounts by verified provider subject, never email alone.
type Identity struct {
	Provider             Provider
	Subject, DisplayName string
}
type LoginStart struct {
	Provider   Provider
	ReturnPath string
}

// LoginRedirect contains private transaction material for the HTTP adapter.
// Never serialize TransactionToken into response JSON or redirect query strings.
type LoginRedirect struct {
	URL, TransactionToken string
	ExpiresAt             time.Time
}
type Callback struct {
	Provider                      Provider
	Code, State, TransactionToken string
}

// SessionSecret is delivered only in a secure HttpOnly cookie by the HTTP adapter.
type SessionSecret struct {
	Token   string
	Session Session
}
type Session struct {
	ID, UserID, OwnerID              string
	CreatedAt, LastSeenAt, ExpiresAt time.Time
}
type LoginResult struct {
	User       User
	Credential SessionSecret
	ReturnPath string
}

// Service dependencies will be added as narrow consumer-owned interfaces during P03-A.
type Service struct{ Now func() time.Time }

// BeginLogin starts a browser-bound authorization-code flow.
// TODO(P03-A): Allowlist provider/return path; store single-use state, PKCE verifier,
// OIDC nonce where supported, and a hash of the short-lived browser transaction token.
// Test: malicious redirects, concurrent login attempts, unsupported provider, and storage failure.
func (s *Service) BeginLogin(ctx context.Context, input LoginStart) (LoginRedirect, error) {
	return LoginRedirect{}, scaffold.NotImplemented("auth.BeginLogin")
}

// CompleteLogin validates the browser-bound transaction and establishes identity.
// TODO(P03-A): Atomically consume state, exchange code using maintained libraries;
// validate Google ID token issuer/audience/expiry/nonce, or fetch GitHub's authenticated
// user ID. Upsert by provider+subject and rotate to a fresh hashed session secret.
// Test: callback replay, missing transaction cookie, wrong state/provider/nonce,
// code exchange failure, forged identity, and concurrent first login.
func (s *Service) CompleteLogin(ctx context.Context, callback Callback) (LoginResult, error) {
	return LoginResult{}, scaffold.NotImplemented("auth.CompleteLogin")
}

// Authenticate validates a live, nonrevoked server-side account session.
// TODO(P03-A): Hash credential; check user status, idle/absolute expiry and revocation.
// Never accept browser user IDs or unverified provider tokens as account authority.
// Test: expired/revoked sessions, disabled account, DB outage, and owner isolation.
func (s *Service) Authenticate(ctx context.Context, token string) (*Session, error) {
	return nil, scaffold.NotImplemented("auth.Authenticate")
}

// CurrentUser resolves minimal profile data from an authenticated session.
// TODO(P03-A): Recheck live session/account and return only safe profile fields.
// Test: revoked session, deleted account, missing user, and private fields excluded.
func (s *Service) CurrentUser(ctx context.Context, sessionID string) (*User, error) {
	return nil, scaffold.NotImplemented("auth.CurrentUser")
}

// Logout invalidates one session immediately; HTTP also expires the cookie.
// TODO(P03-A): Revoke idempotently; require CSRF checks at the HTTP boundary.
// Test: repeated logout, DB failure, and immediate denial on the next request.
func (s *Service) Logout(ctx context.Context, sessionID string) error {
	return scaffold.NotImplemented("auth.Logout")
}

// RevokeAllSessions invalidates all sessions belonging to the current account.
// TODO(P03-A): Derive user from the authenticated session, verify fresh login,
// and commit revocation before confirming success. Require CSRF protection.
// Test: foreign account inaccessible, old cookies rejected, partial failure rollback.
func (s *Service) RevokeAllSessions(ctx context.Context, sessionID string) error {
	return scaffold.NotImplemented("auth.RevokeAllSessions")
}
