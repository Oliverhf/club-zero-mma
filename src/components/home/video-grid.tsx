import { VideoCard } from "@/components/home/video-card";
import type { PublishedMediaWithEngagement } from "@/lib/media-queries";

export function VideoGrid({
  items,
  likedIds,
}: {
  items: PublishedMediaWithEngagement[];
  likedIds: Set<string>;
}) {
  return (
    <ul className="grid grid-cols-1 gap-8 sm:gap-10 lg:grid-cols-2 xl:grid-cols-3">
      {items.map((item) => (
        <li key={item.id}>
          <VideoCard item={item} liked={likedIds.has(item.id)} />
        </li>
      ))}
    </ul>
  );
}
