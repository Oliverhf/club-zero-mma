"use server";

import { revalidatePath } from "next/cache";
import type { ContentCategory, EmbedHealth } from "@prisma/client";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { normalizePastedUrl, parseTaggedBulkLine } from "@/lib/categories";
import type { ParsedMedia } from "@/lib/parse-media-url";
import { parseMediaInput } from "@/lib/parse-media-url";
import { fetchYoutubeOEmbed } from "@/lib/youtube-oembed";

export type ActionResult =
  | { ok: true; id: string }
  | { ok: false; message: string };

type UpsertOk = { ok: true; id: string; created: boolean };
type UpsertFail = { ok: false; message: string };

async function upsertMediaItem(
  parsed: ParsedMedia,
  title: string | null,
  thumbnailUrl: string | null,
  category: ContentCategory,
): Promise<UpsertOk | UpsertFail> {
  const now = new Date();

  try {
    const existing = await prisma.mediaItem.findUnique({
      where: {
        platform_externalId: {
          platform: parsed.platform,
          externalId: parsed.externalId,
        },
      },
      select: { id: true, title: true, thumbnailUrl: true },
    });

    const youtubeHealth: { embedHealth: EmbedHealth; embedCheckedAt: Date } | null =
      parsed.platform === "youtube"
        ? {
            embedHealth: title !== null ? "ok" : "unavailable",
            embedCheckedAt: now,
          }
        : null;

    if (existing) {
      await prisma.mediaItem.update({
        where: { id: existing.id },
        data: {
          canonicalUrl: parsed.canonicalUrl,
          kind: parsed.kind,
          category,
          title: title ?? existing.title ?? undefined,
          thumbnailUrl: thumbnailUrl ?? existing.thumbnailUrl ?? undefined,
          isPublished: true,
          ...(youtubeHealth ?? {}),
        },
      });
      return { ok: true, id: existing.id, created: false };
    }

    const inserted = await prisma.mediaItem.create({
      data: {
        platform: parsed.platform,
        kind: parsed.kind,
        category,
        externalId: parsed.externalId,
        canonicalUrl: parsed.canonicalUrl,
        title,
        thumbnailUrl,
        publishedAt: now,
        ...(youtubeHealth ?? {}),
      },
      select: { id: true },
    });

    return { ok: true, id: inserted.id, created: true };
  } catch (e) {
    console.error(e);
    return { ok: false, message: "Database error while saving this item." };
  }
}

async function enrichYoutubeMeta(parsed: ParsedMedia): Promise<{
  title: string | null;
  thumbnailUrl: string | null;
}> {
  if (parsed.platform !== "youtube") {
    return { title: null, thumbnailUrl: null };
  }
  const meta = await fetchYoutubeOEmbed(parsed.canonicalUrl);
  return { title: meta.title, thumbnailUrl: meta.thumbnailUrl };
}

export async function createMediaFromUrl(
  rawUrl: string,
  category: ContentCategory,
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) {
    return { ok: false, message: "Unauthorized." };
  }

  const normalized = normalizePastedUrl(rawUrl.trim());
  const parsed = parseMediaInput(normalized);
  if (!parsed) {
    return {
      ok: false,
      message:
        "Could not parse this link. Paste a YouTube or Instagram URL, or a video id / Instagram shortcode.",
    };
  }

  const { title, thumbnailUrl } = await enrichYoutubeMeta(parsed);
  const res = await upsertMediaItem(parsed, title, thumbnailUrl, category);
  if (!res.ok) {
    return res;
  }

  revalidatePath("/");
  revalidatePath("/admin");
  return { ok: true, id: res.id };
}

export type BulkImportResult =
  | {
      ok: true;
      saved: number;
      updated: number;
      skipped: number;
      failed: { line: string; message: string }[];
    }
  | { ok: false; message: string };

/**
 * One URL or shortcode per line. Empty lines and lines starting with # are skipped.
 * Each line may include a category tag before the link:
 * `mma: https://…`, `kickboxing: …`, `[wrestling] …` — otherwise the batch default category is used.
 */
export async function createMediaBulk(
  raw: string,
  defaultCategory: ContentCategory,
): Promise<BulkImportResult> {
  const session = await auth();
  if (!session?.user) {
    return { ok: false, message: "Unauthorized." };
  }

  const lines = raw.split(/\r?\n/);
  let saved = 0;
  let updated = 0;
  let skipped = 0;
  const failed: { line: string; message: string }[] = [];
  let anyOk = false;

  for (const line of lines) {
    const trimmed = line.trim();
    const tagged = parseTaggedBulkLine(trimmed, defaultCategory);
    if (tagged.kind === "skip") {
      skipped++;
      continue;
    }

    const { category, payload } = tagged;
    const parsed = parseMediaInput(payload);
    if (!parsed) {
      failed.push({
        line: trimmed.length > 100 ? `${trimmed.slice(0, 100)}…` : trimmed,
        message: "Could not parse (need YouTube / Instagram URL or shortcode).",
      });
      continue;
    }

    const { title, thumbnailUrl } = await enrichYoutubeMeta(parsed);
    const res = await upsertMediaItem(parsed, title, thumbnailUrl, category);
    if (!res.ok) {
      failed.push({
        line: trimmed.length > 100 ? `${trimmed.slice(0, 100)}…` : trimmed,
        message: res.message,
      });
      continue;
    }

    anyOk = true;
    if (res.created) {
      saved++;
    } else {
      updated++;
    }
  }

  if (anyOk) {
    revalidatePath("/");
    revalidatePath("/admin");
  }

  return {
    ok: true,
    saved,
    updated,
    skipped,
    failed,
  };
}

export async function togglePublishMedia(
  id: string,
  isPublished: boolean,
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) {
    return { ok: false, message: "Unauthorized." };
  }

  try {
    await prisma.mediaItem.update({
      where: { id },
      data: { isPublished },
    });
    revalidatePath("/");
    revalidatePath("/admin");
    return { ok: true, id };
  } catch {
    return { ok: false, message: "Update failed." };
  }
}

export async function updateMediaCategory(
  id: string,
  category: ContentCategory,
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) {
    return { ok: false, message: "Unauthorized." };
  }

  try {
    await prisma.mediaItem.update({
      where: { id },
      data: { category },
    });
    revalidatePath("/");
    revalidatePath("/admin");
    return { ok: true, id };
  } catch {
    return { ok: false, message: "Update failed." };
  }
}

export async function toggleForceShowOnFeed(
  id: string,
  forceShowOnFeed: boolean,
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) {
    return { ok: false, message: "Unauthorized." };
  }

  try {
    await prisma.mediaItem.update({
      where: { id },
      data: { forceShowOnFeed },
    });
    revalidatePath("/");
    revalidatePath("/admin");
    return { ok: true, id };
  } catch {
    return { ok: false, message: "Update failed." };
  }
}

export async function deleteMediaItem(id: string): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) {
    return { ok: false, message: "Unauthorized." };
  }

  try {
    await prisma.mediaItem.delete({ where: { id } });
    revalidatePath("/");
    revalidatePath("/admin");
    return { ok: true, id };
  } catch {
    return { ok: false, message: "Delete failed (item may already be gone)." };
  }
}
