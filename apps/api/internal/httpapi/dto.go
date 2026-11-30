package httpapi

import (
	"time"

	"github.com/prathibha97/trimora/apps/api/internal/job"
)

// These DTOs freeze the existing frontend field names, not runtime behavior.
// Session transport follows accepted ADR 0003; add its response DTO during P03.
// TODO(P03): Add strict decoding, validation, and explicit domain/DTO mapping.
// Map private object keys to authorized URLs; initialize warnings as [] rather than null.

type ResizeDTO struct {
	Mode            string `json:"mode"`
	Width           *int   `json:"width"`
	Height          *int   `json:"height"`
	KeepAspectRatio bool   `json:"keepAspectRatio"`
	AllowUpscale    bool   `json:"allowUpscale"`
}

type SettingsDTO struct {
	Format          job.Format         `json:"format"`
	Quality         int                `json:"quality"`
	BackgroundColor string             `json:"backgroundColor"`
	Metadata        job.MetadataPolicy `json:"metadata"`
	Resize          ResizeDTO          `json:"resize"`
}

type CapabilitiesDTO struct {
	InputFormats              []job.Format `json:"inputFormats"`
	OutputFormats             []job.Format `json:"outputFormats"`
	MaxFiles                  int          `json:"maxFiles"`
	MaxFileBytes              int64        `json:"maxFileBytes"`
	MaxPixels                 int64        `json:"maxPixels"`
	MaxOutputDimension        int          `json:"maxOutputDimension"`
	RetentionSeconds          int64        `json:"retentionSeconds"`
	SupportsMetadataRetention bool         `json:"supportsMetadataRetention"`
}

type ErrorDTO struct {
	Code              string `json:"code"`
	Message           string `json:"message"`
	RetryAfterSeconds *int   `json:"retryAfterSeconds,omitempty"`
	RequestID         string `json:"requestId,omitempty"`
}

type ErrorEnvelopeDTO struct {
	Error ErrorDTO `json:"error"`
}

type ResultDTO struct {
	URL       string             `json:"url"`
	Name      string             `json:"name"`
	Bytes     int64              `json:"bytes"`
	Width     int                `json:"width"`
	Height    int                `json:"height"`
	Format    job.Format         `json:"format"`
	ExpiresAt time.Time          `json:"expiresAt"`
	Metadata  job.MetadataPolicy `json:"metadata"`
}

type JobDTO struct {
	ID       string     `json:"id"`
	Status   job.Status `json:"status"`
	Progress *int       `json:"progress"`
	Result   *ResultDTO `json:"result"`
	Error    *ErrorDTO  `json:"error"`
	Warnings []string   `json:"warnings"`
}
