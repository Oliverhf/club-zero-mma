import type { MediaKind, Platform } from "@prisma/client";

export type { MediaKind, Platform };

export type ParsedMedia = {
  platform: Platform;
  kind: MediaKind;
  externalId: string;
  canonicalUrl: string;
};

function isYoutubeHost(hostname: string): boolean {
  const host = hostname.replace(/^www\./i, "").toLowerCase();
  return host === "youtube.com" || host === "youtu.be" || host === "m.youtube.com";
}

function normalizeYoutubeId(id: string): string | null {
  const trimmed = id.trim();
  if (/^[\w-]{11}$/.test(trimmed)) return trimmed;
  return null;
}

function parseYoutube(url: URL): ParsedMedia | null {
  const host = url.hostname.replace(/^www\./, "");
  let videoId: string | null = null;
  let kind: MediaKind = "post";

  if (host === "youtu.be") {
    videoId = normalizeYoutubeId(url.pathname.slice(1));
  } else if (isYoutubeHost(url.hostname)) {
    const path = url.pathname;
    if (path.startsWith("/watch")) {
      videoId = normalizeYoutubeId(url.searchParams.get("v") ?? "");
    } else if (path.startsWith("/shorts/")) {
      videoId = normalizeYoutubeId(path.slice("/shorts/".length));
      kind = "short";
    } else if (path.startsWith("/embed/")) {
      videoId = normalizeYoutubeId(path.slice("/embed/".length));
    } else if (path.startsWith("/live/")) {
      videoId = normalizeYoutubeId(path.slice("/live/".length));
    }
  }

  if (!videoId) return null;

  const canonicalUrl = `https://www.youtube.com/watch?v=${videoId}`;
  return { platform: "youtube", kind, externalId: videoId, canonicalUrl };
}

const IG_SHORTCODE = /^[A-Za-z0-9_-]+$/;

function parseInstagram(url: URL): ParsedMedia | null {
  if (!/^(?:www\.)?instagram\.com$/i.test(url.hostname)) return null;

  const segments = url.pathname.split("/").filter(Boolean);
  if (segments.length < 2) return null;

  const [type, code] = segments;
  if (!IG_SHORTCODE.test(code)) return null;

  let kind: MediaKind = "post";
  if (type === "reel" || type === "reels") kind = "reel";
  else if (type === "p" || type === "tv") kind = "post";

  if (type !== "reel" && type !== "reels" && type !== "p" && type !== "tv") {
    return null;
  }

  const pathPrefix = type === "reels" ? "reel" : type;
  const canonicalUrl = `https://www.instagram.com/${pathPrefix}/${code}/`;

  return {
    platform: "instagram",
    kind,
    externalId: code,
    canonicalUrl,
  };
}

/** Accepts a full URL or a bare YouTube id / Instagram shortcode (ambiguous: defaults to Instagram reel). */
export function parseMediaInput(raw: string): ParsedMedia | null {
  const input = raw.trim();
  if (!input) return null;

  if (/^https?:\/\//i.test(input)) {
    try {
      const url = new URL(input);
      return parseYoutube(url) ?? parseInstagram(url);
    } catch {
      return null;
    }
  }

  if (/^[\w-]{11}$/.test(input)) {
    const vid = normalizeYoutubeId(input)!;
    return {
      platform: "youtube",
      kind: "post",
      externalId: vid,
      canonicalUrl: `https://www.youtube.com/watch?v=${vid}`,
    };
  }

  if (IG_SHORTCODE.test(input)) {
    return {
      platform: "instagram",
      kind: "reel",
      externalId: input,
      canonicalUrl: `https://www.instagram.com/reel/${input}/`,
    };
  }

  return null;
}
