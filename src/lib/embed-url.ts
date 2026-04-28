import type { MediaItem } from "@prisma/client";

/** Build the iframe `src` for an embed player. */
export function getEmbedSrc(
  item: Pick<MediaItem, "platform" | "kind" | "externalId">,
): string {
  if (item.platform === "youtube") {
    return `https://www.youtube.com/embed/${item.externalId}`;
  }

  const path = item.kind === "reel" ? "reel" : "p";
  return `https://www.instagram.com/${path}/${item.externalId}/embed`;
}

export function getWatchUrl(
  item: Pick<MediaItem, "platform" | "canonicalUrl" | "externalId">,
): string {
  if (item.canonicalUrl) return item.canonicalUrl;
  if (item.platform === "youtube") {
    return `https://www.youtube.com/watch?v=${item.externalId}`;
  }
  return `https://www.instagram.com/reel/${item.externalId}/`;
}
