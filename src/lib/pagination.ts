import type { ContentCategory } from "@prisma/client";
import type { FeedSort } from "@/lib/media-queries";

/**
 * Published feed page size (one server page before pagination controls).
 * Base was 12; +9 yields three extra rows on xl (3-col grid → 21 = 7 rows vs 4).
 * Divisible by 3 so xl rows align; lg (2 cols) uses an odd tail row occasionally.
 */
export const PUBLISHED_PAGE_SIZE = 21;

export function parsePageParam(
  value: string | string[] | undefined,
): number {
  const raw = Array.isArray(value) ? value[0] : value;
  const n = raw ? Number.parseInt(raw, 10) : 1;
  if (!Number.isFinite(n) || n < 1) return 1;
  return n;
}

const SORT_VALUES: FeedSort[] = ["newest", "oldest", "likes"];

export function parseSortParam(
  value: string | string[] | undefined,
): FeedSort | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw || !SORT_VALUES.includes(raw as FeedSort)) return undefined;
  return raw as FeedSort;
}

export function parseSearchParam(
  value: string | string[] | undefined,
): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  if (typeof raw !== "string") return undefined;
  const t = raw.trim();
  return t.length > 0 ? t : undefined;
}

export type FeedHrefOptions = {
  category: ContentCategory | "all";
  page: number;
  q?: string;
  sort?: FeedSort;
};

export function buildFeedHref({
  category,
  page,
  q,
  sort,
}: FeedHrefOptions): string {
  const params = new URLSearchParams();
  if (category !== "all") {
    params.set("category", category);
  }
  if (page > 1) {
    params.set("page", String(page));
  }
  if (q) {
    params.set("q", q);
  }
  if (sort && sort !== "newest") {
    params.set("sort", sort);
  }
  const qs = params.toString();
  return qs ? `/?${qs}` : "/";
}
