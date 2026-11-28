// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { useCompressionWorkspace } from "../src/features/compression/hooks/use-compression-workspace";
import { PREVIEW_CAPABILITIES } from "../src/features/compression/lib/settings";
import type {
  ImageService,
  JobResult,
} from "../src/features/compression/types";
const NativeURL = URL;
vi.stubGlobal(
  "URL",
  class extends NativeURL {
    static createObjectURL = vi.fn(() => `blob:${Math.random()}`);
    static revokeObjectURL = vi.fn();
  },
);
afterEach(cleanup);
function image(name: string) {
  const buffer = new ArrayBuffer(45),
    bytes = new Uint8Array(buffer),
    view = new DataView(buffer);
  bytes.set([137, 80, 78, 71, 13, 10, 26, 10]);
  view.setUint32(8, 13);
  bytes.set([73, 72, 68, 82], 12);
  view.setUint32(16, 10);
  view.setUint32(20, 10);
  bytes.set([73, 69, 78, 68], 37);
  const file = new File([buffer], name, { type: "image/png" });
  Object.defineProperty(file, "arrayBuffer", { value: async () => buffer });
  return file;
}
function deferredService() {
  const resolvers = new Map<string, () => void>();
  const service: ImageService = {
    getCapabilities: vi.fn(async () => PREVIEW_CAPABILITIES),
    process: vi.fn(
      (_file, _settings, options) =>
        new Promise<JobResult>((resolve, reject) => {
          options.onUpdate({ status: "processing", progress: null });
          const abort = () =>
            reject(new DOMException("Canceled", "AbortError"));
          options.signal.addEventListener("abort", abort, { once: true });
          resolvers.set(options.requestId, () => {
            options.signal.removeEventListener("abort", abort);
            resolve({
              jobId: options.requestId,
              url: "blob:result",
              name: "output.webp",
              bytes: 5,
              width: 10,
              height: 10,
              format: "image/webp",
              metadata: "remove",
              expiresAt: Date.now() + 60_000,
            });
          });
        }),
    ),
    deleteJob: vi.fn(async () => {}),
    dispose: vi.fn(),
  };
  return { service, resolvers };
}
describe("workspace lifecycle", () => {
  it("cancels one job while another completes, and retries only the canceled file", async () => {
    const { service, resolvers } = deferredService();
    const { result } = renderHook(() => useCompressionWorkspace(service));
    await waitFor(() => expect(result.current.loading).toBe(false));
    await act(async () => {
      await result.current.addFiles([image("one.png"), image("two.png")]);
    });
    let processing: Promise<void>;
    act(() => {
      processing = result.current.process();
    });
    expect(service.process).toHaveBeenCalledTimes(2);
    const [first, second] = result.current.items;
    await act(async () => {
      result.current.cancel(first.id);
      resolvers.get(second.id)!();
      await processing!;
    });
    expect(result.current.items.map((item) => item.status)).toEqual([
      "canceled",
      "completed",
    ]);
    act(() => {
      processing = result.current.process();
    });
    expect(service.process).toHaveBeenCalledTimes(3);
    await act(async () => {
      resolvers.get(first.id)!();
      await processing!;
    });
    expect(result.current.completed).toHaveLength(2);
  });
  it("clears result access without removing the original, and disposes resources on unmount", async () => {
    const { service, resolvers } = deferredService();
    const { result, unmount } = renderHook(() =>
      useCompressionWorkspace(service),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));
    await act(async () => {
      await result.current.addFiles([image("one.png")]);
    });
    let processing: Promise<void>;
    act(() => {
      processing = result.current.process();
    });
    const id = result.current.items[0].id;
    await act(async () => {
      resolvers.get(id)!();
      await processing!;
    });
    act(() => result.current.deleteResult(id));
    expect(result.current.items[0].status).toBe("deleted");
    expect(result.current.items[0].file.name).toBe("one.png");
    expect(service.deleteJob).toHaveBeenCalledWith(id);
    unmount();
    expect(service.dispose).toHaveBeenCalled();
    expect(URL.revokeObjectURL).toHaveBeenCalled();
  });
});
