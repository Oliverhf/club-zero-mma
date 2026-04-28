"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useRef } from "react";
import { isContentCategory } from "@/lib/categories";
import type { FeedSort } from "@/lib/media-queries";
import { buildFeedHref } from "@/lib/pagination";

export function SearchGlyph({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.2-3.2" />
    </svg>
  );
}

function ChevronDownGlyph({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function parseSortParamClient(raw: string | null): FeedSort {
  if (raw === "oldest" || raw === "likes" || raw === "newest") return raw;
  return "newest";
}

export function SiteHeaderSearch() {
  const pathname = usePathname();
  const sp = useSearchParams();
  const formRef = useRef<HTMLFormElement>(null);

  const isHome = pathname === "/";
  const defaultQ = sp.get("q") ?? "";
  const category = sp.get("category");
  const sortVal = parseSortParamClient(sp.get("sort"));

  const formKey = isHome ? `feed-${sp.toString()}` : `search-${pathname}`;

  const qTrimmed = defaultQ.trim();
  const qForHref = qTrimmed.length > 0 ? qTrimmed : undefined;
  const categoryForHref =
    category && isContentCategory(category) ? category : "all";

  const resetSortHref = buildFeedHref({
    category: categoryForHref,
    page: 1,
    q: qForHref,
  });

  return (
    <form
      ref={formRef}
      key={formKey}
      action="/"
      method="get"
      className="mx-auto flex w-full max-w-3xl flex-wrap items-center justify-center gap-2 sm:gap-2.5"
    >
      {isHome && category && isContentCategory(category) ? (
        <input type="hidden" name="category" value={category} />
      ) : null}
      <div className="min-w-0 flex-1 basis-[8.5rem] sm:basis-[12rem]">
        <input
          id="site-header-clip-search"
          type="search"
          name="q"
          defaultValue={defaultQ}
          placeholder="Search clips…"
          className="h-10 w-full rounded-lg border border-border bg-canvas-elevated px-3 text-sm text-ink shadow-sm placeholder:text-ink-muted/70 transition-[border-color,box-shadow] focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-ring/45"
          aria-label="Search clips"
        />
      </div>
      {isHome ? (
        <>
          <div className="relative shrink-0">
            <select
              name="sort"
              defaultValue={sortVal}
              onChange={() => formRef.current?.requestSubmit()}
              className="h-10 min-w-[10rem] cursor-pointer appearance-none rounded-lg border border-border bg-canvas-elevated pl-3 pr-9 text-sm font-medium text-ink shadow-sm transition-[border-color,box-shadow] hover:border-ink/12 focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-ring/45 sm:min-w-[10.5rem]"
              aria-label="Sort clips"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="likes">Most liked</option>
            </select>
            <span
              className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted"
              aria-hidden
            >
              <ChevronDownGlyph />
            </span>
          </div>
          {sortVal !== "newest" ? (
            <Link
              href={resetSortHref}
              className="flex h-10 shrink-0 items-center text-xs font-medium text-ink-muted underline decoration-border underline-offset-4 transition-colors hover:text-brand"
            >
              Reset
            </Link>
          ) : null}
        </>
      ) : null}
    </form>
  );
}
