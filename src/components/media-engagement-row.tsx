"use client";

import { useState, useTransition } from "react";
import { recordOutboundClick, toggleLike } from "@/actions/engagement";

type Props = {
  mediaItemId: string;
  platform: string;
  kind: string;
  watchUrl: string;
  initialLikeCount: number;
  initialLiked: boolean;
};

export function MediaEngagementRow({
  mediaItemId,
  platform,
  kind,
  watchUrl,
  initialLikeCount,
  initialLiked,
}: Props) {
  const [pending, startTransition] = useTransition();
  const [liked, setLiked] = useState(initialLiked);
  const [likeCount, setLikeCount] = useState(initialLikeCount);

  function onLike() {
    startTransition(async () => {
      const prevLiked = liked;
      const prevCount = likeCount;
      setLiked(!prevLiked);
      setLikeCount(prevLiked ? Math.max(0, prevCount - 1) : prevCount + 1);

      const res = await toggleLike(mediaItemId);
      if (!res.ok) {
        setLiked(prevLiked);
        setLikeCount(prevCount);
        return;
      }
      setLiked(res.liked);
      setLikeCount(res.likeCount);
    });
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-ink-muted">
      <div className="flex flex-wrap items-center gap-3">
        <span className="uppercase tracking-wide">
          {platform} · {kind}
        </span>
        <button
          type="button"
          disabled={pending}
          onClick={onLike}
          className="inline-flex items-center gap-1.5 rounded-md border border-border bg-canvas-elevated px-2.5 py-1 text-xs font-medium text-ink hover:bg-brand-subtle disabled:opacity-60"
          aria-pressed={liked}
          aria-label={liked ? "Unlike" : "Like"}
        >
          <span aria-hidden>{liked ? "♥" : "♡"}</span>
          <span>{likeCount}</span>
        </button>
      </div>
      <a
        href={watchUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => {
          void recordOutboundClick(mediaItemId);
        }}
        className="font-medium text-ink hover:text-brand"
      >
        Open original →
      </a>
    </div>
  );
}
