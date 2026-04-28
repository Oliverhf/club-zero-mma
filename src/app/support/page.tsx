import type { Metadata } from "next";
import Link from "next/link";
import { SupportCheckoutForm } from "@/components/marketing/stripe-checkout-forms";

export const metadata: Metadata = {
  title: "Support",
  description: "One-time support for Club Zero via Stripe Checkout.",
};

export default async function SupportPage({
  searchParams,
}: {
  searchParams: Promise<{ thanks?: string }>;
}) {
  const sp = await searchParams;
  const thanks = sp.thanks === "1";

  return (
    <main className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-wider text-brand">
        Community
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink">
        Support the project
      </h1>
      <p className="mt-3 text-ink-muted">
        Not ready for a subscription? Send a one-off contribution through Stripe
        Checkout. We use it for hosting, metadata cleanup, and editorial time.
      </p>

      {thanks ? (
        <p
          className="mt-8 rounded-lg border border-border bg-brand-subtle/60 px-4 py-3 text-sm text-ink"
          role="status"
        >
          Thank you—Stripe will email a receipt for your support.
        </p>
      ) : null}

      <div className="mt-10">
        <SupportCheckoutForm />
      </div>

      <p className="mt-10 text-sm text-ink-muted">
        Want recurring perks?{" "}
        <Link href="/membership" className="font-medium text-brand hover:underline">
          View membership options
        </Link>
      </p>
    </main>
  );
}
