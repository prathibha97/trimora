import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCheck,
  FileImage,
  Fingerprint,
  Layers3,
  MoveDown,
  ScanLine,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Upload,
  Zap,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

function ImageArtwork() {
  return (
    <div
      className="hero-art relative mx-auto w-full max-w-[540px]"
      aria-label="Illustration of an image being optimized"
    >
      <div className="absolute inset-0 rounded-full bg-blue-500/8 blur-3xl" />
      <div className="relative rotate-[-5deg] rounded-2xl border bg-card p-3 shadow-xl shadow-black/5 sm:mr-10">
        <div className="mb-3 flex items-center justify-between px-1 text-[10px] text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <FileImage className="size-3" />
            alpine-escape.jpg
          </span>
          <span className="font-mono">ORIGINAL</span>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-[#dceaf1]">
          <svg
            viewBox="0 0 600 450"
            className="size-full"
            role="img"
            aria-label="Illustrated alpine mountains reflected in a lake"
          >
            <defs>
              <linearGradient id="sky" x2="0" y2="1">
                <stop stopColor="#c9dfeb" />
                <stop offset="1" stopColor="#f3e9d6" />
              </linearGradient>
              <linearGradient id="water" x2="0" y2="1">
                <stop stopColor="#7ba6ab" />
                <stop offset="1" stopColor="#b8d0c5" />
              </linearGradient>
              <linearGradient id="mountain" x2="1" y2="1">
                <stop stopColor="#667d80" />
                <stop offset="1" stopColor="#354e53" />
              </linearGradient>
            </defs>
            <path fill="url(#sky)" d="M0 0h600v450H0z" />
            <circle cx="450" cy="90" r="38" fill="#fff6df" />
            <path
              fill="#aabcc1"
              d="m0 270 125-155 90 100 130-163 170 210 85-90v278H0z"
            />
            <path
              fill="url(#mountain)"
              d="m0 300 175-190 130 190 115-130 180 160v120H0z"
            />
            <path
              fill="#e8ece4"
              d="m175 110-58 63 37-13 21 15 18-11 29 15zM345 52l-45 57 32-15 18 15 14-10 34 20z"
            />
            <path fill="url(#water)" d="M0 303q180-30 300 8t300-3v142H0z" />
            <path
              opacity=".18"
              fill="#344e50"
              d="m120 303 55 100 70-100zm245 10 55 87 65-85z"
            />
            <path
              fill="#294c43"
              d="m0 280 65-38 64 62 55 30L0 370zM600 264l-58 30-45 44 103 32z"
            />
            <path
              fill="none"
              stroke="#e3eade"
              strokeWidth="2"
              opacity=".6"
              d="M200 355h110m30 30h130m-280 23h90m150-62h55"
            />
          </svg>
          <div className="absolute inset-y-0 left-1/2 w-px bg-white/80">
            <span className="absolute top-1/2 left-1/2 flex size-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#171717] shadow-md">
              <ScanLine className="size-4" />
            </span>
          </div>
          <span className="absolute bottom-3 left-3 rounded bg-black/30 px-2 py-1 font-mono text-[9px] text-white backdrop-blur">
            BEFORE
          </span>
          <span className="absolute right-3 bottom-3 rounded bg-black/30 px-2 py-1 font-mono text-[9px] text-white backdrop-blur">
            AFTER
          </span>
        </div>
      </div>
      <div className="relative -mt-7 ml-auto w-[78%] rotate-[3deg] rounded-xl border bg-card px-4 py-4 shadow-xl shadow-black/5 sm:-mr-2">
        <div className="flex items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <CheckCheck className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium">
              Same scene. Smaller footprint.
            </p>
            <p className="mt-1 text-[10px] text-muted-foreground">
              Illustrative preview · results vary by image
            </p>
          </div>
          <Sparkles className="size-4 shrink-0 text-blue-500" />
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main id="main-content">
      <section className="relative overflow-hidden border-b">
        <div className="hero-grid absolute inset-0 -z-10 opacity-50" />
        <div className="mx-auto grid max-w-7xl items-center gap-16 px-5 pt-16 pb-20 sm:px-8 sm:pt-24 sm:pb-24 lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:py-28">
          <div className="animate-enter">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border bg-background px-3 py-1.5 text-[11px] text-muted-foreground">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              Your images, with a lighter footprint
              <ArrowUpRight className="ml-1 size-3" />
            </div>
            <h1 className="max-w-2xl text-[clamp(3.1rem,6.3vw,5.5rem)] leading-[1.04] font-medium tracking-[-0.065em]">
              Big on detail.
              <br />
              <span className="text-muted-foreground">Small on size.</span>
            </h1>
            <p className="mt-7 max-w-[410px] text-base leading-7 text-muted-foreground">
              Beautiful images shouldn’t slow you down. Compress, resize, and
              convert in one simple workspace.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/compress"
                className={buttonVariants({
                  size: "lg",
                  className: "h-12 rounded-lg px-6",
                })}
              >
                Start compressing
                <ArrowRight className="ml-2 size-4" />
              </Link>
              <a
                href="#how-it-works"
                className={buttonVariants({
                  variant: "ghost",
                  size: "lg",
                  className: "h-12 text-muted-foreground",
                })}
              >
                See how it works
                <MoveDown className="size-3.5" />
              </a>
            </div>
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[11px] text-muted-foreground">
              {["100% free", "No sign-up", "Private frontend preview"].map(
                (text) => (
                  <span key={text} className="flex items-center gap-1.5">
                    <Check className="size-3 text-emerald-600 dark:text-emerald-400" />
                    {text}
                  </span>
                ),
              )}
            </div>
          </div>
          <div className="animate-enter [animation-delay:120ms]">
            <ImageArtwork />
          </div>
        </div>
      </section>
      <section aria-label="Supported formats" className="border-b bg-muted/30">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-5 py-6 sm:px-8">
          <p className="text-xs text-muted-foreground">
            Built for the formats you work with.
          </p>
          <div className="flex gap-7 sm:gap-12">
            {["JPEG", "PNG", "WebP"].map((format) => (
              <span
                key={format}
                className="flex items-center gap-2 font-mono text-xs font-medium"
              >
                <FileImage className="size-4 text-muted-foreground" />
                {format}
              </span>
            ))}
          </div>
        </div>
      </section>
      <section
        id="how-it-works"
        className="mx-auto max-w-7xl scroll-mt-24 px-5 py-20 sm:px-8 sm:py-24"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">LESS FRICTION. MORE FLOW.</p>
            <h2 className="mt-4 text-3xl font-medium tracking-tight sm:text-4xl">
              From heavy to ready.
            </h2>
          </div>
          <p className="max-w-xs text-sm leading-6 text-muted-foreground">
            No installs. No complicated workflows.
            <br />
            Just the tools your images need.
          </p>
        </div>
        <div className="mt-10 grid overflow-hidden rounded-xl border md:grid-cols-3">
          {[
            {
              n: "01",
              icon: Upload,
              title: "Drop it in",
              text: "Add a single image or a whole batch. JPEG, PNG, and WebP are welcome.",
            },
            {
              n: "02",
              icon: SlidersHorizontal,
              title: "Make it yours",
              text: "Find your balance of quality and size. Choose an output format and resize if you need to.",
            },
            {
              n: "03",
              icon: Layers3,
              title: "Take it with you",
              text: "See the difference, then download your images individually or together in a ZIP.",
            },
          ].map(({ n, icon: Icon, title, text }) => (
            <div
              key={n}
              className="border-b p-7 last:border-0 md:border-r md:border-b-0 sm:p-8"
            >
              <div className="mb-10 flex items-center justify-between">
                <span className="font-mono text-[11px] text-muted-foreground">
                  /{n}
                </span>
                <Icon className="size-5 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium tracking-tight">{title}</h3>
              <p className="mt-3 max-w-xs text-sm leading-6 text-muted-foreground">
                {text}
              </p>
            </div>
          ))}
        </div>
      </section>
      <section className="border-y bg-muted/25">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <p className="eyebrow">YOUR FILES STAY YOURS</p>
            <h2 className="mt-4 text-3xl font-medium leading-tight tracking-tight">
              Less to upload.
              <br />
              Nothing to give away.
            </h2>
          </div>
          <div className="grid gap-7 sm:grid-cols-2">
            {[
              {
                icon: Fingerprint,
                title: "Private by default",
                text: "Images are processed in your browser. Your files aren’t sent to a server in this frontend preview.",
              },
              {
                icon: Zap,
                title: "No account. No waiting.",
                text: "Open the workspace and get straight to work. No email or payment details required.",
              },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title}>
                <Icon className="mb-4 size-5 text-muted-foreground" />
                <h3 className="text-sm font-medium">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section
        id="questions"
        className="mx-auto grid max-w-7xl scroll-mt-24 gap-10 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[1fr_1.3fr]"
      >
        <div>
          <p className="eyebrow">A LITTLE CLARITY</p>
          <h2 className="mt-4 text-3xl font-medium tracking-tight">
            Good questions.
          </h2>
          <p className="mt-4 text-sm text-muted-foreground">
            A few things worth knowing before you start.
          </p>
        </div>
        <div>
          {[
            {
              q: "Is it really free?",
              a: "Yes. Trimora launches free and doesn’t require an account. Optional subscriptions may be introduced later.",
            },
            {
              q: "Do my images leave my device?",
              a: "No. This version processes images locally in your browser. Closing or refreshing the page clears your workspace. Download your results before leaving.",
            },
            {
              q: "Will compression affect image quality?",
              a: "JPEG and WebP encoding can reduce detail. Adjust the quality setting and inspect the result. PNG encoding is lossless, but resizing changes image dimensions. Smaller output isn’t guaranteed.",
            },
            {
              q: "What files can I use?",
              a: "Use static JPEG, PNG, and WebP images, up to 20 MB each and 20 files per batch. Animated images aren’t supported. JPEG output uses your chosen background color for transparent areas.",
            },
          ].map(({ q, a }) => (
            <details key={q} className="group border-b first:border-t">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-5 text-sm font-medium [&::-webkit-details-marker]:hidden">
                {q}
                <span className="text-lg font-normal text-muted-foreground transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="max-w-xl pb-5 pr-7 text-sm leading-7 text-muted-foreground">
                {a}
              </p>
            </details>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-xl border bg-muted/30 p-8 sm:flex-row sm:items-center sm:p-10">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="size-4" />
              Made for your everyday workflow
            </div>
            <h2 className="text-2xl font-medium tracking-tight sm:text-3xl">
              Give your images some breathing room.
            </h2>
          </div>
          <Link
            href="/compress"
            className={buttonVariants({
              size: "lg",
              className: "h-12 shrink-0",
            })}
          >
            Open workspace
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}
