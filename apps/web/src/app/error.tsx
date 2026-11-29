"use client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main
      id="main-content"
      className="mx-auto max-w-3xl px-6 py-28 text-center"
    >
      <p className="eyebrow">SOMETHING WENT WRONG</p>
      <h1 className="mt-5 text-4xl font-medium tracking-tight">
        Let’s give that another try.
      </h1>
      <p className="mt-5 text-sm leading-7 text-muted-foreground">
        The page couldn’t finish loading. Retrying may clear the current batch;
        files on your device are unaffected.
      </p>
      <div className="mt-7 flex justify-center gap-3">
        <Button onClick={reset}>Try again</Button>
        <Button variant="outline" asChild>
          <Link href="/">Back home</Link>
        </Button>
      </div>
    </main>
  );
}
