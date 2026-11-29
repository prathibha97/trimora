import { afterEach, describe, expect, it, vi } from "vitest";
import { createMockImageService } from "../src/features/compression/services/mock-image-service";
import { DEFAULT_SETTINGS } from "../src/features/compression/lib/settings";
import type { JobUpdate } from "../src/features/compression/types";
const file = new File(["sample"], "sample.png", { type: "image/png" });
const encoder = vi.fn(async () => ({
  blob: new Blob(["output"], { type: "image/webp" }),
  name: "sample-trimora.webp",
  width: 100,
  height: 50,
}));
const options = (patch = {}) => ({
  requestId: "test",
  attempt: 1,
  index: 0,
  signal: new AbortController().signal,
  onUpdate: vi.fn<(update: JobUpdate) => void>(),
  ...patch,
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});
describe("mock service contract", () => {
  it("emits upload, queue, and processing before a downloadable result", async () => {
    vi.useFakeTimers();
    const service = createMockImageService("normal", encoder),
      updates = vi.fn(),
      pending = service.process(
        file,
        DEFAULT_SETTINGS,
        options({ onUpdate: updates }),
      );
    await vi.runAllTimersAsync();
    const result = await pending;
    expect(updates.mock.calls.map((call) => call[0].status)).toContain(
      "queued",
    );
    expect(updates.mock.calls[0][0]).toEqual({
      status: "uploading",
      progress: 10,
    });
    expect(result.bytes).toBe(6);
    expect(result.expiresAt).toBeGreaterThan(Date.now());
    expect(await (await fetch(result.url)).text()).toBe("output");
    await service.deleteJob(result.jobId);
    await expect(fetch(result.url)).rejects.toThrow();
    service.dispose();
  });
  it("cancels while waiting and emits no result", async () => {
    vi.useFakeTimers();
    const service = createMockImageService("slow", encoder),
      abort = new AbortController(),
      pending = service.process(
        file,
        DEFAULT_SETTINGS,
        options({ signal: abort.signal }),
      );
    const rejection = expect(pending).rejects.toMatchObject({
      name: "AbortError",
    });
    abort.abort();
    await rejection;
    expect(encoder).not.toHaveBeenCalled();
    service.dispose();
  });
  it("rate limits once with a retry timestamp, then permits retry", async () => {
    vi.useFakeTimers();
    const service = createMockImageService("rate-limited", encoder);
    await expect(
      service.process(file, DEFAULT_SETTINGS, options()),
    ).rejects.toMatchObject({
      detail: { code: "rate_limited", retryAt: expect.any(Number) },
    });
    const pending = service.process(
      file,
      DEFAULT_SETTINGS,
      options({ attempt: 2 }),
    );
    await vi.runAllTimersAsync();
    expect((await pending).bytes).toBe(6);
    service.dispose();
  });
  it("fails only selected batch files and permits retry", async () => {
    vi.useFakeTimers();
    const service = createMockImageService("mixed-failure", encoder);
    const pending = service.process(
      file,
      DEFAULT_SETTINGS,
      options({ index: 1 }),
    );
    const rejected = expect(pending).rejects.toMatchObject({
      detail: { code: "processing_failed" },
    });
    await vi.runAllTimersAsync();
    await rejected;
    const retry = service.process(
      file,
      DEFAULT_SETTINGS,
      options({ index: 1, attempt: 2 }),
    );
    await vi.runAllTimersAsync();
    expect((await retry).jobId).toBe("test");
    service.dispose();
  });
  it("exposes short retention for expiry testing", async () => {
    vi.useFakeTimers();
    const service = createMockImageService("expired", encoder),
      pending = service.process(file, DEFAULT_SETTINGS, options());
    await vi.runAllTimersAsync();
    expect((await pending).expiresAt - Date.now()).toBe(8000);
    service.dispose();
  });
  it("reports capability failure without pretending the service is ready", async () => {
    vi.useFakeTimers();
    const service = createMockImageService("capabilities-failure", encoder),
      pending = service.getCapabilities(new AbortController().signal);
    const rejection = expect(pending).rejects.toMatchObject({
      detail: { code: "unavailable" },
    });
    await vi.runAllTimersAsync();
    await rejection;
    service.dispose();
  });
});
