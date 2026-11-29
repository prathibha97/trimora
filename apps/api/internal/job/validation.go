package job

import "github.com/prathibha97/trimora/apps/api/internal/scaffold"

// Limits is the processor/domain subset of runtime configuration.
type Limits struct {
	MaxFileBytes       int64
	MaxInputPixels     int64
	MaxOutputPixels    int64
	MaxOutputDimension int
}

// ValidateSettings enforces allowed formats, quality, resize, background, and metadata rules.
// TODO(P02): Preserve nil/automatic dimensions; original mode ignores width/height.
// Test: PNG quality semantics, invalid colors, unsupported metadata, and impossible dimensions.
func ValidateSettings(settings Settings, limits Limits) error {
	return scaffold.NotImplemented("job.ValidateSettings")
}

// OutputDimensions calculates a fit or independent dimensions without implicit cropping.
// TODO(P02): Apply aspect ratio and opt-in upscaling, then enforce output bounds.
// Test: portrait/landscape, one automatic bound, rounding, zero values, and pixel overflow.
func OutputDimensions(width, height int, resize ResizeSettings, limits Limits) (int, int, error) {
	return 0, 0, scaffold.NotImplemented("job.OutputDimensions")
}

// Fingerprint binds idempotency to content and canonical validated settings.
// TODO(P03): Hash canonical input/settings consistently, never the original filename alone.
// Test: equivalent normalized settings match; different bytes or effective settings differ.
func Fingerprint(inputSHA256 string, settings Settings) (string, error) {
	return "", scaffold.NotImplemented("job.Fingerprint")
}

// ValidateTransition rejects invalid server lifecycle changes.
// TODO(P05): Define terminal states and completion/cancel/expiry transitions explicitly.
// Test: late completion cannot resurrect canceled, deleted, expired, or reclaimed work.
func ValidateTransition(from, to Status) error {
	return scaffold.NotImplemented("job.ValidateTransition")
}
