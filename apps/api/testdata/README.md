# Image fixtures — P02/P08

Add small, redistributable fixtures with a short source/license note. Include static JPEG, PNG, WebP; transparent PNG; EXIF-rotated JPEG; animated PNG/WebP; truncated/corrupt headers; misleading extensions; and tiny images that grow after re-encoding.

Generate oversized-dimension headers in tests instead of committing huge or dangerous compressed images. Keep benchmark fixtures representative and reproducible. Do not commit user uploads or private photos.

Record expected oriented dimensions, alpha/background behavior, and metadata outcomes. Byte-for-byte codec output is often unstable across codec versions; prefer decoded output properties, valid format, and bounded resource behavior where appropriate.
