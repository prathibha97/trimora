// Command worker is the Trimora worker process entry point.
package main

import (
	"fmt"
	"os"
)

func main() {
	// TODO(P04): Use signal.NotifyContext, config.Load/Validate, then app.RunWorker.
	// Report startup errors and exit nonzero; see docs/function-map.md.
	fmt.Fprintln(os.Stderr, "Trimora worker is scaffolded, not implemented. Start with TODO.md (P04).")
	os.Exit(1)
}
