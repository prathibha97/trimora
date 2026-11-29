import type { Metadata } from "next";
import { PreviewLab } from "@/features/compression/components/preview-lab";
export const metadata: Metadata = {
  title: "Frontend preview lab",
  robots: { index: false, follow: false },
};
export default function PreviewPage() {
  return (
    <main id="main-content" className="min-h-screen bg-muted/20">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <PreviewLab />
      </div>
    </main>
  );
}
