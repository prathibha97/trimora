package config

import (
	"time"

	"github.com/prathibha97/trimora/apps/api/internal/scaffold"
)

// Config describes the planned settings in .env.example. It has no defaults yet.
// Never log this entire struct: DatabaseURL and DownloadSigningKey are secrets.
type Config struct {
	Environment               string
	HTTPAddr                  string
	DatabaseURL               string
	StorageDir                string
	AllowedOrigins            []string
	Limits                    Limits
	Worker                    Worker
	HTTP                      HTTP
	RateLimits                RateLimits
	ResultTTL                 time.Duration
	SessionTTL                time.Duration
	CleanupInterval           time.Duration
	ShutdownTimeout           time.Duration
	SupportsMetadataRetention bool
	DownloadSigningKey        string
}

type Limits struct {
	MaxFiles           int
	MaxFileBytes       int64
	MaxInputPixels     int64
	MaxOutputPixels    int64
	MaxOutputDimension int
}

type Worker struct {
	Concurrency       int
	QueueTimeout      time.Duration
	JobTimeout        time.Duration
	LeaseDuration     time.Duration
	HeartbeatInterval time.Duration
	MaxAttempts       int
}

type HTTP struct {
	ReadHeaderTimeout time.Duration
	ReadTimeout       time.Duration
	WriteTimeout      time.Duration
	IdleTimeout       time.Duration
	MaxHeaderBytes    int
}

// RateLimits is a P07 extension; add corresponding configuration keys when needed.
type RateLimits struct {
	RequestsPerMinute int
	MaxQueuedPerOwner int
	MaxQueuedGlobal   int
}

// Load reads environment values, applies deliberate defaults, and calls Validate.
// TODO(P01): Parse .env.example settings without silently loading files or printing secrets.
// Test: missing required values, bad integers/durations, and explicit overrides.
func Load() (Config, error) {
	return Config{}, scaffold.NotImplemented("config.Load")
}

// Validate rejects invalid values and incompatible limits before startup.
// TODO(P01): Check HTTP, pixel/byte limits, owner lifetime, deadlines, and origins.
// TODO(P07): Require production-safe database/signing settings; do not log their values.
// Test: zero/negative limits, heartbeat >= lease, and session TTL too short for jobs/results.
func Validate(cfg Config) error {
	return scaffold.NotImplemented("config.Validate")
}
