import type { MediaItem } from "@prisma/client";
import { getEmbedSrc } from "@/lib/embed-url";

type Props = {
  item: Pick<MediaItem, "platform" | "kind" | "externalId" | "title">;
  className?: string;
};

export function MediaEmbed({ item, className = "" }: Props) {
  const src = getEmbedSrc(item);
  const title = item.title ?? `${item.platform} · ${item.externalId}`;

  return (
    <div
      className={`relative w-full overflow-hidden rounded-lg bg-brand-subtle/50 ${className}`}
    >
      <div className="aspect-video w-full">
        <iframe
          title={title}
          src={src}
          className="h-full w-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    </div>
  );
}
