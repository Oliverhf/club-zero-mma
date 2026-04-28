"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { isEngagementRateLimited } from "@/lib/engagement-rate-limit";
import { publicFeedBaseWhere } from "@/lib/media-queries";
import { prisma } from "@/lib/prisma";
import { VISITOR_COOKIE } from "@/lib/visitor-cookie";

async function ensureVisitorId(): Promise<string> {
  const store = await cookies();
  let id = store.get(VISITOR_COOKIE)?.value;
  if (!id) {
    id = crypto.randomUUID();
    store.set(VISITOR_COOKIE, id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
  }
  return id;
}

export type ToggleLikeResult =
  | { ok: true; liked: boolean; likeCount: number }
  | { ok: false; message: string };

export async function toggleLike(mediaItemId: string): Promise<ToggleLikeResult> {
  try {
    const visitorKey = await ensureVisitorId();

    if (await isEngagementRateLimited(visitorKey)) {
      return { ok: false, message: "Too many actions — try again later." };
    }

    const published = await prisma.mediaItem.findFirst({
      where: { id: mediaItemId, ...publicFeedBaseWhere },
      select: { id: true },
    });
    if (!published) {
      return { ok: false, message: "Not found." };
    }

    const existing = await prisma.engagement.findFirst({
      where: {
        mediaItemId,
        visitorKey,
        kind: "like",
      },
      select: { id: true },
    });

    if (existing) {
      await prisma.engagement.delete({ where: { id: existing.id } });
    } else {
      await prisma.engagement.create({
        data: { mediaItemId, visitorKey, kind: "like" },
      });
    }

    const likeCount = await prisma.engagement.count({
      where: { mediaItemId, kind: "like" },
    });

    await prisma.mediaItem.update({
      where: { id: mediaItemId },
      data: { likeCount },
    });

    revalidatePath("/");
    return { ok: true, liked: !existing, likeCount };
  } catch (e) {
    console.error(e);
    return { ok: false, message: "Could not update like." };
  }
}

export async function recordOutboundClick(mediaItemId: string): Promise<void> {
  try {
    const visitorKey = await ensureVisitorId();
    if (await isEngagementRateLimited(visitorKey)) {
      return;
    }

    const published = await prisma.mediaItem.findFirst({
      where: { id: mediaItemId, ...publicFeedBaseWhere },
      select: { id: true },
    });
    if (!published) return;

    await prisma.engagement.create({
      data: { mediaItemId, visitorKey, kind: "click" },
    });
  } catch (e) {
    console.error(e);
  }
}
