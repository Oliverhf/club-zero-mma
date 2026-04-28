import Image from "next/image";
import Link from "next/link";

export function MarketingHero() {
  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-brand-subtle/35">
      <div className="relative aspect-[21/7] w-full min-h-[140px] max-h-[220px] sm:aspect-[21/6] sm:max-h-[260px] md:max-h-[300px]">
        <Image
          src="/marketing/hero-banner.svg"
          alt=""
          fill
          priority
          sizes="(max-width: 768px) 100vw, min(72rem, 100vw)"
          className="object-cover object-center"
        />
      </div>

      <div className="p-6 sm:p-8">
        <p className="mt-3 max-w-2xl text-ink-muted sm:text-lg">
          Curated MMA and combat-sports clips—filter by discipline, join live
          moments, support the project, and keep fewer tabs open.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/events"
            className="inline-flex items-center rounded-lg border border-border bg-canvas-elevated px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-brand-subtle"
          >
            Events
          </Link>
          <Link
            href="/membership"
            className="inline-flex items-center rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-brand-hover"
          >
            Become a member
          </Link>
          <Link
            href="/support"
            className="inline-flex items-center rounded-lg border border-border bg-canvas-elevated px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-brand-subtle"
          >
            Support the project
          </Link>
          <Link
            href="/sponsored-by"
            className="inline-flex items-center rounded-lg px-4 py-2 text-sm font-medium text-brand underline-offset-4 hover:underline"
          >
            Sponsored by
          </Link>
        </div>
        {/*
        <div className="mt-8">
          <AdSlot placement="hero" label="Advertising — hero placement" />
        </div>
        */}
      </div>
    </section>
  );
}
