"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import { TrimoraMark } from "./trimora-mark";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
const links = [
  { href: "/compress", label: "Workspace" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/help", label: "Help" },
  { href: "/privacy", label: "Privacy" },
];
export function SiteHeader() {
  const path = usePathname();
  return (
    <>
      <a
        href="#main-content"
        className="sr-only z-[100] rounded-md bg-background p-3 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link
            href="/"
            aria-label="Trimora home"
            className="flex items-center gap-2.5 font-semibold tracking-tight"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-foreground text-background">
              <TrimoraMark />
            </span>
            <span className="text-lg tracking-[-.04em]">Trimora</span>
          </Link>
          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-6 text-[13px] md:flex"
          >
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={path === link.href ? "page" : undefined}
                className={cn(
                  "transition-colors hover:text-foreground",
                  path === link.href
                    ? "text-foreground"
                    : "text-muted-foreground",
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <Link
              href="/compress"
              className={cn(
                buttonVariants({
                  size: "sm",
                  className: "h-9 gap-2 px-3 text-xs",
                }),
                "hidden sm:inline-flex",
              )}
            >
              Open workspace
              <ArrowUpRight className="size-3.5" />
            </Link>
            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="md:hidden"
                  aria-label="Open navigation"
                >
                  <Menu className="size-4" />
                </Button>
              </SheetTrigger>
              <SheetContent className="w-[calc(100%-2rem)] max-w-sm">
                <SheetHeader>
                  <SheetTitle>Explore Trimora</SheetTitle>
                  <SheetDescription>
                    A lighter home for your images.
                  </SheetDescription>
                </SheetHeader>
                <nav
                  aria-label="Mobile navigation"
                  className="flex flex-col gap-2 px-5"
                >
                  {links.map((link) => (
                    <SheetClose asChild key={link.href}>
                      <Link
                        href={link.href}
                        className="rounded-md px-3 py-3 text-sm hover:bg-muted"
                      >
                        {link.label}
                      </Link>
                    </SheetClose>
                  ))}
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
    </>
  );
}
