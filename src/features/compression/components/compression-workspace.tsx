"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Check,
  CheckCheck,
  ChevronRight,
  Download,
  FileImage,
  FlaskConical,
  LoaderCircle,
  RotateCcw,
  Settings2,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { SettingsForm } from "./settings-form";
import { UploadZone } from "./upload-zone";
import { FileRow } from "./file-row";
import { FileSettings } from "./file-settings";
import { ComparisonDialog } from "./comparison-dialog";
import { useNavigationGuard } from "../hooks/use-navigation-guard";
import { useCompressionWorkspace } from "../hooks/use-compression-workspace";
import { createMockImageService } from "../services/mock-image-service";
import { DEFAULT_SETTINGS, formatBytes, settingsError } from "../lib/settings";
import { sampleImage } from "../lib/sample-image";
import type { PreviewScenario } from "../types";

export default function CompressionWorkspace({
  scenario = "normal",
  previewLab = false,
}: {
  scenario?: PreviewScenario;
  previewLab?: boolean;
}) {
  const service = useMemo(() => createMockImageService(scenario), [scenario]);
  const w = useCompressionWorkspace(service);
  const [editing, setEditing] = useState<string | null>(null),
    [comparing, setComparing] = useState<string | null>(null),
    [confirmClear, setConfirmClear] = useState(false);
  const [filter, setFilter] = useState<"all" | "completed" | "unfinished">(
    "all",
  );
  const file = w.items.find((item) => item.id === editing),
    comparison = w.items.find(
      (item) => item.id === comparing && item.status === "completed",
    );
  const locked = w.validating || w.zipping;
  const navigation = useNavigationGuard(w.items.length > 0);
  const totalOriginal = w.completed.reduce(
      (sum, item) => sum + item.file.size,
      0,
    ),
    totalOutput = w.completed.reduce(
      (sum, item) => sum + item.result!.bytes,
      0,
    );
  const saved = totalOriginal - totalOutput;
  const selectedBytes = w.completed.reduce(
    (sum, item) =>
      sum +
      (w.preferOriginal
        ? Math.min(item.file.size, item.result!.bytes)
        : item.result!.bytes),
    0,
  );
  const settingsInvalid = w.capabilities
    ? settingsError(w.settings, w.capabilities)
    : null;
  const visible = w.items.filter(
    (item) =>
      filter === "all" ||
      (filter === "completed" && item.status === "completed") ||
      (filter === "unfinished" && item.status !== "completed"),
  );
  return (
    <>
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-4 flex items-center gap-2 font-mono text-[10px] tracking-wide text-muted-foreground">
            <span>TRIMORA</span>
            <ChevronRight className="size-3" />
            <span className="text-foreground">IMAGE WORKSPACE</span>
          </div>
          <h1 className="text-3xl font-medium tracking-[-0.045em] sm:text-4xl">
            Good images. Less baggage.
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Your formats. Your settings. A little lighter, every time.
          </p>
        </div>
        <span className="mt-1 flex items-center gap-2 rounded-full border bg-background px-3 py-1.5 text-[11px] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-emerald-500" />
          Free workspace
        </span>
      </div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-blue-500/20 bg-blue-500/5 px-4 py-3 text-xs leading-6">
        <p className="flex items-start gap-2">
          <FlaskConical className="mt-1 size-4 shrink-0 text-blue-600 dark:text-blue-400" />
          <span>
            <strong className="font-medium">Frontend preview.</strong> Files
            stay on your device. Upload, queue, and expiry behavior are
            simulated.
          </span>
        </p>
        <Link
          href="/help#preview"
          className="shrink-0 underline underline-offset-4"
        >
          What’s supported?
        </Link>
      </div>
      {w.loading ? (
        <div
          role="status"
          className="grid animate-pulse gap-5 lg:grid-cols-[1fr_340px]"
        >
          <div className="flex min-h-96 items-center justify-center rounded-xl border bg-card text-sm text-muted-foreground">
            <LoaderCircle className="mr-2 size-4 animate-spin" />
            Loading workspace limits…
          </div>
          <div className="min-h-96 rounded-xl border bg-card" />
        </div>
      ) : w.loadError ? (
        <section
          role="alert"
          className="rounded-xl border bg-card p-10 text-center"
        >
          <h2 className="text-lg font-medium">The workspace couldn’t load</h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-muted-foreground">
            {w.loadError}
          </p>
          <Button
            className="mt-5"
            variant="outline"
            onClick={w.reloadCapabilities}
          >
            <RotateCcw className="size-4" />
            Try again
          </Button>
        </section>
      ) : (
        w.capabilities && (
          <>
            <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
              <section
                aria-label="Image uploads and results"
                className="min-w-0 overflow-hidden rounded-xl border bg-card"
              >
                <div className="flex min-h-16 flex-wrap items-center justify-between gap-3 border-b px-5 py-3 sm:px-6">
                  <div className="flex items-center gap-2.5">
                    <FileImage className="size-4 text-muted-foreground" />
                    <h2 className="text-sm font-medium">Your images</h2>
                    <span className="rounded border bg-muted/40 px-1.5 py-0.5 font-mono text-[10px]">
                      {w.items.length.toString().padStart(2, "0")}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {previewLab && !w.items.length && (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={w.validating}
                        className="text-xs"
                        onClick={async () => {
                          try {
                            const file = await sampleImage();
                            await w.addFiles([
                              file,
                              new File([file], "alpine-detail.png", {
                                type: file.type,
                              }),
                            ]);
                          } catch {
                            w.setNotice(
                              "Couldn’t load samples. Add your own images.",
                            );
                          }
                        }}
                      >
                        Load sample batch
                      </Button>
                    )}
                    {w.items.length > 0 ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-xs text-muted-foreground"
                        disabled={w.busy || locked}
                        onClick={() => setConfirmClear(true)}
                      >
                        <Trash2 className="size-3.5" />
                        Clear all
                      </Button>
                    ) : (
                      <span className="font-mono text-[10px] text-muted-foreground">
                        UP TO {w.capabilities.maxFiles} FILES
                      </span>
                    )}
                  </div>
                </div>
                <UploadZone
                  count={w.items.length}
                  capabilities={w.capabilities}
                  disabled={w.busy || w.zipping}
                  validating={w.validating}
                  onFiles={w.addFiles}
                  onError={w.setNotice}
                />
                {w.notice && (
                  <div
                    role="alert"
                    className="mx-4 mb-4 flex items-start gap-2 rounded-lg border border-destructive/25 bg-destructive/5 p-3 text-xs leading-6 text-destructive sm:mx-6"
                  >
                    <p className="min-w-0 flex-1 break-words">{w.notice}</p>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      aria-label="Dismiss message"
                      onClick={() => w.setNotice("")}
                    >
                      <X className="size-3.5" />
                    </Button>
                  </div>
                )}
                {w.items.length > 0 && (
                  <div className="px-4 pb-2 sm:px-6">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
                      <div
                        role="group"
                        aria-label="Filter images"
                        className="flex gap-1"
                      >
                        {(["all", "completed", "unfinished"] as const).map(
                          (value) => (
                            <Button
                              key={value}
                              size="sm"
                              variant={filter === value ? "secondary" : "ghost"}
                              aria-pressed={filter === value}
                              className="h-8 px-2 text-[11px] capitalize"
                              onClick={() => setFilter(value)}
                            >
                              {value}
                            </Button>
                          ),
                        )}
                      </div>
                      <span
                        aria-live="polite"
                        className="text-[10px] text-muted-foreground"
                      >
                        {w.completed.length} of {w.items.length} completed
                      </span>
                    </div>
                    <ul aria-label="Image queue" className="divide-y">
                      {visible.map((item) => (
                        <FileRow
                          key={item.id}
                          item={item}
                          now={w.now}
                          busy={w.busy}
                          locked={locked}
                          onPreview={() => setComparing(item.id)}
                          onSettings={() => setEditing(item.id)}
                          onRemove={() => w.remove(item.id)}
                          onCancel={() => w.cancel(item.id)}
                          onRetry={() => {
                            void w.process([item.id]);
                          }}
                          onDownload={(original) =>
                            w.downloadItem(item, original)
                          }
                          onDeleteResult={() => w.deleteResult(item.id)}
                        />
                      ))}
                    </ul>
                    {!visible.length && (
                      <p className="py-10 text-center text-sm text-muted-foreground">
                        No images in this view yet.
                      </p>
                    )}
                  </div>
                )}
                {w.completed.length > 0 && (
                  <div className="mx-4 mb-5 space-y-4 rounded-lg border bg-muted/25 p-4 sm:mx-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <CheckCheck className="size-5 text-emerald-600 dark:text-emerald-400" />
                        <div>
                          <p className="text-xs font-medium">
                            {w.completed.length}{" "}
                            {w.completed.length === 1 ? "image" : "images"}{" "}
                            ready
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {saved > 0
                              ? `${formatBytes(saved)} lighter · ${Math.round((saved / totalOriginal) * 100)}% saved overall`
                              : "No overall size saving. You can keep the originals."}
                          </p>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={w.busy || locked}
                        onClick={w.downloadAll}
                      >
                        {w.zipping ? (
                          <LoaderCircle className="size-4 animate-spin" />
                        ) : (
                          <Download className="size-4" />
                        )}
                        Download ZIP
                      </Button>
                    </div>
                    <div className="flex items-center justify-between gap-3 border-t pt-3">
                      <Label
                        htmlFor="prefer-original"
                        className="text-xs leading-5"
                      >
                        Use originals in ZIP when output isn’t smaller
                      </Label>
                      <Switch
                        id="prefer-original"
                        checked={w.preferOriginal}
                        disabled={w.zipping}
                        onCheckedChange={w.setPreferOriginal}
                      />
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      ZIP content: {formatBytes(selectedBytes)} before ZIP
                      overhead. Original fallback keeps the original format and
                      metadata. Individual Output downloads use the processed
                      file.
                    </p>
                  </div>
                )}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t bg-muted/15 px-5 py-4 text-[10px] text-muted-foreground sm:px-6">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="size-3.5" />
                    Preview files never leave this device
                  </span>
                  <span>Download before leaving this page</span>
                </div>
              </section>
              <aside aria-label="Optimization settings" className="space-y-4">
                <section className="overflow-hidden rounded-xl border bg-card">
                  <div className="flex h-16 items-center justify-between border-b px-5">
                    <h2 className="flex items-center gap-2 text-sm font-medium">
                      <Settings2 className="size-4 text-muted-foreground" />
                      Batch settings
                    </h2>
                    <span className="text-[10px] text-muted-foreground">
                      Default for new images
                    </span>
                  </div>
                  <div className="p-5">
                    <SettingsForm
                      id="batch"
                      value={w.settings}
                      onChange={w.changeSettings}
                      capabilities={w.capabilities}
                      disabled={w.busy || locked}
                    />
                  </div>
                  <div className="space-y-3 border-t p-5">
                    {w.busy ? (
                      <Button
                        className="h-11 w-full"
                        variant="outline"
                        onClick={() => w.cancel()}
                      >
                        <X className="size-4" />
                        Cancel unfinished images
                      </Button>
                    ) : (
                      <Button
                        className="h-11 w-full"
                        disabled={!w.retryable.length || !w.valid || locked}
                        onClick={() => {
                          void w.process();
                        }}
                      >
                        <Sparkles className="size-4" />
                        {w.items.some((item) => item.status === "failed")
                          ? "Retry unfinished images"
                          : "Optimize images"}
                        {w.retryable.length > 0 && (
                          <span className="ml-auto rounded bg-background/15 px-1.5 py-0.5 font-mono text-[10px]">
                            {w.retryable.length}
                          </span>
                        )}
                      </Button>
                    )}
                    <p
                      className="text-center text-[11px] leading-5 text-muted-foreground"
                      role="status"
                    >
                      {w.busy
                        ? `${w.completed.length} of ${w.items.length} completed`
                        : !w.items.length
                          ? "Add images to get started"
                          : !w.pending.length
                            ? "Your downloads are ready."
                            : !w.retryable.length
                              ? "A temporary limit applies. Retry when the timer ends."
                              : "Custom image settings take priority over batch settings."}
                    </p>
                    {settingsInvalid &&
                      w.items.every((item) => item.settings) && (
                        <p className="text-xs text-muted-foreground">
                          Batch settings don’t affect your custom image
                          settings.
                        </p>
                      )}
                  </div>
                </section>
                <div className="rounded-xl border bg-card p-5">
                  <p className="text-xs font-medium">Make it your own</p>
                  <p className="mt-2 text-xs leading-6 text-muted-foreground">
                    Use the settings icon beside any image to override its
                    format, quality, dimensions, background, or metadata policy.
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={w.busy || locked}
                    className="mt-3 w-full text-xs text-muted-foreground"
                    onClick={() => w.changeSettings(DEFAULT_SETTINGS)}
                  >
                    <RotateCcw className="size-3.5" />
                    Reset batch settings
                  </Button>
                </div>
                <Link
                  href="/help"
                  className="block text-center text-xs text-muted-foreground underline underline-offset-4"
                >
                  Need help choosing settings?
                </Link>
              </aside>
            </div>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[10px] text-muted-foreground">
              {[
                "Free preview",
                "No account needed",
                `${w.capabilities.retentionSeconds < 60 ? w.capabilities.retentionSeconds + "s" : Math.round(w.capabilities.retentionSeconds / 60) + " min"} result lifetime`,
              ].map((text) => (
                <span key={text} className="flex items-center gap-1.5">
                  <Check className="size-3" />
                  {text}
                </span>
              ))}
            </div>
            {file && (
              <FileSettings
                key={file.id}
                item={file}
                batch={w.settings}
                capabilities={w.capabilities}
                onSave={(settings) => w.changeFileSettings(file.id, settings)}
                onClose={() => setEditing(null)}
              />
            )}
            {comparison && (
              <ComparisonDialog
                key={comparison.id}
                item={comparison}
                onClose={() => setComparing(null)}
                onDownload={(original) => w.downloadItem(comparison, original)}
              />
            )}
          </>
        )
      )}

      <Dialog
        open={!!navigation.pendingHref}
        onOpenChange={(open) => {
          if (!open) navigation.stay();
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Leave this workspace?</DialogTitle>
            <DialogDescription>
              Your current batch and preview results will be cleared. Download
              anything you want to keep before leaving.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={navigation.stay}>
              Stay here
            </Button>
            <Button onClick={navigation.leave}>Leave workspace</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={confirmClear} onOpenChange={setConfirmClear}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Clear this workspace?</DialogTitle>
            <DialogDescription>
              This removes the selected files and their preview results from
              this page. Download anything you want to keep first. Your original
              files on your device are unaffected.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmClear(false)}>
              Keep working
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                w.clear();
                setConfirmClear(false);
                setFilter("all");
              }}
            >
              Clear workspace
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
