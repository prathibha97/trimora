// Command api is the Trimora api process entry point.
package main

import (
	"fmt"
	"log"
	"net/http"
	"os"

	"github.com/gin-gonic/gin"
	"github.com/prathibha97/trimora/apps/api/internal/config"
)

func main() {
	// TODO(P01): Use signal.NotifyContext, config.Load/Validate, then app.RunAPI.
	// Report startup errors and exit nonzero; see docs/function-map.md.

	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("Failed to load configuration: %v", err)
	}

	router := gin.Default()
	router.GET("/ping", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"message": "pong",
		})
	})
	if err := router.Run(cfg.HTTPAddr); err != nil {
		fmt.Fprintln(os.Stderr, "start API:", err)
		os.Exit(1)
	}
}
