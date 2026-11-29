package worker

import (
	"context"
	"time"

	"github.com/prathibha97/trimora/apps/api/internal/imageproc"
	"github.com/prathibha97/trimora/apps/api/internal/job"
	"github.com/prathibha97/trimora/apps/api/internal/scaffold"
	"github.com/prathibha97/trimora/apps/api/internal/storage"
)

type Claim struct {
	Job        job.Job
	LeaseToken string
	LeaseUntil time.Time
	Attempt    int
}
type Queue interface {
	Claim(context.Context, string, time.Duration) (*Claim, error)
	RenewLease(context.Context, string, string, time.Duration) (bool, error)
	Complete(context.Context, string, string, job.Result, []string) error
	Fail(context.Context, string, string, job.Failure, *time.Time) error
	CancelRequested(context.Context, string, string) (bool, error)
	MarkCanceled(context.Context, string, string) error
	ReclaimExpired(context.Context, time.Time, int) (int, error)
}
type Runner struct {
	Queue                                        Queue
	Processor                                    imageproc.Processor
	Storage                                      storage.Store
	Concurrency, MaxAttempts                     int
	JobTimeout, LeaseDuration, HeartbeatInterval time.Duration
}

// Run starts a bounded pool and joins all goroutines on shutdown.
// TODO(P04): Claim only when capacity is available; stop claiming on cancellation.
// Test: bounded parallelism, empty queue, shutdown, and queue failures.
func (r *Runner) Run(ctx context.Context) error { return scaffold.NotImplemented("worker.Run") }

// ProcessClaim processes one fenced attempt and publishes its private output.
// TODO(P04/P05): Open input, enforce timeout, process, close resources, and conditionally persist the result.
// Test: processing failure, lease loss, cancellation, and cleanup after a rejected completion.
func (r *Runner) ProcessClaim(ctx context.Context, claim Claim) error {
	return scaffold.NotImplemented("worker.ProcessClaim")
}

// WatchClaim renews ownership and cancels work after cancellation or lease loss.
// TODO(P05): Poll with bounded timers; always join this loop before returning from the attempt.
// Test: failed renewal, cancel request, and no goroutine leaks.
func (r *Runner) WatchClaim(ctx context.Context, claim Claim, cancel context.CancelFunc) error {
	return scaffold.NotImplemented("worker.WatchClaim")
}
