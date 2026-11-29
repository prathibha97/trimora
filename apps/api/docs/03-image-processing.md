# Image processing — P02

## Decide the codec before the deployment shape

Go's standard image packages are useful for a baseline JPEG/PNG pipeline. The official `golang.org/x/image/webp` package exposes WebP decoding and dimension inspection; do not assume it provides WebP encoding.

For full JPEG/PNG/WebP output, evaluate a maintained encoder/library. A libvips-based adapter is a candidate because libvips supports those formats, but it introduces native libraries, codec build configuration, and lifecycle/threading considerations. Record your choice, license, supported format/metadata behavior, version, and memory/cancellation behavior before adding a Go dependency or Dockerfile.

Suggested ADR: `docs/decisions/0002-image-codec.md`. Status remains undecided in this scaffold. Do not add an unused codec dependency just to fill a folder.

## Pipeline

1. Enforce compressed byte limits while reading; inspect file signatures rather than trusting MIME names/extensions.
2. Read header dimensions and animation markers before full decode. Bound input pixels and malformed length/offset handling.
3. Decode with a controlled memory/thread budget; normalize EXIF orientation before resizing or metadata stripping.
4. Compute output geometry: original mode ignores bounds; custom ratio mode fits inside provided bounds without cropping; null means automatic. Upscaling is opt-in.
5. Preserve alpha for compatible outputs; composite onto the selected solid color for JPEG.
6. Encode using format-specific rules. PNG quality is lossless; a JPEG/WebP quality number is not meaningful for PNG.
7. Apply the explicit metadata policy. Define supported retained EXIF/IPTC/XMP/ICC fields by format; do not preserve stale orientation flags or make untested color/profile guarantees.
8. Validate output MIME/dimensions, measure actual bytes, and return warnings for unsupported retained fields.
9. Release buffers/readers/native objects on success, error, timeout, and cancellation.

A Go context does not automatically interrupt a native encoding call. Test the actual library. If cancellation/resource containment requires a subprocess, document it and terminate/reap it reliably. A bounded Go worker count must also account for the codec's own internal threads and peak memory per job.

## Metadata support

Keep retention capability false until it works. Do not silently accept `preserve` and strip everything. Return a clear settings/capability error or provide tested compatible retention and field-drop warnings. Always apply orientation even when removing metadata.

## Evidence

Use output properties rather than a promise that every file gets smaller. Include tiny/already-optimized files and larger-output cases. Distinguish lossy quality changes from resizing, and distinguish orchestration performance from the underlying encoder's work.

## Primary references

- [Go WebP package](https://pkg.go.dev/golang.org/x/image/webp)
- [libvips format support](https://github.com/libvips/libvips/wiki/Libvips)
- [libvips foreign load/save and metadata controls](https://www.libvips.org/API/8.16/VipsForeignSave.html)

Verify current library/release/platform support when selecting the dependency; nothing has been installed by this scaffold.
