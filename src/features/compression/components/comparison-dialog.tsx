"use client";
import { useState } from "react";
import Image from "next/image";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { formatBytes } from "../lib/settings";
import type { QueueItem } from "../types";
export function ComparisonDialog({
  item,
  onClose,
  onDownload,
}: {
  item: QueueItem;
  onClose: () => void;
  onDownload: (original?: boolean) => void;
}) {
  const [mode, setMode] = useState<"original" | "output" | "split">("split"),
    [split, setSplit] = useState(50);
  const result = item.result;
  if (!result) return null;
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[90svh] w-[calc(100%-2rem)] max-w-4xl! overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="break-all pr-6 text-base">
            {item.file.name}
          </DialogTitle>
          <DialogDescription>
            Inspect detail, dimensions, and size before downloading.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-wrap gap-2">
          {(["original", "output", "split"] as const).map((value) => (
            <Button
              key={value}
              variant={mode === value ? "default" : "outline"}
              size="sm"
              className="text-xs capitalize"
              aria-pressed={mode === value}
              onClick={() => setMode(value)}
            >
              {value === "original"
                ? `Original · ${formatBytes(item.file.size)}`
                : value === "output"
                  ? `Output · ${formatBytes(result.bytes)}`
                  : "Split view"}
            </Button>
          ))}
        </div>
        <div className="checkerboard relative h-[42svh] min-h-48 overflow-hidden rounded-lg border">
          <Image
            unoptimized
            src={mode === "original" ? item.preview : result.url}
            alt={mode === "original" ? "Original image" : "Optimized image"}
            fill
            sizes="(max-width:768px) 90vw, 800px"
            className="object-contain"
          />
          {mode === "split" && (
            <>
              <div
                className="absolute inset-0"
                style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
              >
                <Image
                  unoptimized
                  src={item.preview}
                  alt="Original image on the left"
                  fill
                  sizes="(max-width:768px) 90vw, 800px"
                  className="object-contain"
                />
              </div>
              <div
                className="pointer-events-none absolute inset-y-0 w-px bg-white shadow"
                style={{ left: `${split}%` }}
              />
              <span className="absolute bottom-2 left-2 rounded bg-black/60 px-2 py-1 text-[10px] text-white">
                Original
              </span>
              <span className="absolute right-2 bottom-2 rounded bg-black/60 px-2 py-1 text-[10px] text-white">
                Output
              </span>
            </>
          )}
        </div>
        {mode === "split" && (
          <label className="flex items-center gap-3 text-xs text-muted-foreground">
            Comparison position
            <input
              type="range"
              min={0}
              max={100}
              value={split}
              onChange={(event) => setSplit(Number(event.target.value))}
              className="min-w-0 flex-1 accent-foreground"
            />
          </label>
        )}
        <p className="text-xs leading-6 text-muted-foreground">
          Original {item.info.width} × {item.info.height} · Output{" "}
          {result.width} × {result.height}.{" "}
          {result.bytes >= item.file.size
            ? "This output is not smaller. You can keep the original instead."
            : "Compare both images before choosing your preferred version."}
        </p>
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" size="sm" onClick={() => onDownload(true)}>
            Download original
          </Button>
          <Button size="sm" onClick={() => onDownload(false)}>
            <Download className="size-3.5" />
            Download output
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
