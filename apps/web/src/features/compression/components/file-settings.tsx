"use client";
import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { SettingsForm } from "./settings-form";
import { settingsError } from "../lib/settings";
import type { Capabilities, CompressionSettings, QueueItem } from "../types";
export function FileSettings({
  item,
  batch,
  capabilities,
  onSave,
  onClose,
}: {
  item: QueueItem;
  batch: CompressionSettings;
  capabilities: Capabilities;
  onSave: (settings?: CompressionSettings) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(item.settings ?? batch);
  return (
    <Sheet
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Image settings</SheetTitle>
          <SheetDescription className="break-all">
            {item.file.name}
          </SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-6 pb-6">
          <p className="mb-5 text-xs leading-6 text-muted-foreground">
            Override the batch settings for this image. Saving clears only this
            image’s existing result.
          </p>
          <SettingsForm
            id={`file-${item.id}`}
            value={draft}
            onChange={setDraft}
            capabilities={capabilities}
          />
        </div>
        <SheetFooter className="border-t">
          <Button
            disabled={!!settingsError(draft, capabilities)}
            onClick={() => {
              onSave(draft);
              onClose();
            }}
          >
            Save image settings
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              onSave(undefined);
              onClose();
            }}
          >
            Use batch settings
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
