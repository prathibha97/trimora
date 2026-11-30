package session

import (
	"context"
	"time"

	"github.com/prathibha97/trimora/apps/api/internal/scaffold"
)

// These types sketch ADR 0003; its fixed-lifetime ownership design is accepted.
// Credentials.OwnerID is internal only; session HTTP responses expose token and expiresAt.
type Owner struct {
	ID        string
	TokenHash string
	ExpiresAt time.Time
}

// Credentials contains a raw bearer token only at issuance; never log or persist that token.
type Credentials struct {
	OwnerID   string
	Token     string
	ExpiresAt time.Time
}

type Repository interface {
	CreateSession(context.Context, Owner) error
	FindSessionByTokenHash(context.Context, string) (*Owner, error)
}

type Service struct {
	Repository Repository
	TTL        time.Duration
	Now        func() time.Time
}

// Create issues an accountless, unpredictable token and stores only its hash.
// TODO(P03): Generate cryptographically random credentials following ADR 0003 (32 random bytes, SHA-256 hash, fixed expiry).
// Test: token unpredictability/expiry, persisted hashes only, and database failure.
func (s *Service) Create(ctx context.Context) (Credentials, error) {
	return Credentials{}, scaffold.NotImplemented("session.Service.Create")
}

// Authenticate resolves a live anonymous owner without revealing tokens in errors/logs.
// TODO(P03): Hash/lookup the token, reject missing/expired credentials, and scope the request.
// Test: unknown token, expired token, and token A never resolving to owner B.
func (s *Service) Authenticate(ctx context.Context, token string) (*Owner, error) {
	return nil, scaffold.NotImplemented("session.Service.Authenticate")
}
