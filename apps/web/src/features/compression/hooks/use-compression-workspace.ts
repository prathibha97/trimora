"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import JSZip from "jszip";
import type {
  Capabilities,
  CompressionSettings,
  ImageService,
  QueueItem,
} from "../types";
import { DEFAULT_SETTINGS, settingsError } from "../lib/settings";
import { validateFile } from "../lib/inspect-image";
import { applyBatchSettings, applyFileSettings, resetItem } from "../lib/queue";
import { ImageServiceError } from "../services/image-service-error";

export function saveFile(url: string, name: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
export function useCompressionWorkspace(service: ImageService) {
  const [items, setItems] = useState<QueueItem[]>([]),
    itemsRef = useRef<QueueItem[]>([]);
  const [settings, setSettings] =
    useState<CompressionSettings>(DEFAULT_SETTINGS);
  const [capabilities, setCapabilities] = useState<Capabilities | null>(null);
  const [loading, setLoading] = useState(true),
    [loadError, setLoadError] = useState("");
  const [busy, setBusy] = useState(false),
    running = useRef(false);
  const [validating, setValidating] = useState(false),
    checking = useRef(false);
  const [zipping, setZipping] = useState(false),
    zipLock = useRef(false);
  const [notice, setNotice] = useState("");
  const [preferOriginal, setPreferOriginal] = useState(true);
  const [now, setNow] = useState(() => Date.now());
  const mounted = useRef(true),
    controllers = useRef(new Map<string, AbortController>()),
    previews = useRef(new Set<string>());
  const capabilityController = useRef<AbortController | null>(null);
  const commit = useCallback((fn: (items: QueueItem[]) => QueueItem[]) => {
    if (!mounted.current) return;
    itemsRef.current = fn(itemsRef.current);
    setItems(itemsRef.current);
  }, []);
  useEffect(() => {
    mounted.current = true;
    const abort = new AbortController();
    capabilityController.current = abort;
    service
      .getCapabilities(abort.signal)
      .then((result) => {
        if (!abort.signal.aborted) {
          setCapabilities(result);
          setLoading(false);
        }
      })
      .catch((error) => {
        if (!abort.signal.aborted) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Couldn’t load the workspace.",
          );
          setLoading(false);
        }
      });
    const active = controllers.current,
      urls = previews.current;
    const clock = setInterval(() => {
      const time = Date.now();
      setNow(time);
      const expired = itemsRef.current.filter(
        (item) =>
          item.status === "completed" &&
          item.result &&
          item.result.expiresAt <= time,
      );
      if (expired.length) {
        expired.forEach((item) => {
          void service.deleteJob(item.result!.jobId);
        });
        const ids = new Set(expired.map((item) => item.id));
        commit((previous) =>
          previous.map((item) =>
            ids.has(item.id)
              ? { ...item, status: "expired", result: undefined, progress: 0 }
              : item,
          ),
        );
      }
    }, 1000);
    return () => {
      mounted.current = false;
      abort.abort();
      capabilityController.current?.abort();
      active.forEach((controller) => controller.abort());
      active.clear();
      urls.forEach(URL.revokeObjectURL);
      urls.clear();
      service.dispose();
      clearInterval(clock);
    };
  }, [service, commit]);
  async function reloadCapabilities() {
    setLoading(true);
    setLoadError("");
    capabilityController.current?.abort();
    const abort = new AbortController();
    capabilityController.current = abort;
    try {
      const result = await service.getCapabilities(abort.signal);
      if (mounted.current && !abort.signal.aborted) setCapabilities(result);
    } catch (error) {
      if (mounted.current && !abort.signal.aborted)
        setLoadError(
          error instanceof Error ? error.message : "Couldn’t load limits.",
        );
    } finally {
      if (mounted.current && !abort.signal.aborted) setLoading(false);
    }
  }
  async function addFiles(files: File[]) {
    if (!capabilities || checking.current || running.current || zipLock.current)
      return;
    checking.current = true;
    setValidating(true);
    const errors: string[] = [];
    const accepted: QueueItem[] = [];
    try {
      for (const file of files) {
        if (
          itemsRef.current.length + accepted.length >=
          capabilities.maxFiles
        ) {
          errors.push(
            `You can add up to ${capabilities.maxFiles} images per batch.`,
          );
          break;
        }
        try {
          const info = await validateFile(file, capabilities);
          if (!mounted.current) return;
          const preview = URL.createObjectURL(file);
          previews.current.add(preview);
          accepted.push({
            id: crypto.randomUUID(),
            file,
            info,
            preview,
            status: "ready",
            progress: 0,
            attempt: 0,
          });
        } catch (error) {
          errors.push(
            `${file.name}: ${error instanceof Error ? error.message : "Couldn’t read this file."}`,
          );
        }
      }
      if (mounted.current) {
        commit((previous) => [...previous, ...accepted]);
        setNotice(errors.join(" "));
      }
    } finally {
      checking.current = false;
      if (mounted.current) setValidating(false);
    }
  }
  function release(item: QueueItem) {
    URL.revokeObjectURL(item.preview);
    previews.current.delete(item.preview);
    if (item.result) void service.deleteJob(item.result.jobId);
  }
  function remove(id: string) {
    if (running.current || zipLock.current || checking.current) return;
    const item = itemsRef.current.find((item) => item.id === id);
    if (item) release(item);
    commit((previous) => previous.filter((item) => item.id !== id));
  }
  function clear() {
    if (running.current || zipLock.current || checking.current) return;
    itemsRef.current.forEach(release);
    commit(() => []);
    setNotice("");
  }
  function changeSettings(next: CompressionSettings) {
    if (running.current || zipLock.current) return;
    itemsRef.current
      .filter((item) => !item.settings && item.result)
      .forEach((item) => {
        void service.deleteJob(item.result!.jobId);
      });
    commit(applyBatchSettings);
    setSettings(next);
  }
  function changeFileSettings(id: string, next?: CompressionSettings) {
    if (running.current || zipLock.current) return;
    const item = itemsRef.current.find((item) => item.id === id);
    if (item?.result) void service.deleteJob(item.result.jobId);
    commit((previous) => applyFileSettings(previous, id, next));
  }
  async function process(ids?: string[]) {
    if (!capabilities || running.current || checking.current || zipLock.current)
      return;
    const queue = itemsRef.current.filter(
      (item) =>
        (!ids || ids.includes(item.id)) &&
        item.status !== "completed" &&
        (!item.error?.retryAt || item.error.retryAt <= Date.now()),
    );
    if (!queue.length) return;
    const invalid = queue
      .map((item) => settingsError(item.settings ?? settings, capabilities))
      .find(Boolean);
    if (invalid) {
      setNotice(invalid);
      return;
    }
    running.current = true;
    setBusy(true);
    setNotice("");
    queue.forEach((item) =>
      controllers.current.set(item.id, new AbortController()),
    );
    let cursor = 0;
    async function worker() {
      while (cursor < queue.length) {
        const item = queue[cursor++],
          controller = controllers.current.get(item.id)!;
        if (controller.signal.aborted) {
          commit((previous) =>
            previous.map((current) =>
              current.id === item.id
                ? { ...current, status: "canceled", error: undefined }
                : current,
            ),
          );
          continue;
        }
        const attempt = item.attempt + 1;
        commit((previous) =>
          previous.map((current) =>
            current.id === item.id
              ? { ...resetItem(current), status: "uploading", attempt }
              : current,
          ),
        );
        try {
          const result = await service.process(
            item.file,
            item.settings ?? settings,
            {
              requestId: item.id,
              attempt,
              index: itemsRef.current.findIndex(
                (current) => current.id === item.id,
              ),
              signal: controller.signal,
              onUpdate: (update) => {
                if (!controller.signal.aborted)
                  commit((previous) =>
                    previous.map((current) =>
                      current.id === item.id
                        ? { ...current, ...update }
                        : current,
                    ),
                  );
              },
            },
          );
          if (!mounted.current || controller.signal.aborted) {
            await service.deleteJob(result.jobId);
            controller.signal.throwIfAborted();
            return;
          }
          setNow(Date.now());
          commit((previous) =>
            previous.map((current) =>
              current.id === item.id
                ? {
                    ...current,
                    status: "completed",
                    progress: 100,
                    result,
                    error: undefined,
                  }
                : current,
            ),
          );
        } catch (error) {
          if (controller.signal.aborted) {
            void service.deleteJob(item.id);
            commit((previous) =>
              previous.map((current) =>
                current.id === item.id
                  ? {
                      ...current,
                      status: "canceled",
                      progress: 0,
                      error: undefined,
                    }
                  : current,
              ),
            );
          } else {
            if (mounted.current) setNow(Date.now());
            const detail =
              error instanceof ImageServiceError
                ? error.detail
                : {
                    code: "processing_failed",
                    message:
                      error instanceof Error
                        ? error.message
                        : "Couldn’t process this image. Please retry.",
                  };
            commit((previous) =>
              previous.map((current) =>
                current.id === item.id
                  ? { ...current, status: "failed", progress: 0, error: detail }
                  : current,
              ),
            );
          }
        } finally {
          controllers.current.delete(item.id);
        }
      }
    }
    try {
      await Promise.all(
        Array.from({ length: Math.min(2, queue.length) }, worker),
      );
    } finally {
      controllers.current.clear();
      running.current = false;
      if (mounted.current) setBusy(false);
    }
  }
  function cancel(id?: string) {
    if (id) controllers.current.get(id)?.abort();
    else controllers.current.forEach((controller) => controller.abort());
  }
  function deleteResult(id: string) {
    if (running.current || zipLock.current) return;
    const item = itemsRef.current.find((item) => item.id === id);
    if (item?.result) void service.deleteJob(item.result.jobId);
    commit((previous) =>
      previous.map((item) =>
        item.id === id ? { ...resetItem(item), status: "deleted" } : item,
      ),
    );
  }
  function downloadItem(item: QueueItem, original = false) {
    if (original) {
      saveFile(item.preview, item.file.name);
      return;
    }
    if (
      item.status !== "completed" ||
      !item.result ||
      item.result.expiresAt <= Date.now()
    ) {
      setNotice(
        "This result has expired. Reprocess the image to get a new download.",
      );
      return;
    }
    saveFile(item.result.url, item.result.name);
  }
  async function downloadAll() {
    if (zipLock.current || running.current) return;
    const completed = itemsRef.current.filter(
      (item) =>
        item.status === "completed" &&
        item.result &&
        item.result.expiresAt > Date.now(),
    );
    if (!completed.length) return;
    zipLock.current = true;
    setZipping(true);
    setNotice("");
    try {
      const zip = new JSZip();
      for (const [index, item] of completed.entries()) {
        const original = preferOriginal && item.result!.bytes >= item.file.size;
        let blob: Blob = item.file;
        if (!original) {
          const response = await fetch(item.result!.url);
          if (!response.ok) throw new Error("Download unavailable");
          blob = await response.blob();
        }
        zip.file(
          `${index + 1}-${(original ? item.file.name : item.result!.name).replace(/[\\/\u0000-\u001f]/g, "_")}`,
          blob,
        );
      }
      const blob = await zip.generateAsync({ type: "blob" });
      if (!mounted.current) return;
      const url = URL.createObjectURL(blob);
      saveFile(url, "trimora-images.zip");
      setTimeout(() => URL.revokeObjectURL(url), 30_000);
    } catch {
      if (mounted.current)
        setNotice(
          "Couldn’t create the ZIP. Try downloading individual images.",
        );
    } finally {
      zipLock.current = false;
      if (mounted.current) setZipping(false);
    }
  }
  const completed = items.filter(
    (item) =>
      item.status === "completed" && item.result && item.result.expiresAt > now,
  );
  const pending = items.filter((item) => item.status !== "completed");
  const retryable = pending.filter(
    (item) => !item.error?.retryAt || item.error.retryAt <= now,
  );
  const valid =
    !!capabilities &&
    retryable.every(
      (item) => !settingsError(item.settings ?? settings, capabilities),
    );
  return {
    items,
    settings,
    capabilities,
    loading,
    loadError,
    reloadCapabilities,
    busy,
    validating,
    zipping,
    notice,
    setNotice,
    preferOriginal,
    setPreferOriginal,
    now,
    completed,
    pending,
    retryable,
    valid,
    addFiles,
    remove,
    clear,
    changeSettings,
    changeFileSettings,
    process,
    cancel,
    deleteResult,
    downloadItem,
    downloadAll,
  };
}
export type Workspace = ReturnType<typeof useCompressionWorkspace>;
