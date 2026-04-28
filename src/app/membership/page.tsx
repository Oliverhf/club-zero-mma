import type { Metadata } from "next";
import Link from "next/link";
import { MembershipCheckoutForm } from "@/components/marketing/stripe-checkout-forms";

export const metadata: Metadata = {
  title: "Membership",
  description:
    "Support Club Zero with a recurring membership—processed securely with Stripe Billing.",
};

export default async function MembershipPage({
  searchParams,
}: {
  searchParams: Promise<{ thanks?: string }>;
}) {
  const thanks = (await searchParams).thanks === "1";

  return (
    <main className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-wider text-brand">
        Billing
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink">
        Club Zero membership
      </h1>
      <p className="mt-3 text-ink-muted">
        Help keep the feed curated and the lights on. Subscriptions are billed
        through{" "}
        <a
          href="https://stripe.com"
          className="font-medium text-brand underline-offset-2 hover:underline"
          target="_blank"
          rel="noreferrer"
        >
          Stripe
        </a>
        —cancel anytime via the billing link Stripe emails you.
      </p>
      <ul className="mt-6 list-inside list-disc space-y-2 text-sm text-ink-muted">
        <li>Early access to new formats as they ship</li>
        <li>Hosting, rights cleanup, moderation, and infra</li>
        <li>Member perks we layer in over time (coming soon)</li>
      </ul>

      {thanks ? (
        <p
          className="mt-8 rounded-lg border border-border bg-brand-subtle/60 px-4 py-3 text-sm text-ink"
          role="status"
        >
          Thanks—Stripe will email your receipt. Webhooks keep subscription
          status synced in our database for future member-only features.
        </p>
      ) : null}

      <div className="mt-10">
        <MembershipCheckoutForm />
      </div>

      <p className="mt-10 text-xs text-ink-muted">
        Want brand placement instead?{" "}
        <Link href="/sponsored-by" className="text-brand hover:underline">
          See sponsor opportunities
        </Link>
        .
      </p>
    </main>
  );
}
