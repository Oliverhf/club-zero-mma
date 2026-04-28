import { MediaEmbed } from "@/components/media-embed";
import { MediaEngagementRow } from "@/components/media-engagement-row";
import { CATEGORY_LABEL } from "@/lib/categories";
import type { PublishedMediaWithEngagement } from "@/lib/media-queries";
import { getWatchUrl } from "@/lib/embed-url";

export function VideoCard({
  item,
  liked,
}: {
  item: PublishedMediaWithEngagement;
  liked: boolean;
}) {
  const watchUrl = getWatchUrl(item);
  const likeCount = item.likeCount;
  const title = item.title ?? `${item.platform} clip`;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border/80 bg-canvas-elevated shadow-sm ring-1 ring-black/5 transition-shadow hover:shadow-md dark:ring-white/10">
      <div className="border-b border-border px-3 py-2">
        <div className="flex items-start justify-between gap-2">
          <h2 className="line-clamp-2 min-w-0 flex-1 text-sm font-semibold leading-snug text-ink">
            {title}
          </h2>
          <span className="shrink-0 rounded-md bg-brand-subtle px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-ink-muted">
            {CATEGORY_LABEL[item.category]}
          </span>
        </div>
      </div>
      <div className="overflow-hidden bg-ink/[0.04] dark:bg-black/20">
        <MediaEmbed item={item} className="rounded-none" />
      </div>
      <div className="border-t border-border px-3 py-2">
        <MediaEngagementRow
          key={`${item.id}-${likeCount}-${liked}`}
          mediaItemId={item.id}
          platform={item.platform}
          kind={item.kind}
          watchUrl={watchUrl}
          initialLikeCount={likeCount}
          initialLiked={liked}
        />
      </div>
    </article>
  );
}
