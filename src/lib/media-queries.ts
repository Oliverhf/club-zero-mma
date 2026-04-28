import type {
  ContentCategory,
  EmbedHealth,
  MediaItem,
  Platform,
  Prisma,
} from "@prisma/client";
import { CATEGORY_ORDER } from "@/lib/categories";
import { PUBLISHED_PAGE_SIZE } from "@/lib/pagination";
import { prisma } from "@/lib/prisma";

/** Shown on the public home feed (excludes dead embeds unless force-shown). */
export const publicFeedBaseWhere: Prisma.MediaItemWhereInput = {
  isPublished: true,
  OR: [
    { embedHealth: { not: "unavailable" as EmbedHealth } },
    { forceShowOnFeed: true },
  ],
};

const publishedInclude = {
  _count: {
    select: {
      engagements: { where: { kind: "like" as const } },
    },
  },
} satisfies Prisma.MediaItemInclude;

export type PublishedMediaWithEngagement = Prisma.MediaItemGetPayload<{
  include: typeof publishedInclude;
}>;

export type CategoryCounts = {
  /** Visible on the public feed (published and embed not marked unavailable). */
  all: number;
  /** Published rows including those hidden for dead embeds (for admin messaging). */
  publishedTotal: number;
} & Record<ContentCategory, number>;

export type FeedSort = "newest" | "oldest" | "likes";

export async function getPublishedCategoryCounts(): Promise<CategoryCounts> {
  const [total, publishedTotal, groups] = await Promise.all([
    prisma.mediaItem.count({ where: publicFeedBaseWhere }),
    prisma.mediaItem.count({ where: { isPublished: true } }),
    prisma.mediaItem.groupBy({
      by: ["category"],
      where: publicFeedBaseWhere,
      _count: { _all: true },
    }),
  ]);

  const counts = { all: total, publishedTotal } as CategoryCounts;
  for (const c of CATEGORY_ORDER) {
    counts[c] = 0;
  }
  for (const g of groups) {
    counts[g.category] = g._count._all;
  }
  return counts;
}

export type PublishedFeedPage = {
  items: PublishedMediaWithEngagement[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

function buildPublishedWhere(
  category: ContentCategory | undefined,
  search: string | undefined,
): Prisma.MediaItemWhereInput {
  const q = search?.trim();
  const searchClause: Prisma.MediaItemWhereInput | undefined =
    q && q.length > 0
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { externalId: { contains: q, mode: "insensitive" } },
            {
              canonicalUrl: { contains: q, mode: "insensitive" },
            },
          ],
        }
      : undefined;

  return {
    ...publicFeedBaseWhere,
    ...(category ? { category } : {}),
    ...(searchClause ?? {}),
  };
}

function feedOrderBy(
  sort: FeedSort | undefined,
): Prisma.MediaItemOrderByWithRelationInput[] {
  switch (sort) {
    case "oldest":
      return [{ sortOrder: "asc" }, { publishedAt: "asc" }];
    case "likes":
      return [{ likeCount: "desc" }, { publishedAt: "desc" }];
    case "newest":
    default:
      return [{ sortOrder: "desc" }, { publishedAt: "desc" }];
  }
}

/**
 * One page of published media for the public feed (offset pagination).
 */
export async function getPublishedFeedPage(
  category: ContentCategory | undefined,
  requestedPage: number,
  pageSize: number = PUBLISHED_PAGE_SIZE,
  options?: { search?: string; sort?: FeedSort },
): Promise<PublishedFeedPage> {
  const where = buildPublishedWhere(category, options?.search);
  const orderBy = feedOrderBy(options?.sort);

  const total = await prisma.mediaItem.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, requestedPage), totalPages);
  const skip = (page - 1) * pageSize;

  const items = await prisma.mediaItem.findMany({
    where,
    orderBy,
    skip,
    take: pageSize,
    include: publishedInclude,
  });

  return {
    items,
    total,
    page,
    pageSize,
    totalPages,
  };
}

export async function getVisitorLikedMediaIds(
  mediaIds: string[],
  visitorId: string | null,
): Promise<Set<string>> {
  if (!visitorId || mediaIds.length === 0) {
    return new Set();
  }
  const rows = await prisma.engagement.findMany({
    where: {
      visitorKey: visitorId,
      kind: "like",
      mediaItemId: { in: mediaIds },
    },
    select: { mediaItemId: true },
  });
  return new Set(rows.map((r) => r.mediaItemId));
}

export type EngagementStats = { like: number; click: number; view: number };

export type AdminMediaItem = MediaItem & { engagementStats: EngagementStats };

export type AdminMediaFilters = {
  publish?: "all" | "published" | "draft";
  embed?: "all" | EmbedHealth;
  platform?: "all" | Platform;
};

export async function getAllMediaForAdmin(
  filters?: AdminMediaFilters,
): Promise<AdminMediaItem[]> {
  const where: Prisma.MediaItemWhereInput = {};
  if (filters?.publish === "published") where.isPublished = true;
  if (filters?.publish === "draft") where.isPublished = false;
  if (filters?.embed && filters.embed !== "all") {
    where.embedHealth = filters.embed;
  }
  if (filters?.platform && filters.platform !== "all") {
    where.platform = filters.platform;
  }

  const items = await prisma.mediaItem.findMany({
    where,
    orderBy: { updatedAt: "desc" },
  });
  if (items.length === 0) {
    return [];
  }

  const ids = items.map((i) => i.id);
  const groups = await prisma.engagement.groupBy({
    by: ["mediaItemId", "kind"],
    where: { mediaItemId: { in: ids } },
    _count: { _all: true },
  });

  const stats = new Map<string, EngagementStats>();
  for (const id of ids) {
    stats.set(id, { like: 0, click: 0, view: 0 });
  }
  for (const g of groups) {
    const row = stats.get(g.mediaItemId);
    if (!row) continue;
    if (g.kind === "like") row.like = g._count._all;
    else if (g.kind === "click") row.click = g._count._all;
    else if (g.kind === "view") row.view = g._count._all;
  }

  return items.map((item) => ({
    ...item,
    engagementStats: stats.get(item.id)!,
  }));
}
