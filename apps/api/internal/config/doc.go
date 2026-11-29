// Package config contains validated runtime configuration.
// TODO(P01): Parse the planned environment variables in .env.example.
// Validate positive limits, allowed origins, timeouts, and cross-field constraints.
// TODO(P04): Require heartbeat interval < lease duration and a valid worker count.
// TODO(P07): Require signing material and TLS-safe database settings outside development.
// Do not silently load a .env file or print secret values.
package config
