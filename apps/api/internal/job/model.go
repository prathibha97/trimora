package job

import "time"

// Format is a MIME type supported by the service.
type Format string

const (
	JPEG Format = "image/jpeg"
	PNG  Format = "image/png"
	WebP Format = "image/webp"
)

// Status contains server states only. Uploading and ready belong to the client.
type Status string

const (
	Queued     Status = "queued"
	Processing Status = "processing"
	Completed  Status = "completed"
	Failed     Status = "failed"
	Canceled   Status = "canceled"
	Expired    Status = "expired"
)

// MetadataPolicy controls supported embedded metadata after applying orientation.
type MetadataPolicy string

const (
	RemoveMetadata   MetadataPolicy = "remove"
	PreserveMetadata MetadataPolicy = "preserve"
)

// ResizeSettings mirrors the frontend's sizing semantics; nil means automatic.
type ResizeSettings struct {
	Mode            string
	Width           *int
	Height          *int
	KeepAspectRatio bool
	AllowUpscale    bool
}

// Settings is independent of codecs and HTTP. Validation is a P02 exercise.
type Settings struct {
	Format          Format
	Quality         int
	BackgroundColor string
	Metadata        MetadataPolicy
	Resize          ResizeSettings
}

// Result describes stored output. HTTP builds a temporary download URL from it.
type Result struct {
	ObjectKey string
	Name      string
	Bytes     int64
	Width     int
	Height    int
	Format    Format
	Metadata  MetadataPolicy
	ExpiresAt time.Time
}

// Job is the starting domain model, not a final persistence schema.
// TODO(P03): Add owner scope, error details, timestamps, and lease fields as needed.
type Job struct {
	ID       string
	Status   Status
	Settings Settings
	Progress *int // nil means indeterminate; do not fabricate codec progress.
	Result   *Result
}
