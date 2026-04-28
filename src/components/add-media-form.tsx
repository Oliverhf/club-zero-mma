"use client";

import { useState } from "react";
import type { ContentCategory } from "@prisma/client";
import { createMediaFromUrl } from "@/actions/media";
import { CategorySelect } from "@/components/category-select";
import { isContentCategory } from "@/lib/categories";

export function AddMediaForm() {
  const [message, setMessage] = useState<string | null>(null);
  const [ok, setOk] = useState<boolean | null>(null);

  return (
    <form
      className="mt-8 flex flex-col gap-4"
      action={async (formData) => {
        setMessage(null);
        setOk(null);
        const url = (formData.get("url") as string)?.trim();
        const catRaw = formData.get("category") as string;
        const category: ContentCategory = isContentCategory(catRaw)
          ? catRaw
          : "boxing";
        if (!url) {
          setOk(false);
          setMessage("Enter a URL or shortcode.");
          return;
        }
        const result = await createMediaFromUrl(url, category);
        setOk(result.ok);
        setMessage(
          result.ok
            ? "Saved. It appears on the home page if published."
            : result.message,
        );
      }}
    >
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-ink-muted">
          Discipline (same values as your sheet)
        </span>
        <CategorySelect id="add-single-category" />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-ink-muted">
          YouTube or Instagram URL / shortcode
        </span>
        <textarea
          name="url"
          required
          rows={3}
          placeholder="https://www.youtube.com/watch?v=… or https://www.instagram.com/reel/…"
          className="rounded-lg border border-border bg-canvas-elevated px-3 py-2 text-ink"
        />
      </label>
      {message ? (
        <p
          className={
            ok ? "text-sm text-ink" : "text-sm text-brand"
          }
          role="status"
        >
          {message}
        </p>
      ) : null}
      <button
        type="submit"
        className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-hover"
      >
        Save
      </button>
    </form>
  );
}
