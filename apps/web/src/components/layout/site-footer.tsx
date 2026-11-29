import Link from "next/link";
import { TrimoraMark } from "./trimora-mark";
export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 px-5 py-8 text-xs text-muted-foreground sm:flex-row sm:items-center sm:px-8">
        <Link
          href="/"
          className="flex flex-wrap items-center gap-2 font-medium text-foreground"
        >
          <TrimoraMark className="size-4" />
          Trimora
          <span className="ml-2 font-normal text-muted-foreground">
            A little lighter, a lot better.
          </span>
        </Link>
        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-6"
        >
          <span>Free. No account needed.</span>
          <Link href="/help" className="hover:text-foreground">
            Help
          </Link>
          <Link href="/privacy" className="hover:text-foreground">
            Privacy
          </Link>
        </nav>
      </div>
    </footer>
  );
}
