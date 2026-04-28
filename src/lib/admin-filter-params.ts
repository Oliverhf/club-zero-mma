import type { EmbedHealth } from "@prisma/client";
import type { AdminMediaFilters } from "@/lib/media-queries";

export function parseAdminListFilters(sp: {
  publish?: string | string[];
  embed?: string | string[];
  platform?: string | string[];
}): AdminMediaFilters {
  const publishRaw = Array.isArray(sp.publish) ? sp.publish[0] : sp.publish;
  const publish: AdminMediaFilters["publish"] =
    publishRaw === "published" || publishRaw === "draft"
      ? publishRaw
      : "all";

  const embedRaw = Array.isArray(sp.embed) ? sp.embed[0] : sp.embed;
  const embedVals: EmbedHealth[] = ["pending", "ok", "unavailable"];
  const embed: AdminMediaFilters["embed"] =
    embedRaw && embedVals.includes(embedRaw as EmbedHealth)
      ? (embedRaw as EmbedHealth)
      : "all";

  const platformRaw = Array.isArray(sp.platform) ? sp.platform[0] : sp.platform;
  const platform: AdminMediaFilters["platform"] =
    platformRaw === "youtube" || platformRaw === "instagram"
      ? platformRaw
      : "all";

  return { publish, embed, platform };
}
