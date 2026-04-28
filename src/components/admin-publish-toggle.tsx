"use client";

import { useTransition } from "react";
import { togglePublishMedia } from "@/actions/media";

export function AdminPublishToggle({
  id,
  isPublished,
}: {
  id: string;
  isPublished: boolean;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await togglePublishMedia(id, !isPublished);
        })
      }
      className="shrink-0 rounded-lg border border-border bg-canvas-elevated px-3 py-1.5 text-xs font-medium text-ink hover:bg-brand-subtle disabled:opacity-60"
    >
      {pending
        ? "Saving…"
        : isPublished
          ? "Unpublish"
          : "Publish"}
    </button>
  );
}
