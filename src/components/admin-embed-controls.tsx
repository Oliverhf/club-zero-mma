"use client";

import type { EmbedHealth } from "@prisma/client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  recheckEmbedHealthForMedia,
  runEmbedHealthScan,
  runEmbedHealthScanPending,
  unpublishUnavailableEmbeds,
} from "@/actions/embed-health";

const HEALTH_LABEL: Record<EmbedHealth, string> = {
  pending: "Embed: not checked yet",
  ok: "Embed: available",
  unavailable: "Embed: unavailable (hidden on public site)",
};

export function AdminEmbedScanBar() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);

  return (
    <div className="rounded-lg border border-border bg-brand-subtle/60 px-4 py-3 text-sm">
      <p className="text-ink">
        Automatically hide clips whose YouTube / Instagram embeds look dead.
        Checks are best-effort (Instagram can be rate-limited). Schedule{" "}
        <code className="text-xs">GET /api/cron/check-embeds</code> with{" "}
        <code className="text-xs">CRON_SECRET</code> (see README).
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={pending}
          onClick={() => {
            setMsg(null);
            start(async () => {
              const r = await runEmbedHealthScan(40);
              setMsg(
                `Next 40 (oldest check first): checked ${r.checked} · ${r.stillOk} OK · ${r.nowUnavailable} now hidden · ${r.inconclusive} inconclusive`,
              );
              router.refresh();
            });
          }}
          className="rounded-lg border border-border bg-canvas-elevated px-3 py-1.5 text-xs font-medium text-ink hover:bg-brand-subtle disabled:opacity-60"
        >
          {pending ? "Working…" : "Check next 40 (rotation)"}
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => {
            setMsg(null);
            start(async () => {
              const r = await runEmbedHealthScanPending(40);
              setMsg(
                `Pending only: checked ${r.checked} · ${r.stillOk} OK · ${r.nowUnavailable} now hidden · ${r.inconclusive} inconclusive`,
              );
              router.refresh();
            });
          }}
          className="rounded-lg border border-border bg-canvas-elevated px-3 py-1.5 text-xs font-medium text-ink hover:bg-brand-subtle disabled:opacity-60"
        >
          Check pending only (40)
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => {
            if (
              !confirm(
                "Unpublish every clip marked embed unavailable? They stay in the list as drafts.",
              )
            ) {
              return;
            }
            setMsg(null);
            start(async () => {
              const r = await unpublishUnavailableEmbeds();
              setMsg(
                r.ok
                  ? `Unpublished ${r.count} row(s) with unavailable embeds.`
                  : "Unauthorized.",
              );
              router.refresh();
            });
          }}
          className="rounded-lg border border-border bg-brand-subtle px-3 py-1.5 text-xs font-medium text-ink hover:bg-brand-subtle/80 disabled:opacity-60"
        >
          Unpublish all unavailable
        </button>
      </div>
      {msg ? (
        <p className="mt-2 text-xs text-ink-muted">{msg}</p>
      ) : null}
    </div>
  );
}

export function AdminEmbedRowActions({
  id,
  health,
  checkedAtIso,
  forceShowOnFeed,
}: {
  id: string;
  health: EmbedHealth;
  checkedAtIso: string | null;
  forceShowOnFeed: boolean;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();

  const checked =
    checkedAtIso != null
      ? new Date(checkedAtIso).toLocaleString(undefined, {
          dateStyle: "short",
          timeStyle: "short",
        })
      : null;

  const label =
    HEALTH_LABEL[health] +
    (health === "unavailable" && forceShowOnFeed
      ? " · forced visible on site"
      : "");

  return (
    <div className="flex flex-col items-end gap-1">
      <p className="max-w-[14rem] text-right text-xs text-ink-muted">{label}</p>
      {checked ? (
        <p className="text-right text-[10px] text-ink-muted/80">
          Checked {checked}
        </p>
      ) : null}
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          start(async () => {
            const r = await recheckEmbedHealthForMedia(id);
            if (r.inconclusive) {
              alert(
                "Could not verify this embed (network or rate limit). Try again later.",
              );
            }
            router.refresh();
          });
        }}
        className="rounded-lg border border-border bg-canvas-elevated px-2 py-1 text-xs font-medium text-ink hover:bg-brand-subtle disabled:opacity-60"
      >
        {pending ? "Checking…" : "Re-check embed"}
      </button>
    </div>
  );
}
