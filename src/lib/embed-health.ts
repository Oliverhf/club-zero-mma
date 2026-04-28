import type { MediaItem, MediaKind } from "@prisma/client";

/**
 * YouTube: oEmbed returns 404 when the video is gone, private, or not embeddable.
 */
export async function checkYoutubeEmbedReachable(
  canonicalUrl: string,
): Promise<boolean | null> {
  const endpoint = new URL("https://www.youtube.com/oembed");
  endpoint.searchParams.set("url", canonicalUrl);
  endpoint.searchParams.set("format", "json");

  let res: Response;
  try {
    res = await fetch(endpoint.toString(), { cache: "no-store" });
  } catch {
    return null;
  }

  if (res.status === 429 || res.status === 503) return null;
  if (res.status === 404) return false;
  return res.ok;
}

/**
 * Instagram: no stable public API without tokens. We fetch the official embed HTML
 * and apply light heuristics. May return `null` on rate limits — do not treat as unavailable.
 */
export async function checkInstagramEmbedReachable(
  kind: MediaKind,
  externalId: string,
): Promise<boolean | null> {
  const path = kind === "reel" ? "reel" : "p";
  const embedUrl = `https://www.instagram.com/${path}/${externalId}/embed/`;

  let res: Response;
  try {
    res = await fetch(embedUrl, {
      cache: "no-store",
      redirect: "follow",
      headers: {
        Accept: "text/html,*/*",
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
      },
    });
  } catch {
    return null;
  }

  if (res.status === 429 || res.status === 503) return null;
  if (res.status === 404) return false;
  if (!res.ok) return null;

  let html: string;
  try {
    html = await res.text();
  } catch {
    return null;
  }

  const lower = html.toLowerCase();
  if (lower.includes("instagram.com/accounts/login")) return false;
  if (lower.includes("sorry, this page isn't available")) return false;
  if (lower.includes("video unavailable")) return false;
  if (lower.includes("content unavailable")) return false;
  if (lower.includes("the link may be broken")) return false;
  if (html.length < 400) return false;

  return true;
}

export async function checkMediaEmbedReachable(
  item: Pick<MediaItem, "platform" | "kind" | "externalId" | "canonicalUrl">,
): Promise<boolean | null> {
  if (item.platform === "youtube") {
    const url =
      item.canonicalUrl ??
      `https://www.youtube.com/watch?v=${item.externalId}`;
    return checkYoutubeEmbedReachable(url);
  }

  return checkInstagramEmbedReachable(item.kind, item.externalId);
}

export function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}
