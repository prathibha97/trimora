"use client";
import { useState } from "react";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import CompressionWorkspace from "./compression-workspace";
import type { PreviewScenario } from "../types";
export const SCENARIOS: {
  value: PreviewScenario;
  label: string;
  description: string;
}[] = [
  {
    value: "normal",
    label: "Normal workflow",
    description:
      "Upload, queue, process, preview, and download. Add images or load the sample batch.",
  },
  {
    value: "slow",
    label: "Slow processing / cancellation",
    description:
      "Longer upload and processing stages. Cancel one image or cancel the batch; completed results remain.",
  },
  {
    value: "mixed-failure",
    label: "Partial batch failure",
    description:
      "Every second image fails once. Use at least two images, then retry only the failures.",
  },
  {
    value: "upload-failure",
    label: "Interrupted upload",
    description: "The first upload attempt fails. A retry succeeds.",
  },
  {
    value: "rate-limited",
    label: "Rate limit",
    description:
      "The first attempt returns a 10-second retry timer. Retry becomes available when it ends.",
  },
  {
    value: "unavailable",
    label: "Service unavailable",
    description:
      "The first attempt fails with a temporary service error. Retry succeeds.",
  },
  {
    value: "capabilities-failure",
    label: "Workspace loading failure",
    description:
      "Capabilities cannot load. Switch back to Normal workflow to recover.",
  },
  {
    value: "expired",
    label: "Download expiry",
    description:
      "Results expire after eight seconds. Downloads close and reprocessing becomes available.",
  },
  {
    value: "larger-output",
    label: "Output larger than original",
    description:
      "Creates a padded PNG to guarantee a real larger download. Test original-file fallback and ZIP choices.",
  },
];
export function PreviewLab() {
  const [scenario, setScenario] = useState<PreviewScenario>("normal");
  return (
    <>
      <section className="mb-10 rounded-xl border border-blue-500/25 bg-blue-500/5 p-5">
        <div className="grid gap-4 sm:grid-cols-[280px_1fr]">
          <div>
            <Label htmlFor="scenario" className="text-xs">
              Frontend preview scenario
            </Label>
            <Select
              value={scenario}
              onValueChange={(value) => setScenario(value as PreviewScenario)}
            >
              <SelectTrigger id="scenario" className="mt-2 w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SCENARIOS.map((item) => (
                  <SelectItem value={item.value} key={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="text-xs leading-6 text-muted-foreground">
            <p>
              {SCENARIOS.find((item) => item.value === scenario)?.description}
            </p>
            <p className="mt-1">
              Changing the scenario clears this demo batch. This lab makes no
              backend requests.
            </p>
          </div>
        </div>
      </section>
      <CompressionWorkspace key={scenario} scenario={scenario} previewLab />
    </>
  );
}
