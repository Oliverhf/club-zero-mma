"use server";

import { revalidatePath } from "next/cache";
import type { EmbedHealth } from "@prisma/client";
import { auth } from "@/auth";
import { checkMediaEmbedReachable } from "@/lib/embed-health";
import {
  runEmbedHealthBatch,
  runEmbedHealthBatchPending,
} from "@/lib/embed-health-batch";
import { prisma } from "@/lib/prisma";

export async function recheckEmbedHealthForMedia(id: string): Promise<{
  ok: boolean;
  health: EmbedHealth;
  inconclusive: boolean;
}> {
  const session = await auth();
  if (!session?.user) {
    return { ok: false, health: "pending", inconclusive: false };
  }

  const item = await prisma.mediaItem.findUnique({ where: { id } });
  if (!item) {
    return { ok: false, health: "pending", inconclusive: false };
  }

  const reachable = await checkMediaEmbedReachable(item);
  if (reachable === null) {
    return { ok: true, health: item.embedHealth, inconclusive: true };
  }

  const health: EmbedHealth = reachable ? "ok" : "unavailable";
  await prisma.mediaItem.update({
    where: { id },
    data: { embedHealth: health, embedCheckedAt: new Date() },
  });
  revalidatePath("/");
  revalidatePath("/admin");
  return { ok: true, health, inconclusive: false };
}

export async function runEmbedHealthScan(limit = 40): Promise<
  Awaited<ReturnType<typeof runEmbedHealthBatch>>
> {
  const session = await auth();
  if (!session?.user) {
    return { checked: 0, stillOk: 0, nowUnavailable: 0, inconclusive: 0 };
  }

  const capped = Math.min(80, Math.max(1, limit));
  const result = await runEmbedHealthBatch(capped);
  revalidatePath("/");
  revalidatePath("/admin");
  return result;
}

export async function runEmbedHealthScanPending(limit = 40): Promise<
  Awaited<ReturnType<typeof runEmbedHealthBatchPending>>
> {
  const session = await auth();
  if (!session?.user) {
    return { checked: 0, stillOk: 0, nowUnavailable: 0, inconclusive: 0 };
  }

  const capped = Math.min(80, Math.max(1, limit));
  const result = await runEmbedHealthBatchPending(capped);
  revalidatePath("/");
  revalidatePath("/admin");
  return result;
}

export async function unpublishUnavailableEmbeds(): Promise<{
  ok: boolean;
  count: number;
}> {
  const session = await auth();
  if (!session?.user) {
    return { ok: false, count: 0 };
  }

  const res = await prisma.mediaItem.updateMany({
    where: { embedHealth: "unavailable", isPublished: true },
    data: { isPublished: false },
  });
  revalidatePath("/");
  revalidatePath("/admin");
  return { ok: true, count: res.count };
}
