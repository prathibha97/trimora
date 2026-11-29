// Package imageproc contains image inspection, transforms, encoding, and codec integration.
// TODO(P02): Inspect signatures, dimensions, and animation before full decode.
// TODO(P02): Apply orientation, resize, JPEG background, and format-specific encoding.
// TODO(P02): Select and document the WebP encoder; x/image/webp only decodes.
// TODO(P02): Implement bounded input/output resources and explicit metadata policy.
// TODO(P08): Benchmark representative files and inspect memory/CPU profiles.
// Keep native codec setup/shutdown outside per-image calls; respect codec thread-safety.
package imageproc
