"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { deleteMediaItem } from "@/actions/media";

export function AdminDeleteButton({ id }: { id: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      aria-label="Delete this clip permanently"
      onClick={() => {
        if (
          !confirm(
            "Delete this clip permanently? Engagement data will be removed too. This cannot be undone.",
          )
        ) {
          return;
        }
        startTransition(async () => {
          const res = await deleteMediaItem(id);
          if (!res.ok) {
            alert(res.message);
            return;
          }
          router.refresh();
        });
      }}
      className="shrink-0 rounded-lg border border-brand/40 px-3 py-1.5 text-xs font-medium text-brand hover:bg-brand-subtle disabled:opacity-60"
    >
      {pending ? "Deleting…" : "Delete"}
    </button>
  );
}
