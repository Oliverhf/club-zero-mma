import Link from "next/link";
import type { ContentCategory } from "@prisma/client";
import { CategoryIcon } from "@/components/category-icon";
import { CATEGORY_LABEL, CATEGORY_ORDER } from "@/lib/categories";
import type { CategoryCounts, FeedSort } from "@/lib/media-queries";
import { buildFeedHref } from "@/lib/pagination";

type Props = {
  counts: CategoryCounts;
  active: ContentCategory | "all";
  q?: string;
  sort?: FeedSort;
};

function NavItem({
  href,
  label,
  count,
  isActive,
  category,
}: {
  href: string;
  label: string;
  count: number;
  isActive: boolean;
  category: ContentCategory | "all";
}) {
  return (
    <Link
      href={href}
      className={`flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
        isActive
          ? "bg-brand text-white shadow-sm"
          : "text-ink-muted hover:bg-brand-subtle hover:text-ink"
      }`}
    >
      <span className="flex min-w-0 items-center gap-2.5">
        <CategoryIcon
          category={category}
          className={`size-5 shrink-0 ${isActive ? "text-white" : ""}`}
        />
        <span className="truncate">{label}</span>
      </span>
      <span
        className={`tabular-nums ${isActive ? "text-white/85" : "text-ink-muted"}`}
      >
        {count}
      </span>
    </Link>
  );
}

export function CategorySidebar({ counts, active, q, sort }: Props) {
  return (
    <div className="relative w-full shrink-0 md:w-56 pt-10 px-2">
      {/* Desktop: left rail */}
      <aside className="hidden md:block sticky top-[108px]">
        <div className="sticky top-60 max-h-[calc(100vh-8rem)] space-y-1 overflow-y-auto pr-2 pb-8">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Categories
          </p>
          <NavItem
            href={buildFeedHref({ category: "all", page: 1, q, sort })}
            label="All"
            count={counts.all}
            isActive={active === "all"}
            category="all"
          />
          {CATEGORY_ORDER.map((c) => (
            <NavItem
              key={c}
              href={buildFeedHref({ category: c, page: 1, q, sort })}
              label={CATEGORY_LABEL[c]}
              count={counts[c]}
              isActive={active === c}
              category={c}
            />
          ))}
        </div>
      </aside>

      {/* Mobile: horizontal chips */}
      <div className="mb-2 flex gap-2 overflow-x-auto pb-1 md:mb-0 md:hidden">
        <Link
          href={buildFeedHref({ category: "all", page: 1, q, sort })}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${
            active === "all"
              ? "bg-brand text-white"
              : "border border-border bg-canvas-elevated text-ink"
          }`}
        >
          <CategoryIcon category="all" className="size-3.5" />
          All ({counts.all})
        </Link>
        {CATEGORY_ORDER.map((c) => (
          <Link
            key={c}
            href={buildFeedHref({ category: c, page: 1, q, sort })}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${
              active === c
                ? "bg-brand text-white"
                : "border border-border bg-canvas-elevated text-ink"
            }`}
          >
            <CategoryIcon category={c} className="size-3.5" />
            {CATEGORY_LABEL[c]} ({counts[c]})
          </Link>
        ))}
      </div>
    </div>
  );
}
