package cleanup

import (
	"context"
	"time"

	"github.com/prathibha97/trimora/apps/api/internal/scaffold"
	"github.com/prathibha97/trimora/apps/api/internal/storage"
)

type Candidate struct{ JobID, InputKey, ResultKey string }
type Repository interface {
	Candidates(context.Context, time.Time, int) ([]Candidate, error)
	Revoke(context.Context, string, time.Time) error
	MarkCleaned(context.Context, string) error
	ObjectReferenced(context.Context, string) (bool, error)
}
type Reconciler struct {
	Repository Repository
	Storage    storage.Store
	Interval   time.Duration
	BatchSize  int
	Now        func() time.Time
}

// Run schedules bounded reconciliation until shutdown.
// TODO(P06): Run sweeps with cancellation and report failures without busy loops.
// Test: shutdown, repeated sweep failures, and bounded batches.
func (r *Reconciler) Run(ctx context.Context) error { return scaffold.NotImplemented("cleanup.Run") }

// Sweep revokes downloads before deleting expired or explicitly deleted objects.
// TODO(P06): Make deletion retryable and mark cleaned only after all objects are gone.
// Test: partial deletion, missing objects, repeated sweeps, and concurrent downloads.
func (r *Reconciler) Sweep(ctx context.Context) (int, error) {
	return 0, scaffold.NotImplemented("cleanup.Sweep")
}

// SweepOrphans reconciles unreferenced objects left by crashes.
// TODO(P06): Page storage, allow an age grace period, and recheck references before deletion.
// Test: active writes survive, pagination, and interrupted cleanup resumes safely.
func (r *Reconciler) SweepOrphans(ctx context.Context) (int, error) {
	return 0, scaffold.NotImplemented("cleanup.SweepOrphans")
}
