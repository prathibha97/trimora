import type { Capabilities, ImageInfo } from "../types";
const ascii = (bytes: Uint8Array, offset: number, length: number) =>
  String.fromCharCode(...bytes.subarray(offset, offset + length));

// Inspect headers before decoding, including animation markers and pixel limits.
export function inspectImage(buffer: ArrayBuffer): ImageInfo {
  const b = new Uint8Array(buffer),
    v = new DataView(buffer);
  if (b.length < 12)
    throw new Error("This file is incomplete or is not a supported image.");
  if (
    b[0] === 137 &&
    ascii(b, 1, 3) === "PNG" &&
    b[4] === 13 &&
    b[5] === 10 &&
    b[6] === 26 &&
    b[7] === 10
  ) {
    if (b.length < 33 || ascii(b, 12, 4) !== "IHDR" || v.getUint32(8) !== 13)
      throw new Error("Invalid PNG header.");
    for (let offset = 8; offset + 12 <= b.length;) {
      const length = v.getUint32(offset),
        type = ascii(b, offset + 4, 4);
      if (length > b.length - offset - 12)
        throw new Error("This PNG file is truncated.");
      if (type === "acTL")
        throw new Error(
          "Animated PNG images aren’t supported. Choose a static image.",
        );
      if (type === "IEND") break;
      offset += length + 12;
    }
    return {
      format: "image/png",
      width: v.getUint32(16),
      height: v.getUint32(20),
    };
  }
  if (ascii(b, 0, 4) === "RIFF" && ascii(b, 8, 4) === "WEBP") {
    if (v.getUint32(4, true) + 8 > b.length)
      throw new Error("This WebP file is truncated.");
    let dimensions: ImageInfo | undefined;
    for (let offset = 12; offset + 8 <= b.length;) {
      const type = ascii(b, offset, 4),
        length = v.getUint32(offset + 4, true),
        data = offset + 8;
      if (length > b.length - data)
        throw new Error("This WebP file is truncated.");
      if (
        type === "ANIM" ||
        type === "ANMF" ||
        (type === "VP8X" && length >= 10 && b[data] & 2)
      )
        throw new Error(
          "Animated WebP images aren’t supported. Choose a static image.",
        );
      if (type === "VP8X" && length >= 10)
        dimensions = {
          format: "image/webp",
          width: 1 + b[data + 4] + (b[data + 5] << 8) + (b[data + 6] << 16),
          height: 1 + b[data + 7] + (b[data + 8] << 8) + (b[data + 9] << 16),
        };
      if (
        type === "VP8 " &&
        length >= 10 &&
        b[data + 3] === 157 &&
        b[data + 4] === 1 &&
        b[data + 5] === 42
      )
        dimensions ??= {
          format: "image/webp",
          width: v.getUint16(data + 6, true) & 0x3fff,
          height: v.getUint16(data + 8, true) & 0x3fff,
        };
      if (type === "VP8L" && length >= 5 && b[data] === 47)
        dimensions ??= {
          format: "image/webp",
          width: 1 + b[data + 1] + ((b[data + 2] & 63) << 8),
          height:
            1 +
            (b[data + 2] >> 6) +
            (b[data + 3] << 2) +
            ((b[data + 4] & 15) << 10),
        };
      offset = data + length + (length % 2);
    }
    if (dimensions) return dimensions;
    throw new Error("Invalid WebP header.");
  }
  if (b[0] === 255 && b[1] === 216) {
    let dimensions: ImageInfo | undefined,
      orientation = 1;
    for (let offset = 2; offset + 4 <= b.length;) {
      if (b[offset] !== 255) break;
      while (b[offset] === 255) offset++;
      const marker = b[offset++];
      if (marker === 218 || marker === 217) break;
      if (marker === 1 || (marker >= 208 && marker <= 215)) continue;
      if (offset + 2 > b.length) break;
      const length = v.getUint16(offset);
      if (length < 2 || length > b.length - offset)
        throw new Error("This JPEG file is truncated.");
      if (
        [
          192, 193, 194, 195, 197, 198, 199, 201, 202, 203, 205, 206, 207,
        ].includes(marker) &&
        length >= 8
      )
        dimensions = {
          format: "image/jpeg",
          width: v.getUint16(offset + 5),
          height: v.getUint16(offset + 3),
        };
      if (
        marker === 225 &&
        length >= 16 &&
        ascii(b, offset + 2, 6) === "Exif\0\0"
      ) {
        const start = offset + 8,
          end = offset + length,
          little = ascii(b, start, 2) === "II";
        const ifd = start + v.getUint32(start + 4, little);
        if (ifd >= start && ifd + 2 <= end) {
          const count = v.getUint16(ifd, little);
          for (
            let entry = ifd + 2;
            entry + 12 <= end && entry < ifd + 2 + count * 12;
            entry += 12
          ) {
            if (
              v.getUint16(entry, little) === 274 &&
              v.getUint16(entry + 2, little) === 3 &&
              v.getUint32(entry + 4, little) === 1
            )
              orientation = v.getUint16(entry + 8, little);
          }
        }
      }
      offset += length;
    }
    if (dimensions)
      return orientation >= 5 && orientation <= 8
        ? { ...dimensions, width: dimensions.height, height: dimensions.width }
        : dimensions;
    throw new Error("Invalid JPEG header.");
  }
  throw new Error(
    "Choose a static JPEG, PNG, or WebP image. Other formats and animations aren’t supported.",
  );
}
export async function validateFile(
  file: File,
  capabilities: Capabilities,
): Promise<ImageInfo> {
  if (!file.size) throw new Error("This file is empty.");
  if (file.size > capabilities.maxFileBytes)
    throw new Error(
      `File exceeds the ${Math.round(capabilities.maxFileBytes / 1024 / 1024)} MB limit.`,
    );
  const info = inspectImage(await file.arrayBuffer());
  if (!capabilities.inputFormats.includes(info.format))
    throw new Error("This image format is unavailable.");
  if (
    !info.width ||
    !info.height ||
    info.width * info.height > capabilities.maxPixels
  )
    throw new Error(
      `Image exceeds the ${capabilities.maxPixels / 1_000_000} megapixel limit.`,
    );
  return info;
}
