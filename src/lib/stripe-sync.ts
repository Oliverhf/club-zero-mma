import type Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { stripeClient } from "@/lib/stripe";

async function resolveEmail(customerId: string): Promise<string | null> {
  const stripe = stripeClient();
  const customer = await stripe.customers.retrieve(customerId);
  if (
    typeof customer !== "object" ||
    ("deleted" in customer && customer.deleted === true)
  ) {
    return null;
  }
  return customer.email?.trim() ?? null;
}

/** Persist subscription state — webhooks invoke this after Checkout or subscription lifecycle events. */
export async function persistStripeSubscription(sub: Stripe.Subscription) {
  const customerId =
    typeof sub.customer === "string"
      ? sub.customer
      : (sub.customer?.id ?? null);

  if (!customerId) return;

  const email =
    sub.metadata?.subscriber_email ?? (await resolveEmail(customerId));

  const periodEndUnix = sub.current_period_end ?? 0;
  const currentPeriodEnd =
    periodEndUnix > 0 ? new Date(periodEndUnix * 1000) : null;

  if (!email) {
    console.warn(
      `[stripe-sync] no email for Stripe customer ${customerId}; skipping`,
    );
    return;
  }

  await prisma.subscriber.upsert({
    where: { stripeCustomerId: customerId },
    create: {
      email,
      stripeCustomerId: customerId,
      stripeSubscriptionId: sub.id,
      status: sub.status,
      currentPeriodEnd,
    },
    update: {
      email,
      stripeSubscriptionId: sub.id,
      status: sub.status,
      currentPeriodEnd,
    },
  });
}
