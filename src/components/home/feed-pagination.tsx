import Link from "next/link";
import type { ContentCategory } from "@prisma/client";
import type { FeedSort } from "@/lib/media-queries";
import { buildFeedHref } from "@/lib/pagination";

type ActiveCategory = ContentCategory | "all";

export function FeedPagination({
  page,
  totalPages,
  total,
  activeCategory,
  q,
  sort,
}: {
  page: number;
  totalPages: number;
  total: number;
  activeCategory: ActiveCategory;
  q?: string;
  sort?: FeedSort;
}) {
  if (total === 0) {
    return null;
  }

  const prevHref = buildFeedHref({
    category: activeCategory,
    page: page - 1,
    q,
    sort,
  });
  const nextHref = buildFeedHref({
    category: activeCategory,
    page: page + 1,
    q,
    sort,
  });

  return (
    <nav
      className="mt-10 flex flex-col items-center gap-4 border-t border-border pt-8 text-center"
      aria-label="Pagination"
    >
      {totalPages > 1 ? (
        <div className="flex items-center gap-2">
          {page <= 1 ? (
            <span className="rounded-lg border border-border px-3 py-2 text-sm font-medium text-ink-muted/50">
              Previous
            </span>
          ) : (
            <Link
              href={prevHref}
              className="rounded-lg border border-border bg-canvas-elevated px-3 py-2 text-sm font-medium text-ink hover:bg-brand-subtle"
            >
              Previous
            </Link>
          )}
          <span className="px-2 text-sm tabular-nums text-ink-muted">
            Page {page} / {totalPages}
          </span>
          {page >= totalPages ? (
            <span className="rounded-lg border border-border px-3 py-2 text-sm font-medium text-ink-muted/50">
              Next
            </span>
          ) : (
            <Link
              href={nextHref}
              className="rounded-lg border border-border bg-canvas-elevated px-3 py-2 text-sm font-medium text-ink hover:bg-brand-subtle"
            >
              Next
            </Link>
          )}
        </div>
      ) : null}
    </nav>
  );
}
