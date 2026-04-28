"use client";

import type { ContentCategory } from "@prisma/client";
import { useState, useTransition } from "react";
import { createMediaBulk } from "@/actions/media";
import { CategorySelect } from "@/components/category-select";
import { isContentCategory } from "@/lib/categories";

export function AddBulkMediaForm() {
  const [pending, startTransition] = useTransition();
  const [summary, setSummary] = useState<string | null>(null);
  const [summaryOk, setSummaryOk] = useState(true);
  const [failedLines, setFailedLines] = useState<
    { line: string; message: string }[] | null
  >(null);

  return (
    <form
      className="mt-10 flex flex-col gap-4 border-t border-border pt-10"
      action={async (formData) => {
        setSummary(null);
        setSummaryOk(true);
        setFailedLines(null);
        const block = (formData.get("urls") as string) ?? "";
        const catRaw = formData.get("category") as string;
        const category: ContentCategory = isContentCategory(catRaw)
          ? catRaw
          : "boxing";
        startTransition(async () => {
          const result = await createMediaBulk(block, category);
          if (!result.ok) {
            setSummaryOk(false);
            setSummary(result.message);
            setFailedLines(null);
            return;
          }
          setSummaryOk(true);
          const parts = [
            `${result.saved} new`,
            `${result.updated} updated`,
            `${result.skipped} skipped (empty or # comments)`,
          ];
          setSummary(parts.join(" · "));
          setFailedLines(result.failed.length > 0 ? result.failed : null);
        });
      }}
    >
      <h2 className="text-lg font-semibold tracking-tight">Bulk import</h2>
      <p className="text-sm text-ink-muted">
        One link or shortcode per line (sheet-style{" "}
        <code className="rounded border border-border bg-brand-subtle px-1">
          {"//instagram.com/…"}
        </code>{" "}
        is OK). Tag the discipline per line with{" "}
        <code className="rounded border border-border bg-brand-subtle px-1">
          muay thai:
        </code>
        ,{" "}
        <code className="rounded border border-border bg-brand-subtle px-1">
          boxing:
        </code>
        ,{" "}
        <code className="rounded border border-border bg-brand-subtle px-1">
          bjj:
        </code>{" "}
        before the URL, or{" "}
        <code className="rounded border border-border bg-brand-subtle px-1">
          [mma]
        </code>
        , or after the link:{" "}
        <code className="rounded border border-border bg-brand-subtle px-1">
          https://… | mobility
        </code>
        . Lines without a tag use the default category below. Comment lines
        start with{" "}
        <code className="rounded border border-border bg-brand-subtle px-1">
          #
        </code>
        .
      </p>
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-ink-muted">
          Default category (lines with no tag)
        </span>
        <CategorySelect id="bulk-category" />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-ink-muted">URLs</span>
        <textarea
          name="urls"
          required
          rows={12}
          disabled={pending}
          placeholder={`mma: https://www.youtube.com/watch?v=…\n[kickboxing] https://www.instagram.com/reel/…\nwrestling: dNpGKsNYu08\n# comment\nhttps://…  (uses default category)`}
          className="rounded-lg border border-border bg-canvas-elevated px-3 py-2 font-mono text-xs text-ink"
        />
      </label>
      {summary ? (
        <p
          className={
            summaryOk ? "text-sm text-ink" : "text-sm text-brand"
          }
          role="status"
        >
          {summary}
        </p>
      ) : null}
      {failedLines?.length ? (
        <div className="rounded-lg border border-border bg-brand-subtle p-3 text-sm">
          <p className="font-medium text-brand">
            {failedLines.length} line{failedLines.length === 1 ? "" : "s"} could
            not be imported:
          </p>
          <ul className="mt-2 max-h-40 list-inside list-disc space-y-1 overflow-y-auto text-ink-muted">
            {failedLines.map((f, i) => (
              <li key={i}>
                <span className="font-mono text-xs break-all">{f.line}</span> —{" "}
                {f.message}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-hover disabled:opacity-60"
      >
        {pending ? "Importing…" : "Import all lines"}
      </button>
    </form>
  );
}
