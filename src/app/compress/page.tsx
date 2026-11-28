import type { Metadata } from "next";
import CompressionWorkspace from "@/features/compression/components/compression-workspace";
export const metadata: Metadata = { title: "Workspace" };
export default function CompressPage() {
  return (
    <main id="main-content" className="min-h-[calc(100svh-161px)] bg-muted/20">
      <div className="mx-auto max-w-7xl px-5 py-9 sm:px-8 sm:py-12">
        <CompressionWorkspace />
      </div>
    </main>
  );
}
