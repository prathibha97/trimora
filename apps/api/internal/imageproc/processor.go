package imageproc

import (
	"context"
	"io"

	"github.com/prathibha97/trimora/apps/api/internal/job"
	"github.com/prathibha97/trimora/apps/api/internal/scaffold"
)

type Info struct {
	Format      job.Format
	Width       int
	Height      int
	Orientation int
	Animated    bool
}

type Output struct {
	Bytes    int64
	Width    int
	Height   int
	Format   job.Format
	Metadata job.MetadataPolicy
	Warnings []string
}

// Processor is the worker's codec-independent processing boundary.
// Inspect consumes bytes; reopen/rewind before reusing the same input for Process.
type Processor interface {
	Inspect(context.Context, io.Reader) (Info, error)
	Process(context.Context, io.Reader, io.Writer, job.Settings) (Output, error)
}

type Engine struct{ Limits job.Limits }

// NewEngine initializes the selected codec once with explicit resource limits.
// TODO(P02): Choose the codec, prove WebP encoding, and document native lifecycle/threads.
// Test: unsupported codec setup and a real encode to every advertised format.
func NewEngine(limits job.Limits) (*Engine, error) {
	return nil, scaffold.NotImplemented("imageproc.NewEngine")
}

// Inspect reads signatures, dimensions, orientation, and animation before full decode.
// TODO(P02): Bound header reads and validate all offsets/lengths; do not trust MIME names.
// Test: malformed headers, misleading extensions, APNG/WebP animation, EXIF rotation.
func (e *Engine) Inspect(ctx context.Context, source io.Reader) (Info, error) {
	return Info{}, scaffold.NotImplemented("imageproc.Engine.Inspect")
}

// Process performs validation, orientation, resize, background/metadata policy, and encoding.
// TODO(P02): Inspect before decode, enforce input/output budgets, measure real output bytes.
// Test: alpha preservation, JPEG background, quality, dimensions, larger output, cancellation.
func (e *Engine) Process(ctx context.Context, source io.Reader, destination io.Writer, settings job.Settings) (Output, error) {
	return Output{}, scaffold.NotImplemented("imageproc.Engine.Process")
}

// Close releases codec-wide resources after active jobs are drained.
// TODO(P02): Match the chosen codec's actual ownership rules rather than freeing shared state early.
// Test: shutdown while busy, error cleanup, and repeat-close behavior if supported.
func (e *Engine) Close() error {
	return scaffold.NotImplemented("imageproc.Engine.Close")
}

var _ Processor = (*Engine)(nil)
