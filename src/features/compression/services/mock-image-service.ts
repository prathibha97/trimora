import type {
  ImageService,
  PreviewScenario,
  JobResult,
  CompressionSettings,
} from "../types";
import { PREVIEW_CAPABILITIES } from "../lib/settings";
import { compressImage } from "../lib/compress-image";
import { ImageServiceError } from "./image-service-error";
export function pause(milliseconds: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    signal.throwIfAborted();
    const abort = () => {
      clearTimeout(timer);
      reject(new DOMException("Canceled", "AbortError"));
    };
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", abort);
      resolve();
    }, milliseconds);
    signal.addEventListener("abort", abort, { once: true });
  });
}
type Encoder = (
  file: File,
  settings: CompressionSettings,
  signal: AbortSignal,
) => Promise<{ blob: Blob; name: string; width: number; height: number }>;

// A real PNG ancillary chunk makes the larger-output scenario downloadable and measurable.
async function paddedPng(blob: Blob, minBytes: number): Promise<Blob> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const payload = new TextEncoder().encode(
    "Trimora preview\0" + "x".repeat(Math.max(1, minBytes - bytes.length)),
  );
  const chunk = new Uint8Array(payload.length + 12),
    view = new DataView(chunk.buffer);
  view.setUint32(0, payload.length);
  chunk.set([116, 69, 88, 116], 4);
  chunk.set(payload, 8);
  let crc = 0xffffffff;
  for (const byte of chunk.subarray(4, -4)) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++)
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  view.setUint32(chunk.length - 4, (crc ^ 0xffffffff) >>> 0);
  return new Blob([bytes.slice(0, -12), chunk, bytes.slice(-12)], {
    type: "image/png",
  });
}
export function createMockImageService(
  scenario: PreviewScenario = "normal",
  encode: Encoder = compressImage,
): ImageService {
  const results = new Map<string, JobResult>();
  return {
    async getCapabilities(signal) {
      await pause(200, signal);
      if (scenario === "capabilities-failure")
        throw new ImageServiceError({
          code: "unavailable",
          message: "We couldn’t load the workspace limits. Try again shortly.",
        });
      return {
        ...PREVIEW_CAPABILITIES,
        retentionSeconds:
          scenario === "expired" ? 8 : PREVIEW_CAPABILITIES.retentionSeconds,
      };
    },
    async process(file, settings, options) {
      const { signal, onUpdate, requestId, attempt, index } = options;
      const step = scenario === "slow" ? 1000 : 140;
      signal.throwIfAborted();
      if (scenario === "rate-limited" && attempt === 1)
        throw new ImageServiceError({
          code: "rate_limited",
          message:
            "You’ve reached the temporary processing limit. Your images are safe to retry.",
          retryAt: Date.now() + 10_000,
        });
      if (scenario === "unavailable" && attempt === 1)
        throw new ImageServiceError({
          code: "unavailable",
          message:
            "The service is temporarily unavailable. Try this image again.",
        });
      for (const progress of [10, 40, 75, 100]) {
        onUpdate({ status: "uploading", progress });
        await pause(step, signal);
      }
      if (scenario === "upload-failure" && attempt === 1)
        throw new ImageServiceError({
          code: "upload_failed",
          message:
            "The upload was interrupted. Retry to send this image again.",
        });
      onUpdate({ status: "queued", progress: 0 });
      await pause(step * 3, signal);
      for (const progress of [10, 35, 70]) {
        onUpdate({ status: "processing", progress });
        await pause(step, signal);
      }
      if (scenario === "mixed-failure" && index % 2 === 1 && attempt === 1)
        throw new ImageServiceError({
          code: "processing_failed",
          message:
            "This image couldn’t be optimized. Other results are still available. Retry this image.",
        });
      const output = await encode(
        file,
        scenario === "larger-output"
          ? { ...settings, format: "image/png" }
          : settings,
        signal,
      );
      signal.throwIfAborted();
      const blob =
        scenario === "larger-output"
          ? await paddedPng(output.blob, file.size + 1024)
          : output.blob;
      signal.throwIfAborted();
      const previous = results.get(requestId);
      if (previous) URL.revokeObjectURL(previous.url);
      const result: JobResult = {
        jobId: requestId,
        url: URL.createObjectURL(blob),
        name:
          scenario === "larger-output"
            ? output.name.replace(/\.[^.]+$/, ".png")
            : output.name,
        bytes: blob.size,
        width: output.width,
        height: output.height,
        format: blob.type as JobResult["format"],
        metadata: settings.metadata,
        expiresAt:
          Date.now() +
          (scenario === "expired" ? 8 : PREVIEW_CAPABILITIES.retentionSeconds) *
            1000,
      };
      results.set(requestId, result);
      return result;
    },
    async deleteJob(id) {
      const result = results.get(id);
      if (result) URL.revokeObjectURL(result.url);
      results.delete(id);
    },
    dispose() {
      results.forEach((result) => URL.revokeObjectURL(result.url));
      results.clear();
    },
  };
}
