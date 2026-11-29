"use client";
import { useRef, useState } from "react";
import { FileImage, ImagePlus, LoaderCircle, Plus, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatBytes } from "../lib/settings";
import { sampleImage } from "../lib/sample-image";
import type { Capabilities } from "../types";
export function UploadZone({
  count,
  capabilities,
  disabled,
  validating,
  onFiles,
  onError,
}: {
  count: number;
  capabilities: Capabilities;
  disabled: boolean;
  validating: boolean;
  onFiles: (files: File[]) => Promise<void>;
  onError: (message: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null),
    [dragging, setDragging] = useState(false),
    [sampleBusy, setSampleBusy] = useState(false);
  const unavailable =
    disabled || validating || sampleBusy || count >= capabilities.maxFiles;
  return (
    <div className="p-4 sm:p-6">
      <input
        ref={input}
        type="file"
        accept={capabilities.inputFormats.join(",")}
        multiple
        hidden
        disabled={unavailable}
        onChange={(event) => {
          void onFiles(Array.from(event.target.files ?? []));
          event.target.value = "";
        }}
      />
      <div
        onDragEnter={(event) => {
          event.preventDefault();
          if (!unavailable) setDragging(true);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node))
            setDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          if (!unavailable) void onFiles(Array.from(event.dataTransfer.files));
        }}
        className={cn(
          "drop-surface flex flex-col items-center justify-center rounded-lg border border-dashed px-5 text-center transition-colors",
          count ? "min-h-32 py-6" : "min-h-[340px] py-10",
          dragging ? "border-blue-500 bg-blue-500/5" : "bg-muted/15",
          disabled && "opacity-60",
        )}
      >
        {!count && (
          <div
            aria-hidden="true"
            className="relative mb-7 flex h-20 w-28 items-center justify-center"
          >
            <span className="absolute left-1 top-3 flex h-16 w-12 rotate-[-18deg] items-center justify-center rounded-lg border bg-background text-muted-foreground shadow-sm">
              <FileImage className="size-6" />
            </span>
            <span className="absolute right-1 top-3 flex h-16 w-12 rotate-[18deg] items-center justify-center rounded-lg border bg-background text-muted-foreground shadow-sm">
              <FileImage className="size-6" />
            </span>
            <span className="relative flex h-[72px] w-14 items-center justify-center rounded-lg border border-blue-500/25 bg-background text-blue-500 shadow-md">
              <ImagePlus className="size-7" />
            </span>
          </div>
        )}
        <h3
          className={cn(
            "font-medium tracking-tight",
            count ? "text-sm" : "text-lg",
          )}
        >
          {validating
            ? "Checking your images…"
            : dragging
              ? "Drop them here"
              : count
                ? "There’s room for more"
                : "Drop your images here"}
        </h3>
        <p className="mt-2 text-xs leading-5 text-muted-foreground">
          {count
            ? `${count} of ${capabilities.maxFiles} files in this batch`
            : "or choose a few from your device"}
        </p>
        <Button
          size="sm"
          variant={count ? "outline" : "default"}
          disabled={unavailable}
          onClick={() => input.current?.click()}
          className="mt-5 h-10 px-4 text-xs"
        >
          {validating ? (
            <LoaderCircle className="size-4 animate-spin" />
          ) : count ? (
            <Plus className="size-4" />
          ) : (
            <Upload className="size-4" />
          )}
          {count ? "Add images" : "Choose images"}
        </Button>
        {!count && (
          <>
            <p className="mt-5 font-mono text-[10px] text-muted-foreground">
              JPEG, PNG, WEBP · MAX {formatBytes(capabilities.maxFileBytes)}{" "}
              EACH
            </p>
            <Button
              variant="link"
              size="sm"
              className="mt-2 text-xs text-muted-foreground"
              disabled={unavailable}
              onClick={async () => {
                setSampleBusy(true);
                try {
                  await onFiles([await sampleImage()]);
                } catch {
                  onError(
                    "Couldn’t create the sample image. Choose a file from your device instead.",
                  );
                } finally {
                  setSampleBusy(false);
                }
              }}
            >
              {sampleBusy ? "Creating sample…" : "Try a sample image"}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
