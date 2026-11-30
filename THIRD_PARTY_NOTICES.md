# Third-party licensing

Trimora's original code is licensed under the [MIT License](LICENSE). Dependencies, copied components, fonts, codecs, binaries and fixtures retain their upstream terms. They are not relicensed by Trimora.

See the [T006 licensing review](docs/licensing/review.md) and [dependency evidence inventory](docs/licensing/dependency-license-inventory.json) for scope, inspected versions, native-code caveats and release follow-through.

Important boundaries: Gin/most UI code are permissive; JSZip is used under its MIT alternative; Geist font assets retain OFL; Air is GPL-licensed development tooling and must not be bundled into production images without separately satisfying its distribution terms. Existing Sharp native bundles and any future libvips/codec build retain their own LGPL/other native terms.

This document is an attribution/obligation index, **not** the complete license/NOTICE/source bundle for an executable, browser distribution or container. Before conveying one, collect exact notices and source/replacement materials for its actual versions and enabled components (T014/T061/T063/T068). Preserve upstream author notices and record fixture/image provenance. Free hosting or later subscriptions do not waive license obligations.
