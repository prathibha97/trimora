package config

import (
	"errors"
	"fmt"
	"net"
	"strconv"
	"strings"
	"time"

	"github.com/caarlos0/env/v11"
)

// Config holds the planned API settings. Only settings consumed by implemented
// features have an effect. Never log the whole struct: it contains secrets.
type Config struct {
	Environment               string   `env:"TRIMORA_ENV" envDefault:"development"`
	HTTPAddr                  string   `env:"TRIMORA_HTTP_ADDR" envDefault:"127.0.0.1:8080"`
	DatabaseURL               string   `env:"DATABASE_URL"`
	StorageDir                string   `env:"TRIMORA_STORAGE_DIR" envDefault:".local/data"`
	AllowedOrigins            []string `env:"TRIMORA_ALLOWED_ORIGINS" envDefault:"http://localhost:3000"`
	Limits                    Limits
	Worker                    Worker
	HTTP                      HTTP
	RateLimits                RateLimits
	ResultTTL                 time.Duration `env:"TRIMORA_RESULT_TTL" envDefault:"1h"`
	SessionTTL                time.Duration `env:"TRIMORA_SESSION_TTL" envDefault:"2h"`
	CleanupInterval           time.Duration `env:"TRIMORA_CLEANUP_INTERVAL" envDefault:"1m"`
	ShutdownTimeout           time.Duration `env:"TRIMORA_SHUTDOWN_TIMEOUT" envDefault:"15s"`
	SupportsMetadataRetention bool          `env:"TRIMORA_SUPPORTS_METADATA_RETENTION" envDefault:"false"`
	DownloadSigningKey        string        `env:"TRIMORA_DOWNLOAD_SIGNING_KEY"`
}

type Limits struct {
	MaxFiles           int   `env:"TRIMORA_MAX_FILES" envDefault:"20"`
	MaxFileBytes       int64 `env:"TRIMORA_MAX_FILE_BYTES" envDefault:"20971520"`
	MaxInputPixels     int64 `env:"TRIMORA_MAX_INPUT_PIXELS" envDefault:"40000000"`
	MaxOutputPixels    int64 `env:"TRIMORA_MAX_OUTPUT_PIXELS" envDefault:"40000000"`
	MaxOutputDimension int   `env:"TRIMORA_MAX_OUTPUT_DIMENSION" envDefault:"8192"`
}

type Worker struct {
	Concurrency       int           `env:"TRIMORA_WORKER_CONCURRENCY" envDefault:"2"`
	QueueTimeout      time.Duration `env:"TRIMORA_QUEUE_TIMEOUT" envDefault:"5m"`
	JobTimeout        time.Duration `env:"TRIMORA_JOB_TIMEOUT" envDefault:"60s"`
	LeaseDuration     time.Duration `env:"TRIMORA_LEASE_DURATION" envDefault:"90s"`
	HeartbeatInterval time.Duration `env:"TRIMORA_HEARTBEAT_INTERVAL" envDefault:"15s"`
	MaxAttempts       int           `env:"TRIMORA_MAX_ATTEMPTS" envDefault:"3"`
}

type HTTP struct {
	ReadHeaderTimeout time.Duration `env:"TRIMORA_HTTP_READ_HEADER_TIMEOUT" envDefault:"5s"`
	ReadTimeout       time.Duration `env:"TRIMORA_HTTP_READ_TIMEOUT" envDefault:"30s"`
	WriteTimeout      time.Duration `env:"TRIMORA_HTTP_WRITE_TIMEOUT" envDefault:"30s"`
	IdleTimeout       time.Duration `env:"TRIMORA_HTTP_IDLE_TIMEOUT" envDefault:"60s"`
	MaxHeaderBytes    int           `env:"TRIMORA_HTTP_MAX_HEADER_BYTES" envDefault:"1048576"`
}

// RateLimits holds the planned P07 quota settings; the limiter is still a stub.
type RateLimits struct {
	RequestsPerMinute int `env:"TRIMORA_REQUESTS_PER_MINUTE" envDefault:"60"`
	MaxQueuedPerOwner int `env:"TRIMORA_MAX_QUEUED_PER_OWNER" envDefault:"20"`
	MaxQueuedGlobal   int `env:"TRIMORA_MAX_QUEUED_GLOBAL" envDefault:"200"`
}

// Load lets env parse the tags below, then checks our application rules.
// It reads the process environment; it does not load a .env file.
func Load() (Config, error) {
	cfg, err := env.ParseAs[Config]()
	if err != nil {
		// Parser errors can contain raw input. Report the field without leaking it.
		var parseError env.ParseError
		if errors.As(err, &parseError) {
			return Config{}, fmt.Errorf("invalid value for configuration field %s", parseError.Name)
		}
		return Config{}, fmt.Errorf("could not parse environment configuration; check the Config tags")
	}

	cfg.Environment = strings.TrimSpace(cfg.Environment)
	cfg.HTTPAddr = strings.TrimSpace(cfg.HTTPAddr)
	// Clean comma-separated origin entries without changing secret strings.
	origins := []string{}
	for _, origin := range cfg.AllowedOrigins {
		if origin = strings.TrimSpace(origin); origin != "" {
			origins = append(origins, origin)
		}
	}
	cfg.AllowedOrigins = origins

	if err := Validate(cfg); err != nil {
		return Config{}, err
	}
	return cfg, nil
}

// Validate rejects settings that cannot be used by this API.
func Validate(cfg Config) error {
	switch cfg.Environment {
	case "development", "staging", "production":
		// Supported environments.
	default:
		return fmt.Errorf("TRIMORA_ENV must be development, staging, or production")
	}

	// SplitHostPort handles both localhost:8080 and [::1]:8080.
	host, port, err := net.SplitHostPort(cfg.HTTPAddr)
	if err != nil || host == "" {
		return fmt.Errorf("TRIMORA_HTTP_ADDR must include a host and port, for example 127.0.0.1:8080")
	}
	portNumber, err := strconv.Atoi(port)
	if err != nil || portNumber < 1 || portNumber > 65535 {
		return fmt.Errorf("TRIMORA_HTTP_ADDR port must be between 1 and 65535")
	}
	return nil
}
