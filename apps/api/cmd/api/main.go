// Command api is the Trimora api process entry point.
package main

import (
	"fmt"
	"os"
)

func main() {
	// TODO(P01): Use signal.NotifyContext, config.Load/Validate, then app.RunAPI.
	// Report startup errors and exit nonzero; see docs/function-map.md.
	fmt.Fprintln(os.Stderr, "Trimora api is scaffolded, not implemented. Start with TODO.md (P01).")
	os.Exit(1)
}
