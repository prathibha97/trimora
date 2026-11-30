// Package config loads environment variables using caarlos0/env struct tags.
// env names the variable; envDefault supplies its missing/empty default.
// Validate checks application rules; feature-specific rules grow with consumers.
// This package does not automatically load .env files or log secret values.
package config
