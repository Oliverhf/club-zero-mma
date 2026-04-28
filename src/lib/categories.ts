import type { ContentCategory } from "@prisma/client";

/** Display order aligned with the editorial spreadsheet (Discipline column). */
export const CATEGORY_ORDER: ContentCategory[] = [
  "boxing",
  "wrestling",
  "bjj",
  "kickboxing",
  "muay_thai",
  "mma",
  "taekwondo",
  "karate",
  "mobility",
  "snc",
];

export const CATEGORY_LABEL: Record<ContentCategory, string> = {
  boxing: "Boxing",
  wrestling: "Wrestling",
  bjj: "BJJ",
  kickboxing: "Kickboxing",
  muay_thai: "Muay Thai",
  mma: "MMA",
  taekwondo: "Taekwondo",
  karate: "Karaté",
  mobility: "Mobility",
  snc: "SNC",
};

const CATEGORY_SET = new Set<string>(CATEGORY_ORDER);

export function isContentCategory(
  value: string | undefined,
): value is ContentCategory {
  return value !== undefined && CATEGORY_SET.has(value);
}

export function parseCategoryParam(
  value: string | string[] | undefined,
): ContentCategory | null {
  const v = Array.isArray(value) ? value[0] : value;
  if (!v || !isContentCategory(v)) return null;
  return v;
}

/** Spreadsheet paste: protocol-relative Instagram links. */
export function normalizePastedUrl(raw: string): string {
  const t = raw.trim();
  if (t.startsWith("//")) return `https:${t}`;
  return t;
}

function normToken(raw: string): string {
  const t = raw.trim().toLowerCase();
  return typeof t.normalize === "function"
    ? t.normalize("NFD").replace(/\p{M}/gu, "").replace(/\s+/g, " ")
    : t.replace(/\s+/g, " ");
}

/** Map free-text discipline (sheet / bulk tags) to `ContentCategory`. */
export function parseDisciplineToken(raw: string): ContentCategory | null {
  const k = normToken(raw);
  const underscored = k.replace(/ /g, "_");

  const map: Record<string, ContentCategory> = {
    boxing: "boxing",
    wrestling: "wrestling",
    bjj: "bjj",
    kickboxing: "kickboxing",
    "muay thai": "muay_thai",
    muay_thai: "muay_thai",
    muaythai: "muay_thai",
    mma: "mma",
    taekwondo: "taekwondo",
    taekowndo: "taekwondo",
    karate: "karate",
    mobility: "mobility",
    snc: "snc",
  };

  if (map[k] !== undefined) return map[k];
  if (map[underscored] !== undefined) return map[underscored];
  if (isContentCategory(k)) return k;
  if (isContentCategory(underscored)) return underscored;
  return null;
}

export type TaggedBulkLine =
  | { kind: "skip" }
  | { kind: "item"; category: ContentCategory; payload: string };

/**
 * Per-line category for bulk import (optional). If absent, `defaultCategory` is used.
 * Tags accept sheet-style names: `Muay Thai:`, `[BOXING]`, `… | BJJ`, etc.
 */
export function parseTaggedBulkLine(
  trimmed: string,
  defaultCategory: ContentCategory,
): TaggedBulkLine {
  if (!trimmed || trimmed.startsWith("#")) {
    return { kind: "skip" };
  }

  const bracket = trimmed.match(/^\[([^\]]+)\]\s*([\s\S]+)$/);
  if (bracket) {
    const cat = parseDisciplineToken(bracket[1]);
    const payload = bracket[2].trim();
    if (cat && payload && !payload.startsWith("#")) {
      return { kind: "item", category: cat, payload: normalizePastedUrl(payload) };
    }
  }

  const colonIdx = trimmed.indexOf(":");
  if (colonIdx > 0) {
    const left = trimmed.slice(0, colonIdx).trim();
    const right = trimmed.slice(colonIdx + 1).trim();
    const cat = parseDisciplineToken(left);
    if (cat && right && !right.startsWith("#")) {
      return { kind: "item", category: cat, payload: normalizePastedUrl(right) };
    }
  }

  const pipeIdx = trimmed.lastIndexOf("|");
  if (pipeIdx > 0) {
    const left = trimmed.slice(0, pipeIdx).trim();
    const right = trimmed.slice(pipeIdx + 1).trim();
    const cat = parseDisciplineToken(right);
    if (cat && left && !left.startsWith("#")) {
      return { kind: "item", category: cat, payload: normalizePastedUrl(left) };
    }
  }

  return {
    kind: "item",
    category: defaultCategory,
    payload: normalizePastedUrl(trimmed),
  };
}
