import Link from "next/link";
import { auth } from "@/auth";
import { AdminCategorySelect } from "@/components/admin-category-select";
import { AdminDeleteButton } from "@/components/admin-delete-button";
import {
  AdminEmbedRowActions,
  AdminEmbedScanBar,
} from "@/components/admin-embed-controls";
import { AdminForceShowToggle } from "@/components/admin-force-show-toggle";
import { AdminMediaFiltersForm } from "@/components/admin-media-filters-form";
import { AdminPublishToggle } from "@/components/admin-publish-toggle";
import { parseAdminListFilters } from "@/lib/admin-filter-params";
import { CATEGORY_LABEL } from "@/lib/categories";
import { getAllMediaForAdmin } from "@/lib/media-queries";

export const dynamic = "force-dynamic";

type SearchParams = {
  publish?: string | string[];
  embed?: string | string[];
  platform?: string | string[];
};

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams> | SearchParams;
}) {
  await auth();
  const sp = await Promise.resolve(searchParams);
  const filters = parseAdminListFilters(sp);

  let items: Awaited<ReturnType<typeof getAllMediaForAdmin>> = [];
  let error: string | null = null;
  try {
    items = await getAllMediaForAdmin(filters);
  } catch {
    error =
      "Could not load media. Check DATABASE_URL / DIRECT_URL in .env.local and run npm run db:push.";
  }

  if (error) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <p className="text-brand">{error}</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Media</h1>
          <p className="mt-1 text-sm text-ink-muted">
            {items.length} item{items.length === 1 ? "" : "s"} matching filters
          </p>
        </div>
        <Link
          href="/admin/media/new"
          className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-hover"
        >
          Add link
        </Link>
      </div>

      <AdminMediaFiltersForm current={filters} />

      <div className="mt-8">
        <AdminEmbedScanBar />
      </div>

      <ul className="mt-10 divide-y divide-border">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex flex-col gap-3 py-6 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                    item.platform === "youtube"
                      ? "border-border bg-brand-subtle text-brand"
                      : "border-border bg-canvas-elevated text-ink"
                  }`}
                >
                  {item.platform}
                </span>
                {!item.isPublished ? (
                  <span className="rounded-md border border-border bg-brand-subtle px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ink">
                    Unpublished
                  </span>
                ) : null}
              </div>
              <p className="mt-2 font-medium text-ink">
                {item.title ?? `${item.platform} · ${item.externalId}`}
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                {CATEGORY_LABEL[item.category]} · {item.kind} · {item.externalId}
                {item.canonicalUrl ? ` · ${item.canonicalUrl}` : ""}
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                Engagement: {item.engagementStats.like} likes ·{" "}
                {item.engagementStats.click} outbound clicks
                {item.engagementStats.view > 0
                  ? ` · ${item.engagementStats.view} views`
                  : ""}
              </p>
            </div>
            <div className="flex shrink-0 flex-col items-stretch gap-2 sm:items-end">
              <AdminCategorySelect id={item.id} value={item.category} />
              <AdminEmbedRowActions
                id={item.id}
                health={item.embedHealth}
                checkedAtIso={item.embedCheckedAt?.toISOString() ?? null}
                forceShowOnFeed={item.forceShowOnFeed}
              />
              <AdminForceShowToggle
                id={item.id}
                forceShowOnFeed={item.forceShowOnFeed}
                disabled={item.embedHealth !== "unavailable"}
              />
              <div className="flex flex-wrap justify-end gap-2">
                <AdminPublishToggle
                  id={item.id}
                  isPublished={item.isPublished}
                />
                <AdminDeleteButton id={item.id} />
              </div>
            </div>
          </li>
        ))}
      </ul>

      {items.length === 0 ? (
        <p className="mt-8 text-sm text-ink-muted">
          No rows match these filters.{" "}
          <Link href="/admin" className="underline underline-offset-4">
            Reset filters
          </Link>{" "}
          or{" "}
          <Link href="/admin/media/new" className="underline underline-offset-4">
            add a link
          </Link>
          .
        </p>
      ) : null}
    </main>
  );
}
