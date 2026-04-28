"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import {
  SiteHeaderSearch,
  SearchGlyph,
} from "@/components/site-header-search";

const SEARCH_TOGGLE_ID = "cz-header-search-toggle";

function MenuGlyph({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M4 7h16M4 12h16M4 17h16"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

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

/** Events + monetization links for the compact mobile dropdown (order: Events first). */
const mobileMenuLinks = [
  { href: "/events", label: "Events" },
  ...monetizationLinks,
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
  /** Checkbox + label: reliable tap target on mobile Safari vs. synthetic click on <button>. */
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    if (!searchOpen) return;
    const handle = window.setTimeout(() => {
      const panel = document.getElementById("site-header-search-panel");
      const input = document.getElementById(
        "site-header-clip-search",
      ) as HTMLInputElement | null;
      queueMicrotask(() => {
        if (
          typeof window.matchMedia !== "undefined" &&
          window.matchMedia("(max-width: 767px)").matches
        ) {
          panel?.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
        input?.focus({ preventScroll: true });
      });
    }, 120);
    return () => window.clearTimeout(handle);
  }, [searchOpen]);

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-canvas-elevated/95 backdrop-blur">
      <div className="relative mx-auto max-w-6xl px-3 sm:px-6">
        {/* Off-screen checkbox: tapping the label toggles search without fragile button click stacking */}
        <input
          id={SEARCH_TOGGLE_ID}
          checked={searchOpen}
          type="checkbox"
          className="sr-only"
          tabIndex={-1}
          onChange={(e) => setSearchOpen(e.target.checked)}
        />

        {/* 1fr | auto | 1fr — logo width = auto column only, so it stays optically centered */}
        <div className="grid min-h-14 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-x-2 gap-y-1 py-2 sm:gap-x-3">
          <div className="relative z-[3] flex min-w-0 items-center justify-self-start gap-2">
            <details className="relative md:hidden">
              <summary className="list-none flex min-h-10 min-w-10 shrink-0 touch-manipulation cursor-pointer items-center justify-center rounded-lg border border-border bg-canvas-elevated p-2 text-ink-muted transition-colors [-webkit-tap-highlight-color:transparent] hover:bg-brand-subtle hover:text-ink [&::-webkit-details-marker]:hidden">
                <MenuGlyph className="size-5 shrink-0" />
                <span className="sr-only">Menu</span>
              </summary>
              <div className="absolute left-0 top-full z-30 mt-1 min-w-[12rem] rounded-xl border border-border bg-canvas-elevated py-1 shadow-lg">
                <nav aria-label="Site menu">
                  <ul className="flex flex-col gap-px border-b border-border px-1 py-1">
                    {mobileMenuLinks.map(({ href, label }) => (
                      <li key={href}>
                        <Link
                          href={href}
                          className="block rounded-md px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-brand-subtle"
                        >
                          {label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <div className="px-1 py-1">
                    <Link
                      href="/admin"
                      className="block rounded-md px-3 py-2 text-sm font-medium text-ink-muted transition-colors hover:bg-brand-subtle hover:text-ink"
                    >
                      Admin
                    </Link>
                  </div>
                </nav>
              </div>
            </details>
            <Link
              href="/events"
              className="hidden max-w-[min(12rem,calc(100vw-14rem))] truncate text-sm font-medium text-ink transition-colors hover:text-brand md:inline md:max-w-none"
            >
              Events
            </Link>
          </div>

          <div className="relative z-[2] flex min-w-0 justify-center justify-self-center">
            <Link
              href="/"
              className="inline-flex max-h-10 text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:max-h-11"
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

          <div className="relative z-[3] flex min-w-0 items-center justify-end justify-self-end gap-1 sm:gap-2 z-10 relative">
            <HeaderMonetizationNav className="hidden md:block" />

            <Link
              href="/admin"
              className="hidden rounded-md px-2 py-1.5 text-sm font-medium text-ink-muted transition-colors hover:bg-brand-subtle hover:text-ink sm:inline-block"
            >
              Admin
            </Link>

            <label
              htmlFor={SEARCH_TOGGLE_ID}
              aria-expanded={searchOpen}
              aria-controls="site-header-search-panel"
              className={cn(
                "inline-flex min-h-10 min-w-10 shrink-0 touch-manipulation cursor-pointer items-center justify-center rounded-lg border border-border bg-canvas-elevated p-2 text-ink-muted transition-colors [-webkit-tap-highlight-color:transparent] hover:bg-brand-subtle hover:text-ink",
                "sm:min-h-0 sm:min-w-0 sm:p-2.5",
              )}
            >
              <span className="sr-only">
                {searchOpen ? "Hide search" : "Show search"}
              </span>
              <SearchGlyph className="size-5 shrink-0" aria-hidden />
            </label>
          </div>
        </div>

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
