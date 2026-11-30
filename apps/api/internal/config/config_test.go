package config

import (
	"os"
	"strings"
	"testing"
	"time"
)

func TestLoadDefaults(t *testing.T) {
	// Setenv registers cleanup to restore the original environment after the test.
	t.Setenv("TRIMORA_ENV", "temporary")
	t.Setenv("TRIMORA_HTTP_ADDR", "temporary")
	if err := os.Unsetenv("TRIMORA_ENV"); err != nil {
		t.Fatal(err)
	}
	if err := os.Unsetenv("TRIMORA_HTTP_ADDR"); err != nil {
		t.Fatal(err)
	}

	cfg, err := Load()
	if err != nil {
		t.Fatal(err)
	}
	if cfg.Environment != "development" || cfg.HTTPAddr != "127.0.0.1:8080" {
		t.Fatalf("unexpected defaults: %+v", cfg)
	}
}

func TestLoadOverrides(t *testing.T) {
	t.Setenv("TRIMORA_ENV", " staging ")
	t.Setenv("TRIMORA_HTTP_ADDR", " localhost:9090 ")
	cfg, err := Load()
	if err != nil {
		t.Fatal(err)
	}
	if cfg.Environment != "staging" || cfg.HTTPAddr != "localhost:9090" {
		t.Fatalf("environment overrides were not applied: %+v", cfg)
	}
}

func TestLoadRejectsInvalidSettings(t *testing.T) {
	tests := []struct{ name, environment, address, errorKey string }{
		{"unknown environment", "typo", "127.0.0.1:8080", "TRIMORA_ENV"},
		{"missing port", "development", "localhost", "TRIMORA_HTTP_ADDR"},
		{"missing host", "development", ":8080", "TRIMORA_HTTP_ADDR"},
		{"nonnumeric port", "development", "localhost:secret", "TRIMORA_HTTP_ADDR"},
		{"zero port", "development", "localhost:0", "TRIMORA_HTTP_ADDR"},
		{"out of range port", "development", "localhost:65536", "TRIMORA_HTTP_ADDR"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			t.Setenv("TRIMORA_ENV", tt.environment)
			t.Setenv("TRIMORA_HTTP_ADDR", tt.address)
			cfg, err := Load()
			if err == nil || !strings.Contains(err.Error(), tt.errorKey) {
				t.Fatalf("expected an error identifying %s", tt.errorKey)
			}
			if cfg.Environment != "" || cfg.HTTPAddr != "" {
				t.Fatal("must not return a partial config on failure")
			}
			if strings.Contains(err.Error(), "secret") {
				t.Fatal("error exposed the invalid value")
			}
		})
	}
}

func TestValidateIPv6Address(t *testing.T) {
	if err := Validate(Config{Environment: "development", HTTPAddr: "[::1]:8080"}); err != nil {
		t.Fatal(err)
	}
}

func TestLoadTypedOverrides(t *testing.T) {
	t.Setenv("TRIMORA_ENV", "development")
	t.Setenv("TRIMORA_HTTP_ADDR", "127.0.0.1:8080")
	t.Setenv("TRIMORA_WORKER_CONCURRENCY", "4")
	t.Setenv("TRIMORA_MAX_FILE_BYTES", "1099511627776")
	t.Setenv("TRIMORA_RESULT_TTL", "30m")
	t.Setenv("TRIMORA_SUPPORTS_METADATA_RETENTION", "true")
	t.Setenv("TRIMORA_ALLOWED_ORIGINS", " http://localhost:3000, ,https://example.test ")
	cfg, err := Load()
	if err != nil {
		t.Fatal(err)
	}
	if cfg.Worker.Concurrency != 4 {
		t.Error("worker concurrency override was ignored")
	}
	if cfg.Limits.MaxFileBytes != 1099511627776 {
		t.Error("64-bit byte limit was not parsed")
	}
	if cfg.ResultTTL != 30*time.Minute {
		t.Error("duration override was not parsed")
	}
	if !cfg.SupportsMetadataRetention {
		t.Error("boolean override was not parsed")
	}
	if len(cfg.AllowedOrigins) != 2 || cfg.AllowedOrigins[1] != "https://example.test" {
		t.Error("origin list was not parsed")
	}
}

func TestLoadRejectsMalformedTypedValues(t *testing.T) {
	tests := []struct{ key, value, field string }{
		{"TRIMORA_WORKER_CONCURRENCY", "secret-invalid-number", "Concurrency"},
		{"TRIMORA_MAX_FILE_BYTES", "9223372036854775808", "MaxFileBytes"},
		{"TRIMORA_RESULT_TTL", "60", "ResultTTL"},
		{"TRIMORA_SUPPORTS_METADATA_RETENTION", "yes", "SupportsMetadataRetention"},
	}
	for _, tt := range tests {
		t.Run(tt.key, func(t *testing.T) {
			t.Setenv("TRIMORA_ENV", "development")
			t.Setenv("TRIMORA_HTTP_ADDR", "127.0.0.1:8080")
			t.Setenv(tt.key, tt.value)
			_, err := Load()
			if err == nil || !strings.Contains(err.Error(), tt.field) {
				t.Fatalf("expected parse error naming %s", tt.key)
			}
			if strings.Contains(err.Error(), "secret") {
				t.Error("error exposed a raw value")
			}
		})
	}
}

// envDefault applies when a variable is missing OR explicitly empty.
func TestLoadEmptyValuesUseDefaults(t *testing.T) {
	t.Setenv("TRIMORA_ENV", "")
	t.Setenv("TRIMORA_HTTP_ADDR", "")
	t.Setenv("TRIMORA_MAX_FILES", "")
	cfg, err := Load()
	if err != nil {
		t.Fatal(err)
	}
	if cfg.Environment != "development" || cfg.HTTPAddr != "127.0.0.1:8080" || cfg.Limits.MaxFiles != 20 {
		t.Fatal("empty values should use envDefault")
	}
}
