"use client";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { settingsError } from "../lib/settings";
import type { Capabilities, CompressionSettings, OutputFormat } from "../types";
export function SettingsForm({
  value,
  onChange,
  capabilities,
  id,
  disabled = false,
}: {
  value: CompressionSettings;
  onChange: (settings: CompressionSettings) => void;
  capabilities: Capabilities;
  id: string;
  disabled?: boolean;
}) {
  const error = settingsError(value, capabilities);
  const change = (patch: Partial<CompressionSettings>) =>
    onChange({ ...value, ...patch });
  const resize = (patch: Partial<CompressionSettings["resize"]>) =>
    change({ resize: { ...value.resize, ...patch } });
  return (
    <fieldset
      disabled={disabled}
      className="min-w-0 space-y-6 disabled:opacity-60"
    >
      <legend className="sr-only">Output settings</legend>
      <div>
        <Label htmlFor={`${id}-format`} className="text-xs">
          Output format
        </Label>
        <Select
          value={value.format}
          onValueChange={(format) => change({ format: format as OutputFormat })}
          disabled={disabled}
        >
          <SelectTrigger
            id={`${id}-format`}
            className="mt-2.5 h-10! w-full text-xs"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {capabilities.outputFormats.map((format) => (
              <SelectItem key={format} value={format}>
                {format === "image/jpeg"
                  ? "JPEG"
                  : format === "image/png"
                    ? "PNG"
                    : "WebP"}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="mt-2 text-xs leading-5 text-muted-foreground">
          {value.format === "image/png"
            ? "Lossless encoding. File size may increase."
            : value.format === "image/jpeg"
              ? "Wide compatibility. Transparent areas use the background below."
              : "A versatile choice for smaller web images. Transparency is preserved."}
        </p>
      </div>
      <div className="border-t pt-5">
        <div className="mb-3 flex items-center justify-between">
          <Label htmlFor={`${id}-quality`} className="text-xs">
            Quality
          </Label>
          <span className="rounded border bg-muted/40 px-1.5 py-0.5 font-mono text-[10px]">
            {value.format === "image/png" ? "LOSSLESS" : `${value.quality}%`}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-1 rounded-lg bg-muted/60 p-1">
          {[
            { label: "Smaller", quality: 60 },
            { label: "Auto", quality: 80 },
            { label: "Best detail", quality: 95 },
          ].map((preset) => (
            <button
              key={preset.quality}
              type="button"
              disabled={value.format === "image/png"}
              aria-pressed={value.quality === preset.quality}
              onClick={() => change({ quality: preset.quality })}
              className={cn(
                "min-h-10 rounded-md px-1 text-[11px] focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-40",
                value.quality === preset.quality
                  ? "bg-background font-medium shadow-xs"
                  : "text-muted-foreground",
              )}
            >
              {preset.label}
            </button>
          ))}
        </div>
        <Slider
          id={`${id}-quality`}
          value={[value.quality]}
          min={10}
          max={100}
          step={1}
          disabled={disabled || value.format === "image/png"}
          onValueChange={([quality]) => change({ quality })}
          className="mt-5"
          aria-label={`${id} output quality`}
        />
        <div className="mt-3 flex justify-between font-mono text-[9px] text-muted-foreground">
          <span>SMALLER FILE</span>
          <span>MORE DETAIL</span>
        </div>
        <p className="mt-2 text-xs leading-5 text-muted-foreground">
          Auto starts at 80%. Inspect the result to find your balance.
        </p>
      </div>
      <div className="border-t pt-5">
        <Label htmlFor={`${id}-resize`} className="text-xs">
          Image dimensions
        </Label>
        <Select
          value={value.resize.mode}
          onValueChange={(mode) =>
            resize({ mode: mode as "original" | "custom" })
          }
          disabled={disabled}
        >
          <SelectTrigger
            id={`${id}-resize`}
            className="mt-2.5 h-10! w-full text-xs"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="original">Keep original size</SelectItem>
            <SelectItem value="custom">Custom dimensions</SelectItem>
          </SelectContent>
        </Select>
        {value.resize.mode === "custom" ? (
          <div className="mt-4 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {(["width", "height"] as const).map((dimension) => (
                <div key={dimension}>
                  <Label
                    htmlFor={`${id}-${dimension}`}
                    className="text-xs capitalize"
                  >
                    {dimension} (px)
                  </Label>
                  <Input
                    id={`${id}-${dimension}`}
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={capabilities.maxOutputDimension}
                    step={1}
                    placeholder="Auto"
                    value={value.resize[dimension] ?? ""}
                    className="mt-2 h-10 text-xs"
                    onChange={(event) =>
                      resize({
                        [dimension]:
                          event.target.value === ""
                            ? null
                            : Number(event.target.value),
                      })
                    }
                  />
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor={`${id}-ratio`} className="text-xs">
                Keep aspect ratio
              </Label>
              <Switch
                id={`${id}-ratio`}
                checked={value.resize.keepAspectRatio}
                onCheckedChange={(keepAspectRatio) =>
                  resize({ keepAspectRatio })
                }
              />
            </div>
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor={`${id}-upscale`} className="text-xs">
                Allow upscaling
              </Label>
              <Switch
                id={`${id}-upscale`}
                checked={value.resize.allowUpscale}
                onCheckedChange={(allowUpscale) => resize({ allowUpscale })}
              />
            </div>
            <p className="text-xs leading-5 text-muted-foreground">
              {value.resize.keepAspectRatio
                ? "Fits within these bounds without cropping. One dimension can be Auto."
                : "Sets width and height independently. This can stretch the image."}
              {value.resize.allowUpscale
                ? " Enlarging may reduce sharpness."
                : " Smaller originals won’t be enlarged."}
            </p>
          </div>
        ) : (
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            Keep the original dimensions. No cropping or upscaling.
          </p>
        )}
      </div>
      {value.format === "image/jpeg" && (
        <div className="border-t pt-5">
          <Label htmlFor={`${id}-background`} className="text-xs">
            Transparency background
          </Label>
          <div className="mt-2 flex items-center gap-3">
            <input
              id={`${id}-background`}
              type="color"
              value={value.backgroundColor}
              onChange={(event) =>
                change({ backgroundColor: event.target.value })
              }
              className="h-10 w-12 cursor-pointer rounded border bg-background p-1"
            />
            <span className="font-mono text-xs text-muted-foreground">
              {value.backgroundColor.toUpperCase()}
            </span>
            <div className="ml-auto flex gap-1">
              {["#ffffff", "#171717", "#e5e7eb"].map((color) => (
                <button
                  key={color}
                  type="button"
                  aria-label={`${id} background ${color}`}
                  onClick={() => change({ backgroundColor: color })}
                  className="size-7 rounded-full border focus-visible:outline-2 focus-visible:outline-ring"
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
        </div>
      )}
      <div className="border-t pt-5">
        <Label htmlFor={`${id}-metadata`} className="text-xs">
          Metadata
        </Label>
        <Select
          value={value.metadata}
          onValueChange={(metadata) =>
            change({ metadata: metadata as "remove" | "preserve" })
          }
          disabled={disabled}
        >
          <SelectTrigger
            id={`${id}-metadata`}
            className="mt-2.5 h-10! w-full text-xs"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="remove">
              Remove metadata (recommended)
            </SelectItem>
            <SelectItem
              value="preserve"
              disabled={!capabilities.supportsMetadataRetention}
            >
              Keep supported metadata
            </SelectItem>
          </SelectContent>
        </Select>
        <p className="mt-2 text-xs leading-5 text-muted-foreground">
          {value.metadata === "remove"
            ? "Remove camera, location, and other embedded information. Orientation is applied before removal."
            : "May retain camera and location details. Retention is simulated in this frontend preview."}
        </p>
      </div>
      {error && (
        <p role="alert" className="text-xs leading-5 text-destructive">
          {error}
        </p>
      )}
    </fieldset>
  );
}
