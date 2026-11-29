import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
export const metadata: Metadata = {
  title: "Privacy",
  description: "How Trimora’s frontend preview handles images and preferences.",
};
const sections = [
  {
    title: "Your images stay on your device",
    text: "The current frontend preview reads and encodes images in your browser. It does not upload images to an application server. Upload progress, job queues, and retention are simulations, not transfers or server storage.",
  },
  {
    title: "Temporary workspace data",
    text: "Images and results are held in browser memory using temporary object URLs. Clearing an image or the workspace releases the associated references. Closing, refreshing, or leaving the workspace clears the batch. Downloads saved to your device remain under your control.",
  },
  {
    title: "Expiry and deletion",
    text: "Normal preview results expire after one hour, or sooner when you delete a result. Expiry removes access to that result; you can reprocess while its original remains in the workspace. The preview lab offers shorter expiry for testing. No server deletion occurs because the preview has no server-stored images.",
  },
  {
    title: "Metadata choices",
    text: "Local preview encoding strips metadata; the keep-metadata control demonstrates the intended backend setting and does not guarantee retention. Original downloads and original-file ZIP fallback keep the input unchanged, including any location or camera metadata.",
  },
  {
    title: "Preferences and tracking",
    text: "Trimora saves your light/dark theme preference in browser local storage. The application does not add analytics, advertising trackers, accounts, or billing. Browser extensions and the host serving the application may have separate behavior outside this frontend’s control.",
  },
  {
    title: "When backend integration begins",
    text: "The Go service will require a separate review of upload handling, retention, deletion, infrastructure logging, and metadata behavior. This page must be updated before server uploads are enabled. The current local-processing statement does not describe a future server deployment.",
  },
];
export default function PrivacyPage() {
  return (
    <main
      id="main-content"
      className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-24"
    >
      <ShieldCheck className="size-7 text-muted-foreground" />
      <p className="eyebrow mt-7">CURRENT FRONTEND PREVIEW</p>
      <h1 className="mt-4 text-4xl font-medium tracking-tight sm:text-5xl">
        Your files. Your space.
      </h1>
      <p className="mt-5 text-base leading-7 text-muted-foreground">
        Here’s what Trimora does with your images today.
      </p>
      <div className="mt-12 space-y-8">
        {sections.map((section) => (
          <section key={section.title} className="border-b pb-8">
            <h2 className="text-lg font-medium tracking-tight">
              {section.title}
            </h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              {section.text}
            </p>
          </section>
        ))}
      </div>
      <p className="mt-8 text-sm text-muted-foreground">
        More questions? Read the{" "}
        <Link
          href="/help"
          className="text-foreground underline underline-offset-4"
        >
          image guide
        </Link>
        .
      </p>
    </main>
  );
}
