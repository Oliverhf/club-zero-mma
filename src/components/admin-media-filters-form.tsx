import Link from "next/link";
import type { AdminMediaFilters } from "@/lib/media-queries";

export function AdminMediaFiltersForm({
  current,
}: {
  current: AdminMediaFilters;
}) {
  return (
    <form
      action="/admin"
      method="get"
      className="mt-4 flex flex-wrap items-end gap-3 rounded-lg border border-border bg-brand-subtle/60 px-3 py-3"
    >
      <label className="flex flex-col gap-1 text-xs text-ink-muted">
        Publish
        <select
          name="publish"
          defaultValue={current.publish ?? "all"}
          className="rounded-md border border-border bg-canvas-elevated px-2 py-1.5 text-sm text-ink"
        >
          <option value="all">All</option>
          <option value="published">Published</option>
          <option value="draft">Unpublished</option>
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs text-ink-muted">
        Embed
        <select
          name="embed"
          defaultValue={current.embed ?? "all"}
          className="rounded-md border border-border bg-canvas-elevated px-2 py-1.5 text-sm text-ink"
        >
          <option value="all">All</option>
          <option value="pending">Pending</option>
          <option value="ok">OK</option>
          <option value="unavailable">Unavailable</option>
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs text-ink-muted">
        Platform
        <select
          name="platform"
          defaultValue={current.platform ?? "all"}
          className="rounded-md border border-border bg-canvas-elevated px-2 py-1.5 text-sm text-ink"
        >
          <option value="all">All</option>
          <option value="youtube">YouTube</option>
          <option value="instagram">Instagram</option>
        </select>
      </label>
      <button
        type="submit"
        className="rounded-lg border border-border bg-canvas-elevated px-3 py-1.5 text-sm font-medium text-ink hover:bg-brand-subtle"
      >
        Filter
      </button>
      <Link
        href="/admin"
        className="text-sm text-ink-muted underline underline-offset-4 hover:text-ink"
      >
        Reset
      </Link>
    </form>
  );
}
