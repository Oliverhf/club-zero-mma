import { NextResponse } from "next/server";
import { getSiteBaseUrl } from "@/lib/site-url";
import { stripeClient, stripeReady } from "@/lib/stripe";

export const dynamic = "force-dynamic";

export async function POST() {
  if (!stripeReady()) {
    return NextResponse.json(
      { error: "Stripe is not configured." },
      { status: 501 },
    );
  }
  const priceId = process.env.STRIPE_PRICE_SUPPORT_DONATION?.trim();
  if (!priceId) {
    return NextResponse.json(
      { error: "STRIPE_PRICE_SUPPORT_DONATION is not set." },
      { status: 501 },
    );
  }

  const baseUrl = getSiteBaseUrl();
  const stripe = stripeClient();
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: [{ price: priceId, quantity: 1 }],
    allow_promotion_codes: true,
    metadata: { app: "club-zero-mma", product: "support_donation" },
    payment_intent_data: {
      metadata: { app: "club-zero-mma", product: "support_donation" },
    },
    success_url: `${baseUrl}/support?thanks=1&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${baseUrl}/support`,
  });

  const url = session.url;
  if (!url) {
    return NextResponse.json(
      { error: "No Checkout URL returned from Stripe." },
      { status: 500 },
    );
  }

  return NextResponse.redirect(url, 303);
}
