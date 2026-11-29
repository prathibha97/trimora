package app

import (
	"context"

	"github.com/prathibha97/trimora/apps/api/internal/config"
	"github.com/prathibha97/trimora/apps/api/internal/scaffold"
)

// RunAPI owns API dependencies and their shutdown order.
// TODO(P01): Construct logger/router/server; add DB/storage/session dependencies in P03.
// Test: startup failure releases resources; shutdown drains requests within its deadline.
func RunAPI(ctx context.Context, cfg config.Config) error {
	return scaffold.NotImplemented("app.RunAPI")
}

// RunWorker owns worker and cleanup dependencies and their shutdown order.
// TODO(P04): Construct DB, storage, processor and bounded runner; add reconciliation in P06.
// Test: failed startup closes earlier resources; shutdown joins work before closing dependencies.
func RunWorker(ctx context.Context, cfg config.Config) error {
	return scaffold.NotImplemented("app.RunWorker")
}
