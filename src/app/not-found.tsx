import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
export default function NotFound() {
  return (
    <main
      id="main-content"
      className="mx-auto max-w-3xl px-6 py-28 text-center"
    >
      <p className="eyebrow">404 · NOT FOUND</p>
      <h1 className="mt-5 text-4xl font-medium tracking-tight">
        This page slipped out of frame.
      </h1>
      <p className="mt-5 text-sm leading-7 text-muted-foreground">
        Head back to the workspace to give your images a lighter footprint.
      </p>
      <Link href="/compress" className={buttonVariants({ className: "mt-7" })}>
        Open workspace
        <ArrowRight className="size-4" />
      </Link>
    </main>
  );
}
