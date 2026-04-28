"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useState } from "react";
import { cn } from "@/lib/cn";
import {
  SiteHeaderSearch,
  SearchGlyph,
} from "@/components/site-header-search";

function SiteHeaderSearchFallback() {
  return (
    <div
      className="mx-auto flex w-full max-w-3xl animate-pulse justify-center gap-2 px-2"
      aria-hidden
    >
      <div className="h-10 min-w-0 flex-1 rounded-lg bg-border" />
      <div className="h-10 w-[10.5rem] shrink-0 rounded-lg bg-border" />
    </div>
  );
}

const monetizationLinks = [
  { href: "/sponsored-by", label: "Partners" },
  { href: "/support", label: "Support" },
  { href: "/membership", label: "Join" },
] as const;

function HeaderMonetizationNav({ className }: { className?: string }) {
  return (
    <nav className={className} aria-label="Membership and partners">
      <ul className="flex flex-col gap-0.5 md:flex-row md:items-center md:gap-1 lg:gap-2">
        {monetizationLinks.map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
              className="block rounded-md px-3 py-2 text-sm font-medium text-ink-muted transition-colors hover:bg-brand-subtle hover:text-ink md:inline-block md:px-2 md:py-1.5"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SiteHeader() {
  /** Search row is collapsed by default; use the magnifier to show filters. */
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-canvas-elevated/95 backdrop-blur">
      <div className="mx-auto max-w-6xl px-3 sm:px-6">
        {/*
          1fr | auto | 1fr — equal side tracks so the logo sits on the true horizontal center
          of the header (not “between Events and the right cluster”).
        */}
        <div className="grid min-h-14 grid-cols-[1fr_auto_1fr] items-center gap-x-2 gap-y-1 py-2 sm:gap-x-3">
          <div className="flex min-w-0 items-center justify-self-start">
            <Link
              href="/events"
              className="inline-block max-w-full truncate text-sm font-medium text-ink transition-colors hover:text-brand"
            >
              Events
            </Link>
          </div>

          <div className="flex shrink-0 justify-self-center px-1 sm:px-2">
            <Link
              href="/"
              className="inline-flex text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <Image
                src="/brand/logo-club-zero.png"
                alt="Club Zero"
                width={200}
                height={50}
                className="h-8 w-auto max-h-10 brightness-0 sm:h-9 sm:max-h-11"
                priority
              />
              <span className="sr-only">Club Zero MMA</span>
            </Link>
          </div>

          <div className="flex min-w-0 items-center justify-end justify-self-end gap-0.5 sm:gap-2">
            <HeaderMonetizationNav className="hidden md:block" />

            <Link
              href="/admin"
              className="hidden rounded-md px-2 py-1.5 text-sm font-medium text-ink-muted transition-colors hover:bg-brand-subtle hover:text-ink sm:inline-block"
            >
              Admin
            </Link>

            <details className="relative md:hidden">
              <summary className="list-none rounded-lg border border-border bg-canvas-elevated px-2 py-1.5 text-[0.65rem] font-semibold uppercase leading-none tracking-wide text-ink [&::-webkit-details-marker]:hidden sm:px-2.5 sm:text-xs">
                Menu
              </summary>
              <div className="absolute right-0 top-full z-30 mt-1 min-w-[11rem] rounded-xl border border-border bg-canvas-elevated py-1 shadow-lg">
                <HeaderMonetizationNav />
                <div className="border-t border-border px-1 py-1">
                  <Link
                    href="/admin"
                    className="block rounded-md px-3 py-2 text-sm font-medium text-ink-muted transition-colors hover:bg-brand-subtle hover:text-ink"
                  >
                    Admin
                  </Link>
                </div>
              </div>
            </details>

            <button
              type="button"
              onClick={() => setSearchOpen((o) => !o)}
              className="inline-flex shrink-0 rounded-lg border border-border bg-canvas-elevated p-1.5 text-ink-muted transition-colors hover:bg-brand-subtle hover:text-ink sm:p-2.5"
              aria-expanded={searchOpen}
              aria-controls="site-header-search-panel"
              aria-label={searchOpen ? "Hide search" : "Show search"}
            >
              <SearchGlyph className="size-[1.125rem] sm:size-5" />
            </button>
          </div>
        </div>

        {/* Row 2 — search + sort; toggled by icon on all breakpoints */}
        <div
          id="site-header-search-panel"
          className={cn(
            "border-t border-border/80 py-3",
            searchOpen
              ? "flex flex-wrap items-center justify-center gap-2"
              : "hidden",
          )}
        >
          <Suspense fallback={<SiteHeaderSearchFallback />}>
            <SiteHeaderSearch />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
