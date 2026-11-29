import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  FileImage,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
export const metadata: Metadata = {
  title: "Help & image guide",
  description:
    "Choose formats, quality, dimensions, and metadata settings in Trimora.",
};
const sections = [
  {
    id: "preview",
    title: "Using the frontend preview",
    body: (
      <>
        <p>
          This version lets you review the complete Trimora workflow before the
          Go service is connected. Images are encoded locally; uploading,
          waiting in a queue, server progress, rate limits, and retention are
          simulated. Your files are not uploaded.
        </p>
        <p>
          Metadata retention is a preview control. Local encoding may remove
          metadata even when retention is selected. The backend will apply that
          policy after integration.
        </p>
      </>
    ),
  },
  {
    id: "workflow",
    title: "Your first batch",
    body: (
      <ol className="list-decimal space-y-2 pl-5">
        <li>
          Choose images, drop files into the workspace, or try the sample image.
        </li>
        <li>
          Set a format and quality. Use custom dimensions only if you want to
          resize.
        </li>
        <li>
          Open an image’s settings to override the batch defaults for that
          image.
        </li>
        <li>
          Optimize, then inspect the original and output in the comparison
          dialog.
        </li>
        <li>
          Download an output, keep an original, or export completed files as a
          ZIP.
        </li>
      </ol>
    ),
  },
  {
    id: "formats",
    title: "Choosing an output format",
    body: (
      <>
        <p>
          <strong>WebP</strong> is a good starting point for web images and
          supports transparency. Quality controls can reduce detail.
        </p>
        <p>
          <strong>JPEG</strong> offers wide compatibility. Transparent pixels
          are placed on your chosen solid background. Quality controls can
          reduce detail.
        </p>
        <p>
          <strong>PNG</strong> supports transparency and lossless encoding, so
          its quality slider is disabled. Resizing still changes the image, and
          a PNG output may be larger.
        </p>
        <p>
          Animated PNG and WebP files are rejected. SVG, HEIC, AVIF, GIF, and
          PDF are outside this release.
        </p>
      </>
    ),
  },
  {
    id: "sizing",
    title: "Dimensions and quality",
    body: (
      <>
        <p>
          Auto starts at 80% quality. Use Smaller or Best detail as starting
          points, or move the slider. Compression cannot guarantee a smaller
          result.
        </p>
        <p>
          Custom width and height are bounding dimensions when Keep aspect ratio
          is enabled. Leave either field on Auto to calculate it proportionally.
          Upscaling is off by default.
        </p>
        <p>
          Turning off Keep aspect ratio allows independent dimensions and can
          stretch the image. The output is never cropped.
        </p>
      </>
    ),
  },
  {
    id: "metadata",
    title: "Metadata and originals",
    body: (
      <>
        <p>
          Remove metadata is the default. The intended backend policy removes
          camera, location, and other embedded details after applying
          orientation, so portraits stay upright.
        </p>
        <p>
          Keep supported metadata requests retention from the future backend.
          Supported metadata depends on the input and output formats. This
          policy is simulated in the preview.
        </p>
        <p>
          Original downloads and ZIP fallback keep the untouched input,
          including its original format and metadata. Choose Output to download
          the processed file.
        </p>
      </>
    ),
  },
  {
    id: "limits",
    title: "Limits, errors, and expiry",
    body: (
      <>
        <p>
          The preview accepts up to 20 images per batch, 20 MB per file, and 40
          megapixels per image. Each custom output dimension is limited to 8192
          pixels; total output is limited to 40 megapixels. These limits come
          from the service capabilities.
        </p>
        <p>
          Each image has its own outcome. A failure won’t remove successful
          results. Retry failed or canceled images without reprocessing
          completed images. You can cancel one image or all unfinished work.
        </p>
        <p>
          Results expire after one hour in the normal preview. An expired or
          deleted result can be regenerated from the original while it remains
          in the workspace. Clearing the workspace removes those local
          references. Refreshing or leaving the workspace also clears the batch.
        </p>
      </>
    ),
  },
  {
    id: "downloads",
    title: "Downloads and privacy",
    body: (
      <>
        <p>
          Compare outputs before downloading. If an output isn’t smaller,
          download the original or enable original fallback in the ZIP. Every
          ZIP entry has a numbered prefix, so duplicate filenames don’t
          overwrite each other.
        </p>
        <p>
          The preview does not store your images in an account or send them to a
          server. Your theme preference is saved in this browser. Read the{" "}
          <Link
            href="/privacy"
            className="text-foreground underline underline-offset-4"
          >
            privacy information
          </Link>{" "}
          for the current behavior.
        </p>
      </>
    ),
  },
];
export default function HelpPage() {
  return (
    <main
      id="main-content"
      className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20"
    >
      <p className="eyebrow">A LITTLE CLARITY</p>
      <h1 className="mt-4 text-4xl font-medium tracking-tight sm:text-5xl">
        Make every setting count.
      </h1>
      <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground">
        A practical guide to lighter images, better choices, and a smooth
        workflow.
      </p>
      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {[
          { icon: FileImage, title: "Formats", text: "JPEG, PNG, and WebP" },
          {
            icon: SlidersHorizontal,
            title: "Control",
            text: "Batch defaults and per-image overrides",
          },
          {
            icon: ShieldCheck,
            title: "Privacy",
            text: "Local files in this preview",
          },
        ].map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-xl border p-5">
            <Icon className="mb-4 size-5 text-muted-foreground" />
            <h2 className="text-sm font-medium">{title}</h2>
            <p className="mt-2 text-xs leading-6 text-muted-foreground">
              {text}
            </p>
          </div>
        ))}
      </div>
      <div className="mt-14 grid items-start gap-12 lg:grid-cols-[240px_1fr]">
        <nav aria-label="Help topics" className="space-y-3 lg:sticky lg:top-28">
          {sections.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className="block text-xs leading-6 text-muted-foreground hover:text-foreground"
            >
              {section.title}
            </a>
          ))}
        </nav>
        <div className="max-w-3xl space-y-10">
          {sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-28 border-b pb-10"
            >
              <h2 className="text-xl font-medium tracking-tight">
                {section.title}
              </h2>
              <div className="mt-4 space-y-4 text-sm leading-7 text-muted-foreground">
                {section.body}
              </div>
            </section>
          ))}
          <Link href="/compress" className={buttonVariants({ size: "lg" })}>
            Open workspace
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </main>
  );
}
