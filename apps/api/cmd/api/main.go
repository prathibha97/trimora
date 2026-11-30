// Command api is the Trimora api process entry point.
package main

import (
	"fmt"
	"net/http"
	"os"

	"github.com/gin-gonic/gin"
)

func main() {
	// TODO(P01): Use signal.NotifyContext, config.Load/Validate, then app.RunAPI.
	// Report startup errors and exit nonzero; see docs/function-map.md.

	router := gin.Default()
	router.GET("/ping", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"message": "pong",
		})
	})
	if err := router.Run("127.0.0.1:8080"); err != nil {
		fmt.Fprintln(os.Stderr, "start API:", err)
		os.Exit(1)
	}
}
