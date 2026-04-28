import type { Metadata } from "next";
import Link from "next/link";
import { SPONSORS_LIST } from "@/data/sponsors";

export const metadata: Metadata = {
  title: "Sponsored by",
  description:
    "Partners backing Club Zero MMA—hero placements, feed slots, and more.",
};

export default function SponsoredByPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-wider text-brand">
        Partners
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink">
        Sponsored by
      </h1>
      <p className="mt-3 max-w-prose text-ink-muted">
        We pair with trainers, gyms, apparel labels, podcasts, and media brands
        that fit the MMA + combat arts community. Ask about bundles that mirror
        the{" "}
        <Link href="/" className="text-brand underline-offset-4 hover:underline">
          four display placements on the homepage
        </Link>{" "}
        (hero leaderboard + three in-feed placements) plus shout-outs here.
      </p>

      <ul className="mt-12 space-y-6">
        {SPONSORS_LIST.map((sponsor) => (
          <li
            key={sponsor.name}
            className="rounded-2xl border border-border bg-canvas-elevated p-6 shadow-sm"
          >
            <h2 className="text-xl font-semibold text-ink">
              {sponsor.href ? (
                <a
                  href={sponsor.href}
                  className="hover:text-brand"
                  target={sponsor.href.startsWith("http") ? "_blank" : undefined}
                  rel={
                    sponsor.href.startsWith("http")
                      ? "noopener noreferrer"
                      : undefined
                  }
                >
                  {sponsor.name}
                </a>
              ) : (
                sponsor.name
              )}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              {sponsor.description}
            </p>
          </li>
        ))}
      </ul>
    </main>
  );
}
