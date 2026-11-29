import type {
  Capabilities,
  CompressionSettings,
  ResizeSettings,
} from "../types";
export const DEFAULT_SETTINGS: CompressionSettings = {
  format: "image/webp",
  quality: 80,
  backgroundColor: "#ffffff",
  metadata: "remove",
  resize: {
    mode: "original",
    width: null,
    height: null,
    keepAspectRatio: true,
    allowUpscale: false,
  },
};
export const PREVIEW_CAPABILITIES: Capabilities = {
  inputFormats: ["image/jpeg", "image/png", "image/webp"],
  outputFormats: ["image/webp", "image/jpeg", "image/png"],
  maxFiles: 20,
  maxFileBytes: 20 * 1024 * 1024,
  maxPixels: 40_000_000,
  maxOutputDimension: 8192,
  retentionSeconds: 3600,
  supportsMetadataRetention: true,
};
export function settingsError(
  settings: CompressionSettings,
  capabilities: Capabilities,
): string | null {
  if (!capabilities.outputFormats.includes(settings.format))
    return "Choose a supported output format.";
  if (
    !Number.isInteger(settings.quality) ||
    settings.quality < 10 ||
    settings.quality > 100
  )
    return "Quality must be between 10 and 100.";
  if (!/^#[0-9a-f]{6}$/i.test(settings.backgroundColor))
    return "Choose a valid six-digit background color.";
  if (
    settings.metadata === "preserve" &&
    !capabilities.supportsMetadataRetention
  )
    return "Metadata retention is unavailable.";
  if (settings.resize.mode === "custom") {
    const { width, height } = settings.resize;
    if (width === null && height === null)
      return "Enter a width or height for custom sizing.";
    for (const dimension of [width, height]) {
      if (
        dimension !== null &&
        (!Number.isInteger(dimension) ||
          dimension < 1 ||
          dimension > capabilities.maxOutputDimension)
      )
        return `Dimensions must be whole numbers between 1 and ${capabilities.maxOutputDimension}.`;
    }
  }
  return null;
}
export function outputDimensions(
  width: number,
  height: number,
  resize: ResizeSettings,
) {
  if (resize.mode === "original") return { width, height };
  if (resize.keepAspectRatio) {
    let scale = Math.min(
      resize.width === null ? Infinity : resize.width / width,
      resize.height === null ? Infinity : resize.height / height,
    );
    if (!Number.isFinite(scale)) scale = 1;
    if (!resize.allowUpscale) scale = Math.min(1, scale);
    return {
      width: Math.max(1, Math.round(width * scale)),
      height: Math.max(1, Math.round(height * scale)),
    };
  }
  return {
    width: resize.allowUpscale
      ? (resize.width ?? width)
      : Math.min(width, resize.width ?? width),
    height: resize.allowUpscale
      ? (resize.height ?? height)
      : Math.min(height, resize.height ?? height),
  };
}
export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  return bytes < 1024 * 1024
    ? `${(bytes / 1024).toFixed(1)} KB`
    : `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}
export function expiryLabel(expiresAt: number, now: number) {
  const seconds = Math.max(0, Math.ceil((expiresAt - now) / 1000));
  if (!seconds) return "Expired";
  return seconds < 60
    ? `Expires in ${seconds}s`
    : `Expires in ${Math.max(1, Math.floor(seconds / 60))} min`;
}
export function filename(name: string, format: string) {
  const stem =
    name
      .replace(/\\/g, "/")
      .split("/")
      .pop()!
      .replace(/\.[^.]+$/, "")
      .replace(/[\u0000-\u001f<>:"|?*]/g, "_") || "image";
  return `${stem}-trimora.${format === "image/jpeg" ? "jpg" : format.split("/")[1]}`;
}
