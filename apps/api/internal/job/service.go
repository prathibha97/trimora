package job

import (
	"context"
	"time"

	"github.com/prathibha97/trimora/apps/api/internal/scaffold"
)

// Input identifies a private original object; it is not a public URL.
type Input struct {
	ObjectKey string
	Name      string
	Bytes     int64
	SHA256    string
}

// CreateInput contains validated, owner-scoped job admission information.
type CreateInput struct {
	OwnerID        string
	IdempotencyKey string
	Fingerprint    string
	Input          Input
	Settings       Settings
}

type Failure struct {
	Code    string
	Message string
}

// Repository is the small persistence contract consumed by Service.
// CreateOrReplay must atomically scope idempotency to an owner and reject mismatched payloads.
type Repository interface {
	CreateOrReplay(context.Context, CreateInput) (*Job, bool, error)
	Get(context.Context, string, string) (*Job, error)
	RequestCancel(context.Context, string, string) (*Job, error)
	MarkDeleted(context.Context, string, string, time.Time) error
}

type Service struct {
	Repository Repository
	Now        func() time.Time
}

// Create admits a job or returns its prior idempotent result. The bool indicates replay.
// TODO(P03): Validate ownership/settings, coordinate stored input and transaction, enforce quotas.
// Test: concurrent same-key replay, changed payload conflict, and failed-storage reconciliation.
func (s *Service) Create(ctx context.Context, input CreateInput) (*Job, bool, error) {
	return nil, false, scaffold.NotImplemented("job.Service.Create")
}

// Get retrieves only an owner's job and hides revoked/expired output access.
// TODO(P04): Map missing/expired/revoked records without exposing private object keys.
// Test: cross-owner lookup, unknown job, and expiry exactly at the boundary.
func (s *Service) Get(ctx context.Context, ownerID, jobID string) (*Job, error) {
	return nil, scaffold.NotImplemented("job.Service.Get")
}

// Cancel requests durable cancellation; a polling request's cancellation is unrelated.
// TODO(P05): Make repeated cancellation harmless and define completion-vs-cancel behavior.
// Test: queued, processing, completed, and cross-owner cancellation.
func (s *Service) Cancel(ctx context.Context, ownerID, jobID string) (*Job, error) {
	return nil, scaffold.NotImplemented("job.Service.Cancel")
}

// Delete revokes access before arranging physical cleanup; repeated deletion is harmless.
// TODO(P06): Preserve enough state to retry physical cleanup without restoring access.
// Test: owner checks, repeated delete, deletion during processing, and storage failures.
func (s *Service) Delete(ctx context.Context, ownerID, jobID string) error {
	return scaffold.NotImplemented("job.Service.Delete")
}
