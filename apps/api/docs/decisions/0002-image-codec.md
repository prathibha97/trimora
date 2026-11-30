# ADR 0002 — Image codec strategy

Status: **undecided**. T006 licensing review completed; technical selection is T014/P02.

The owner selected MIT for Trimora's original source. Read [the licensing review](../../../../docs/licensing/review.md) before choosing native dependencies. Candidate license families and exact attribution/source/relinking checkpoints are documented there. No codec dependency was added by T006.

## Decision still required in T014

Prove JPEG/PNG/WebP encoding and decoding, EXIF orientation, resizing/alpha, metadata guarantees, memory/thread limits and cancellation. Record pinned wrapper/native versions, licenses, enabled build components, linking strategy and runtime packaging/source obligations. Consider the Go standard JPEG/PNG baseline plus a maintained WebP encoder or a govips/libvips adapter, without treating either as selected here.

MIT Go wrappers do not replace native LGPL/BSD/IJG/libpng terms. Existing frontend Sharp native bundles also require artifact-specific review. Reject unmaintained candidates unless a separately supported fork and its complete license/security posture are established.

## Evidence required

Working fixture conversion, reproducible build/install instructions, resource/cancellation measurements, per-component notice inventory and documented release obligations. Finish these before accepting this ADR as the implemented codec decision.
