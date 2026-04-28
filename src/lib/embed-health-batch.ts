import type { EmbedHealth, MediaItem } from "@prisma/client";
import { checkMediaEmbedReachable, sleep } from "@/lib/embed-health";
import { prisma } from "@/lib/prisma";

export type EmbedHealthBatchResult = {
  checked: number;
  stillOk: number;
  nowUnavailable: number;
  inconclusive: number;
};

async function runEmbedChecksOnItems(
  items: MediaItem[],
): Promise<EmbedHealthBatchResult> {
  let checked = 0;
  let stillOk = 0;
  let nowUnavailable = 0;
  let inconclusive = 0;

  for (const item of items) {
    const reachable = await checkMediaEmbedReachable(item);
    await sleep(120);

    if (reachable === null) {
      inconclusive++;
      continue;
    }

    checked++;
    const health: EmbedHealth = reachable ? "ok" : "unavailable";
    if (health === "ok") stillOk++;
    else nowUnavailable++;

    await prisma.mediaItem.update({
      where: { id: item.id },
      data: { embedHealth: health, embedCheckedAt: new Date() },
    });
  }

  return { checked, stillOk, nowUnavailable, inconclusive };
}

/**
 * Re-checks up to `limit` rows (oldest `embedCheckedAt` first, nulls first).
 */
export async function runEmbedHealthBatch(
  limit: number,
): Promise<EmbedHealthBatchResult> {
  const items = await prisma.mediaItem.findMany({
    orderBy: [{ embedCheckedAt: "asc" }],
    take: limit,
  });
  return runEmbedChecksOnItems(items);
}

/** Re-check only rows still in `pending` (e.g. Instagram after import). */
export async function runEmbedHealthBatchPending(
  limit: number,
): Promise<EmbedHealthBatchResult> {
  const items = await prisma.mediaItem.findMany({
    where: { embedHealth: "pending" },
    orderBy: [{ embedCheckedAt: "asc" }],
    take: limit,
  });
  return runEmbedChecksOnItems(items);
}
