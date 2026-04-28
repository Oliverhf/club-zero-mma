import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { persistStripeSubscription } from "@/lib/stripe-sync";
import { prisma } from "@/lib/prisma";
import { stripeClient } from "@/lib/stripe";

export const dynamic = "force-dynamic";

/** Stripe webhooks deliver raw POST bodies — do not wrap with JSON parsers. */

export async function POST(request: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!secret) {
    return NextResponse.json(
      { error: "Stripe webhook secret not configured." },
      { status: 501 },
    );
  }

  const sig = request.headers.get("stripe-signature");
  if (!sig) {
    return NextResponse.json(
      { error: "Missing stripe-signature header." },
      { status: 400 },
    );
  }

  const payload = await request.text();

  let event: Stripe.Event;
  try {
    const stripe = stripeClient();
    event = stripe.webhooks.constructEvent(payload, sig, secret);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Stripe signature verification failed";
    console.error("[stripe-webhook]", message);
    return NextResponse.json({ error: message }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        if (session.mode !== "subscription" || !session.subscription) {
          break;
        }
        const subId =
          typeof session.subscription === "string"
            ? session.subscription
            : session.subscription.id;
        const stripe = stripeClient();
        const sub = await stripe.subscriptions.retrieve(subId);
        await persistStripeSubscription(sub);
        break;
      }
      case "customer.subscription.updated":
      case "customer.subscription.created": {
        await persistStripeSubscription(
          event.data.object as Stripe.Subscription,
        );
        break;
      }
      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        await prisma.subscriber.updateMany({
          where: { stripeSubscriptionId: sub.id },
          data: {
            status: sub.status ?? "canceled",
            stripeSubscriptionId: null,
            currentPeriodEnd: null,
          },
        });
        break;
      }
      default:
        break;
    }
  } catch (e) {
    console.error("[stripe-webhook]", e);
    return NextResponse.json(
      { error: "Webhook handler failed." },
      { status: 500 },
    );
  }

  return NextResponse.json({ received: true });
}
