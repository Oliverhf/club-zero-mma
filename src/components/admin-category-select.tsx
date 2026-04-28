"use client";

import type { ContentCategory } from "@prisma/client";
import { useTransition } from "react";
import { updateMediaCategory } from "@/actions/media";
import { CATEGORY_LABEL, CATEGORY_ORDER } from "@/lib/categories";

export function AdminCategorySelect({
  id,
  value,
}: {
  id: string;
  value: ContentCategory;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <select
      value={value}
      disabled={pending}
      aria-label="Category"
      onChange={(e) => {
        const next = e.target.value as ContentCategory;
        startTransition(async () => {
          await updateMediaCategory(id, next);
        });
      }}
      className="rounded-md border border-border bg-canvas-elevated px-2 py-1 text-xs text-ink"
    >
      {CATEGORY_ORDER.map((c) => (
        <option key={c} value={c}>
          {CATEGORY_LABEL[c]}
        </option>
      ))}
    </select>
  );
}
