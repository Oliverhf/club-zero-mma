import { prisma } from "@/lib/prisma";

const WINDOW_MS = 60 * 60 * 1000;
/** Max engagement writes (likes + clicks + views) per visitor per hour. */
const MAX_EVENTS_PER_WINDOW = 120;

export async function isEngagementRateLimited(
  visitorKey: string,
): Promise<boolean> {
  const since = new Date(Date.now() - WINDOW_MS);
  const n = await prisma.engagement.count({
    where: {
      visitorKey,
      createdAt: { gte: since },
    },
  });
  return n >= MAX_EVENTS_PER_WINDOW;
}
