package observability

import (
	"io"
	"log/slog"

	"github.com/prathibha97/trimora/apps/api/internal/scaffold"
)

// NewLogger constructs structured logs without private credentials or image data.
// TODO(P01): Configure JSON output, level, and stable service/request/job attributes.
// Test: valid structured output and redaction of secrets and filenames.
func NewLogger(level slog.Level, output io.Writer) (*slog.Logger, error) {
	return nil, scaffold.NotImplemented("observability.NewLogger")
}
