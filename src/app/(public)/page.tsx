import Link from "next/link";
import { CategorySidebar } from "@/components/home/category-sidebar";
import { FeedPagination } from "@/components/home/feed-pagination";
import { MarketingHero } from "@/components/marketing/marketing-hero";
import { VideoGrid } from "@/components/home/video-grid";
import {
  getPublishedCategoryCounts,
  getPublishedFeedPage,
  getVisitorLikedMediaIds,
} from "@/lib/media-queries";
import { parseCategoryParam } from "@/lib/categories";
import {
  parsePageParam,
  parseSearchParam,
  parseSortParam,
} from "@/lib/pagination";
import { readVisitorId } from "@/lib/visitor-cookie";

export const dynamic = "force-dynamic";

type SearchParams = {
  category?: string | string[];
  page?: string | string[];
  q?: string | string[];
  sort?: string | string[];
};

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams> | SearchParams;
}) {
  const sp = await Promise.resolve(searchParams);
  const categoryFilter = parseCategoryParam(sp.category);
  const activeCategory = categoryFilter ?? "all";
  const requestedPage = parsePageParam(sp.page);
  const searchQuery = parseSearchParam(sp.q);
  const sort = parseSortParam(sp.sort);

  let dbError: string | null = null;
  let counts: Awaited<ReturnType<typeof getPublishedCategoryCounts>> | null =
    null;
  let feed: Awaited<ReturnType<typeof getPublishedFeedPage>> | null = null;

  try {
    [counts, feed] = await Promise.all([
      getPublishedCategoryCounts(),
      getPublishedFeedPage(categoryFilter ?? undefined, requestedPage, undefined, {
        search: searchQuery,
        sort,
      }),
    ]);
  } catch {
    dbError =
      "Database is not configured. Copy .env.example to .env.local, set DATABASE_URL and DIRECT_URL (same URI for local Postgres), then run npm run db:push.";
  }

  if (dbError) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <h1 className="text-2xl font-semibold tracking-tight">
          Finish setup
        </h1>
        <p className="mt-3 text-ink-muted">{dbError}</p>
        <p className="mt-6 text-sm text-ink-muted">
          Use{" "}
          <Link href="/admin/login" className="underline underline-offset-4">
            Admin login
          </Link>{" "}
          after AUTH_* and admin credentials are set.
        </p>
      </main>
    );
  }

  if (counts!.all === 0) {
    const hasPublishedButHidden = counts!.publishedTotal > 0;
    return (
      <main className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <h1 className="text-2xl font-semibold tracking-tight">
          {hasPublishedButHidden
            ? "No clips to show right now"
            : "No media yet"}
        </h1>
        <p className="mt-3 text-ink-muted">
          {hasPublishedButHidden
            ? "Published clips are hidden because their embeds look unavailable, or nothing has been checked yet. Open admin to run an embed check or fix links."
            : "Add a YouTube or Instagram link from the admin area to populate this page."}
        </p>
        <Link
          href="/admin"
          className="mt-6 mr-6 inline-flex text-sm font-medium text-ink underline underline-offset-4"
        >
          Admin
        </Link>
        <Link
          href="/admin/media/new"
          className="mt-6 inline-flex text-sm font-medium text-ink underline underline-offset-4"
        >
          Add media
        </Link>
      </main>
    );
  }

  const { items, total, page, pageSize, totalPages } = feed!;

  const visitorId = await readVisitorId();
  const likedSet = await getVisitorLikedMediaIds(
    items.map((i) => i.id),
    visitorId,
  );

  const filteredEmpty = categoryFilter != null && total === 0;
  const searchEmpty =
    !filteredEmpty &&
    Boolean(searchQuery) &&
    total === 0 &&
    counts!.all > 0;

  const showFrom = (page - 1) * pageSize + 1;
  const showTo = Math.min(page * pageSize, total);

  return (
    <div className="flex min-h-[calc(100vh-7.5rem)] flex-col gap-0 bg-canvas md:flex-row">
      <CategorySidebar
        counts={counts!}
        active={activeCategory}
        q={searchQuery}
        sort={sort}
      />
      <div className="min-w-0 flex-1 px-4 py-6 sm:px-6 md:py-8 lg:px-8">
        {filteredEmpty ? (
          <div className="rounded-2xl border border-dashed border-border bg-canvas-elevated/80 px-6 py-12 text-center">
            <p className="text-ink-muted">
              No published clips in this category yet. Try another filter or add
              media in admin.
            </p>
            <Link
              href="/"
              className="mt-4 inline-block text-sm font-medium text-brand underline underline-offset-4 hover:text-brand-hover"
            >
              View all
            </Link>
          </div>
        ) : searchEmpty ? (
          <div className="rounded-2xl border border-dashed border-border bg-canvas-elevated/80 px-6 py-12 text-center">
            <p className="text-ink-muted">
              No clips match “{searchQuery}”. Try different keywords or clear the
              search.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {requestedPage === 1 ? (
              <div className="space-y-4 sm:space-y-6">
                <MarketingHero />
              </div>
            ) : null}
            <div className="space-y-6">
              <p className="text-sm tabular-nums text-ink-muted">
                Showing{" "}
                <span className="font-medium text-ink">{showFrom}</span>
                –
                <span className="font-medium text-ink">{showTo}</span>
                {" of "}
                <span className="font-medium text-ink">{total}</span>
              </p>
              <VideoGrid items={items} likedIds={likedSet} />
              <FeedPagination
                page={page}
                totalPages={totalPages}
                total={total}
                activeCategory={activeCategory}
                q={searchQuery}
                sort={sort}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
