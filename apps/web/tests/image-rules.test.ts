import { describe, it, expect } from "vitest";
import {
  DEFAULT_SETTINGS,
  PREVIEW_CAPABILITIES,
  outputDimensions,
  settingsError,
  filename,
} from "../src/features/compression/lib/settings";
import {
  inspectImage,
  validateFile,
} from "../src/features/compression/lib/inspect-image";
import {
  applyBatchSettings,
  applyFileSettings,
} from "../src/features/compression/lib/queue";
import type { QueueItem } from "../src/features/compression/types";
function png(width: number, height: number, animated = false) {
  const bytes = new Uint8Array(animated ? 53 : 45),
    view = new DataView(bytes.buffer);
  bytes.set([137, 80, 78, 71, 13, 10, 26, 10]);
  view.setUint32(8, 13);
  bytes.set([73, 72, 68, 82], 12);
  view.setUint32(16, width);
  view.setUint32(20, height);
  view.setUint32(33, 0);
  bytes.set(animated ? [97, 99, 84, 76] : [73, 69, 78, 68], 37);
  return bytes.buffer;
}
function webp(animated: boolean) {
  const bytes = new Uint8Array(30),
    view = new DataView(bytes.buffer);
  bytes.set(new TextEncoder().encode("RIFF"));
  view.setUint32(4, 22, true);
  bytes.set(new TextEncoder().encode("WEBPVP8X"), 8);
  view.setUint32(16, 10, true);
  bytes[20] = animated ? 2 : 0;
  bytes[24] = 9;
  bytes[27] = 19;
  return bytes.buffer;
}
describe("geometry and settings", () => {
  it("fits landscape and portrait without upscaling", () => {
    const resize = {
      ...DEFAULT_SETTINGS.resize,
      mode: "custom" as const,
      width: 800,
      height: 800,
    };
    expect(outputDimensions(1200, 800, resize)).toEqual({
      width: 800,
      height: 533,
    });
    expect(outputDimensions(300, 600, resize)).toEqual({
      width: 300,
      height: 600,
    });
  });
  it("supports one automatic dimension and explicit upscaling", () => {
    expect(
      outputDimensions(200, 100, {
        mode: "custom",
        width: 800,
        height: null,
        keepAspectRatio: true,
        allowUpscale: true,
      }),
    ).toEqual({ width: 800, height: 400 });
  });
  it("supports independent dimensions and rejects invalid input", () => {
    expect(
      outputDimensions(1200, 800, {
        mode: "custom",
        width: 600,
        height: 600,
        keepAspectRatio: false,
        allowUpscale: false,
      }),
    ).toEqual({ width: 600, height: 600 });
    expect(
      settingsError(
        {
          ...DEFAULT_SETTINGS,
          resize: { ...DEFAULT_SETTINGS.resize, mode: "custom" },
        },
        PREVIEW_CAPABILITIES,
      ),
    ).toMatch(/Enter a width/);
    expect(
      settingsError(
        {
          ...DEFAULT_SETTINGS,
          resize: { ...DEFAULT_SETTINGS.resize, mode: "custom", width: 8193 },
        },
        PREVIEW_CAPABILITIES,
      ),
    ).toMatch(/8192/);
    expect(
      settingsError(
        { ...DEFAULT_SETTINGS, quality: NaN },
        PREVIEW_CAPABILITIES,
      ),
    ).toMatch(/Quality/);
  });
  it("creates safe names and correct extensions", () => {
    expect(filename("folder\\portrait.PNG", "image/jpeg")).toBe(
      "portrait-trimora.jpg",
    );
    expect(filename("../a:b.png", "image/webp")).toBe("a_b-trimora.webp");
  });
});
describe("image validation", () => {
  it("reads real signatures rather than trusting MIME labels", () => {
    expect(inspectImage(png(1200, 800))).toEqual({
      format: "image/png",
      width: 1200,
      height: 800,
    });
    expect(inspectImage(webp(false))).toEqual({
      format: "image/webp",
      width: 10,
      height: 20,
    });
    expect(() =>
      inspectImage(new TextEncoder().encode("this is not a PNG file").buffer),
    ).toThrow(/static JPEG/);
  });
  it("rejects animated PNG and WebP", () => {
    expect(() => inspectImage(png(10, 10, true))).toThrow(/Animated PNG/);
    expect(() => inspectImage(webp(true))).toThrow(/Animated WebP/);
  });
  it("enforces bytes and decoded dimensions before decoding", async () => {
    await expect(
      validateFile(
        new File([png(10000, 10000)], "large.png"),
        PREVIEW_CAPABILITIES,
      ),
    ).rejects.toThrow(/megapixel/);
    await expect(
      validateFile(new File([""], "empty.png"), PREVIEW_CAPABILITIES),
    ).rejects.toThrow(/empty/);
    await expect(
      validateFile(new File([png(10, 10)], "image.png"), {
        ...PREVIEW_CAPABILITIES,
        maxFileBytes: 1,
      }),
    ).rejects.toThrow(/limit/);
  });
  it("reports upright dimensions for an EXIF-rotated JPEG", () => {
    const bytes = new Uint8Array(50),
      view = new DataView(bytes.buffer);
    bytes.set([255, 216, 255, 225]);
    view.setUint16(4, 34);
    bytes.set([69, 120, 105, 102, 0, 0, 73, 73], 6);
    view.setUint16(14, 42, true);
    view.setUint32(16, 8, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 274, true);
    view.setUint16(24, 3, true);
    view.setUint32(26, 1, true);
    view.setUint16(30, 6, true);
    bytes.set([255, 192], 38);
    view.setUint16(40, 8);
    bytes[42] = 8;
    view.setUint16(43, 800);
    view.setUint16(45, 1200);
    bytes.set([255, 218], 48);
    expect(inspectImage(bytes.buffer)).toEqual({
      format: "image/jpeg",
      width: 800,
      height: 1200,
    });
  });
  it("handles malformed chunk lengths without unsafe reads", () => {
    const bytes = png(10, 10);
    new DataView(bytes).setUint32(33, 0xffffffff);
    expect(() => inspectImage(bytes)).toThrow(/truncated/);
  });
});
describe("per-image overrides", () => {
  const item = {
    id: "first",
    status: "completed",
    progress: 100,
    attempt: 1,
    result: { url: "blob:test" },
  } as QueueItem;
  it("batch changes invalidate only inheriting images", () => {
    const overridden = { ...item, id: "second", settings: DEFAULT_SETTINGS };
    const [first, second] = applyBatchSettings([item, overridden]);
    expect(first.status).toBe("ready");
    expect(first.result).toBeUndefined();
    expect(second.result?.url).toBe("blob:test");
  });
  it("resetting an override invalidates only that image", () => {
    const [first, second] = applyFileSettings(
      [
        { ...item, settings: DEFAULT_SETTINGS },
        { ...item, id: "second" },
      ],
      "first",
    );
    expect(first.settings).toBeUndefined();
    expect(first.result).toBeUndefined();
    expect(second.result).toBeDefined();
  });
});
