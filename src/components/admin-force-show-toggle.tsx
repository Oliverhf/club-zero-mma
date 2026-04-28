"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toggleForceShowOnFeed } from "@/actions/media";

export function AdminForceShowToggle({
  id,
  forceShowOnFeed,
  disabled,
}: {
  id: string;
  forceShowOnFeed: boolean;
  /** Only meaningful when embed is unavailable — hide control otherwise. */
  disabled: boolean;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();

  if (disabled) {
    return null;
  }

  return (
    <label className="flex cursor-pointer items-center gap-2 text-xs text-ink-muted">
      <input
        type="checkbox"
        checked={forceShowOnFeed}
        disabled={pending}
        onChange={() => {
          start(async () => {
            await toggleForceShowOnFeed(id, !forceShowOnFeed);
            router.refresh();
          });
        }}
        className="rounded border-border accent-brand"
      />
      <span>Show on public site anyway</span>
    </label>
  );
}
