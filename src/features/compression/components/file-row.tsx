"use client";
import Image from "next/image";
import {
  Download,
  Eye,
  LoaderCircle,
  RotateCcw,
  Settings2,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { expiryLabel, formatBytes } from "../lib/settings";
import { isActive } from "../lib/queue";
import type { QueueItem } from "../types";
const labels = {
  ready: "Ready",
  uploading: "Uploading",
  queued: "Queued",
  processing: "Optimizing",
  completed: "Completed",
  failed: "Failed",
  canceled: "Canceled",
  expired: "Expired",
  deleted: "Deleted",
};
export function FileRow({
  item,
  now,
  locked,
  busy,
  onPreview,
  onSettings,
  onRemove,
  onCancel,
  onRetry,
  onDownload,
  onDeleteResult,
}: {
  item: QueueItem;
  now: number;
  locked: boolean;
  busy: boolean;
  onPreview: () => void;
  onSettings: () => void;
  onRemove: () => void;
  onCancel: () => void;
  onRetry: () => void;
  onDownload: (original?: boolean) => void;
  onDeleteResult: () => void;
}) {
  const result = item.result,
    active = isActive(item),
    retryWait = item.error?.retryAt
      ? Math.max(0, Math.ceil((item.error.retryAt - now) / 1000))
      : 0;
  return (
    <li className="py-4">
      <div className="flex items-start gap-3">
        <div className="relative size-12 shrink-0 overflow-hidden rounded-md border bg-muted">
          <Image
            unoptimized
            src={item.preview}
            alt=""
            fill
            sizes="48px"
            className="object-cover"
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-start justify-between gap-2">
            <div className="min-w-0">
              <p
                className="truncate text-xs font-medium"
                title={item.file.name}
              >
                {item.file.name}
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                {formatBytes(item.file.size)} · {item.info.width} ×{" "}
                {item.info.height}
              </p>
            </div>
            <span
              className={cn(
                "shrink-0 rounded-md px-2 py-1 text-[10px]",
                item.status === "failed"
                  ? "bg-destructive/10 text-destructive"
                  : item.status === "completed"
                    ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                    : "bg-muted text-muted-foreground",
              )}
            >
              {labels[item.status]}
            </span>
          </div>
          {item.settings && (
            <span className="mt-1.5 inline-block text-[10px] text-blue-600 dark:text-blue-400">
              Custom settings
            </span>
          )}
          {active && (
            <div className="mt-3">
              <Progress
                value={item.progress ?? undefined}
                aria-label={`${item.file.name} ${labels[item.status]} progress`}
                className="h-1.5"
              />
              <p className="mt-1 text-[10px] text-muted-foreground">
                {item.status === "queued"
                  ? "Waiting for a processing slot…"
                  : item.progress === null
                    ? `${labels[item.status]}…`
                    : `${labels[item.status]} ${item.progress}%`}
              </p>
            </div>
          )}
          {item.error && (
            <p role="alert" className="mt-2 text-xs leading-5 text-destructive">
              {item.error.message}
              {retryWait > 0 && ` Retry in ${retryWait}s.`}
            </p>
          )}
          {(item.status === "expired" || item.status === "deleted") && (
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              This result is no longer available. Reprocess to create a new
              download.
            </p>
          )}
          {item.status === "canceled" && (
            <p className="mt-2 text-xs text-muted-foreground">
              Canceled. Your original is still available.
            </p>
          )}
          {result && item.status === "completed" && (
            <div className="mt-2 space-y-1">
              <p className="text-xs">
                <span className="font-medium">{formatBytes(result.bytes)}</span>
                <span
                  className={cn(
                    "ml-2 rounded px-1.5 py-0.5 text-[10px]",
                    result.bytes < item.file.size
                      ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                      : "bg-amber-500/10 text-amber-700 dark:text-amber-400",
                  )}
                >
                  {result.bytes < item.file.size
                    ? `${Math.round((1 - result.bytes / item.file.size) * 100)}% smaller`
                    : "No size saving"}
                </span>
              </p>
              <p className="text-[10px] text-muted-foreground">
                {result.width} × {result.height} ·{" "}
                {result.format.split("/")[1].toUpperCase()} ·{" "}
                {expiryLabel(result.expiresAt, now)}
              </p>
            </div>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-1">
            {result && item.status === "completed" ? (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 text-[11px]"
                  onClick={() => onDownload(false)}
                >
                  <Download className="size-3.5" />
                  Output
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 text-[11px]"
                  onClick={onPreview}
                >
                  <Eye className="size-3.5" />
                  Compare
                </Button>
              </>
            ) : null}
            <Button
              variant="ghost"
              size="sm"
              className="h-8 text-[11px] text-muted-foreground"
              onClick={() => onDownload(true)}
            >
              Original
            </Button>
            {["failed", "canceled", "expired", "deleted"].includes(
              item.status,
            ) && (
              <Button
                variant="outline"
                size="sm"
                disabled={busy || locked || retryWait > 0}
                className="h-8 text-[11px]"
                onClick={onRetry}
              >
                <RotateCcw className="size-3" />
                {["expired", "deleted"].includes(item.status)
                  ? "Reprocess"
                  : "Retry"}
              </Button>
            )}
            {active || (busy && item.status === "ready") ? (
              <Button
                variant="ghost"
                size="sm"
                className="h-8 text-[11px]"
                onClick={onCancel}
              >
                <X className="size-3" />
                Cancel
              </Button>
            ) : null}
          </div>
        </div>
        <div className="flex shrink-0 flex-col gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Settings for ${item.file.name}`}
            disabled={busy || locked}
            onClick={onSettings}
          >
            <Settings2 className="size-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Remove ${item.file.name}`}
            disabled={busy || locked}
            onClick={onRemove}
          >
            <X className="size-3.5 text-muted-foreground" />
          </Button>
          {result && (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Delete result for ${item.file.name}`}
              disabled={busy || locked}
              onClick={onDeleteResult}
            >
              <Trash2 className="size-3 text-muted-foreground" />
            </Button>
          )}
          {active && (
            <LoaderCircle
              aria-hidden="true"
              className="mx-auto size-3 animate-spin text-blue-500"
            />
          )}
        </div>
      </div>
    </li>
  );
}
