import type { CompressionSettings } from "../types";
import { filename, outputDimensions } from "./settings";
export async function compressImage(
  file: File,
  settings: CompressionSettings,
  signal: AbortSignal,
) {
  signal.throwIfAborted();
  const source = URL.createObjectURL(file);
  try {
    const image = new Image();
    await new Promise<void>((resolve, reject) => {
      const abort = () => reject(new DOMException("Canceled", "AbortError"));
      const cleanup = () => signal.removeEventListener("abort", abort);
      signal.addEventListener("abort", abort, { once: true });
      image.onload = () => {
        cleanup();
        resolve();
      };
      image.onerror = () => {
        cleanup();
        reject(new Error("This image could not be decoded. Try another file."));
      };
      image.src = source;
    });
    signal.throwIfAborted();
    const dimensions = outputDimensions(
      image.naturalWidth,
      image.naturalHeight,
      settings.resize,
    );
    if (
      !dimensions.width ||
      !dimensions.height ||
      dimensions.width * dimensions.height > 40_000_000
    )
      throw new Error(
        "Output exceeds the 40 megapixel limit. Reduce its dimensions.",
      );
    const canvas = document.createElement("canvas");
    canvas.width = dimensions.width;
    canvas.height = dimensions.height;
    const context = canvas.getContext("2d");
    if (!context)
      throw new Error("Your browser could not start image processing.");
    if (settings.format === "image/jpeg") {
      context.fillStyle = settings.backgroundColor;
      context.fillRect(0, 0, canvas.width, canvas.height);
    }
    // Browsers apply EXIF orientation on decode; encoded pixels are upright.
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (result) =>
          result
            ? resolve(result)
            : reject(new Error("Encoding failed. Try a different format.")),
        settings.format,
        settings.quality / 100,
      ),
    );
    signal.throwIfAborted();
    if (blob.type !== settings.format)
      throw new Error(
        "Your browser does not support this output format. Try another format.",
      );
    return { blob, name: filename(file.name, blob.type), ...dimensions };
  } finally {
    URL.revokeObjectURL(source);
  }
}
