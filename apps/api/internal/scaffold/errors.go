// Package scaffold provides explicit failures for unfinished learning exercises.
// Remove its use from each function as you implement that function.
package scaffold

import (
	"errors"
	"fmt"
)

// ErrNotImplemented identifies an unfinished function with errors.Is.
var ErrNotImplemented = errors.New("not implemented")

// NotImplemented includes the function name without pretending an operation succeeded.
func NotImplemented(operation string) error {
	return fmt.Errorf("%s: %w", operation, ErrNotImplemented)
}
