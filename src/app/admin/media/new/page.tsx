import Link from "next/link";
import { AddBulkMediaForm } from "@/components/add-bulk-media-form";
import { AddMediaForm } from "@/components/add-media-form";

export default function NewMediaPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <Link
        href="/admin"
        className="text-sm text-ink-muted underline underline-offset-4 hover:text-ink"
      >
        ← Back
      </Link>
      <h1 className="mt-6 text-2xl font-semibold tracking-tight">Add media</h1>
      <p className="mt-2 text-sm text-ink-muted">
        Discipline dropdown matches your sheet: Boxing, Wrestling, BJJ,
        Kickboxing, Muay Thai, MMA, Taekwondo, Karaté, Mobility, SNC. Paste{" "}
        <code className="text-xs">{"//instagram.com/…"}</code> links as-is
        (they are normalized). Bulk lines can tag per row (
        <code className="text-xs">Muay Thai:</code>,{" "}
        <code className="text-xs">[BOXING]</code>,{" "}
        <code className="text-xs">| mma</code>
        ).
      </p>
      <AddMediaForm />
      <AddBulkMediaForm />
    </main>
  );
}

