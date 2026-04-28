import { cn } from "@/lib/cn";

/** Reserved display areas for programmatic ads or sponsor banners — swap body for AdSense/snippet injection when ready. */
export function AdSlot({
  placement,
  label,
  className,
}: {
  placement: string;
  label?: string;
  className?: string;
}) {
  return (
    <aside
      data-ad-placement={placement}
      aria-label={label ?? "Advertisement"}
      className={cn(
        "flex min-h-[5.5rem] w-full flex-col overflow-hidden rounded-xl border border-dashed border-border bg-canvas-elevated/90 text-center shadow-sm md:min-h-[6.25rem]",
        className,
      )}
    >
      <span className="flex flex-1 items-center justify-center px-4 py-6">
        <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted/80">
          {label ?? `${placement} advertisement`}
        </span>
      </span>
    </aside>
  );
}
