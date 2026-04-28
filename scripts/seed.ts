import { config } from "dotenv";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ContentCategory } from "@prisma/client";
import { PrismaClient } from "@prisma/client";
import { parseDisciplineToken } from "../src/lib/categories";
import { parseMediaInput } from "../src/lib/parse-media-url";

config({ path: ".env.local" });

const prisma = new PrismaClient();

/** Sheet export: `https://…\tAbrir…\tOther\tDISCIPLINE` (possibly multi-word). */
function parseSeedExportLine(line: string): { url: string; disciplineRaw: string } | null {
  const m = line.match(/(https:\/\/[^\s\t]+)/);
  if (!m) return null;
  const url = m[1];
  const afterUrl = line.slice(line.indexOf(url) + url.length).trim();
  const parts = afterUrl.split(/\s+/).filter(Boolean);
  const otherIdx = parts.findIndex((p) => p.toLowerCase() === "other");
  const disciplineParts = otherIdx >= 0 ? parts.slice(otherIdx + 1) : parts;
  const disciplineRaw = disciplineParts.join(" ").trim();
  if (!disciplineRaw) return null;
  return { url, disciplineRaw };
}

async function main() {
  const now = new Date();
  const rawPath = join(process.cwd(), "scripts", "seed-media-raw.txt");
  const raw = readFileSync(rawPath, "utf8");

  let upserted = 0;
  let badUrl = 0;
  let badLine = 0;
  let unknownDiscipline = 0;

  for (const line of raw.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    const row = parseSeedExportLine(trimmed);
    if (!row) {
      badLine++;
      continue;
    }

    const parsed = parseMediaInput(row.url);
    if (!parsed) {
      badUrl++;
      console.warn("Could not parse URL:", row.url);
      continue;
    }

    let category: ContentCategory | null = parseDisciplineToken(row.disciplineRaw);
    if (!category) {
      unknownDiscipline++;
      console.warn(
        "Unknown discipline, using boxing:",
        row.disciplineRaw,
        row.url,
      );
      category = "boxing";
    }

    await prisma.mediaItem.upsert({
      where: {
        platform_externalId: {
          platform: parsed.platform,
          externalId: parsed.externalId,
        },
      },
      create: {
        platform: parsed.platform,
        kind: parsed.kind,
        category,
        externalId: parsed.externalId,
        canonicalUrl: parsed.canonicalUrl,
        title: null,
        thumbnailUrl: null,
        publishedAt: now,
        isPublished: true,
      },
      update: {
        category,
        canonicalUrl: parsed.canonicalUrl,
        kind: parsed.kind,
        isPublished: true,
      },
    });
    upserted++;
  }

  console.log(
    `Done: ${upserted} upserted · ${badLine} non-URL lines · ${badUrl} bad URLs · ${unknownDiscipline} unknown disciplines (set to boxing)`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
