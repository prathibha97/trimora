import type { CompressionSettings, QueueItem } from "../types";
export const isActive = (item: QueueItem) =>
  ["uploading", "queued", "processing"].includes(item.status);
export const resetItem = (item: QueueItem): QueueItem => ({
  ...item,
  status: "ready",
  progress: 0,
  attempt: 0,
  result: undefined,
  error: undefined,
});
export function applyBatchSettings(items: QueueItem[]): QueueItem[] {
  return items.map((item) => (item.settings ? item : resetItem(item)));
}
export function applyFileSettings(
  items: QueueItem[],
  id: string,
  settings?: CompressionSettings,
) {
  return items.map((item) =>
    item.id === id ? { ...resetItem(item), settings } : item,
  );
}
