import Stripe from "stripe";

/**
 * Singleton Stripe client. Requires STRIPE_SECRET_KEY in production —
 * Checkout and webhook handlers check this separately.
 */
function getStripeOptional(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) return null;
  return new Stripe(key, {
    typescript: true,
  });
}

export function stripeClient(): Stripe {
  const stripe = getStripeOptional();
  if (!stripe) {
    throw new Error("STRIPE_SECRET_KEY is not configured.");
  }
  return stripe;
}

export function stripeReady(): boolean {
  return !!process.env.STRIPE_SECRET_KEY?.trim();
}

export function membershipCheckoutConfigured(): boolean {
  return (
    stripeReady() && !!process.env.STRIPE_PRICE_MEMBERSHIP?.trim()
  );
}

export function supportDonationConfigured(): boolean {
  return (
    stripeReady() && !!process.env.STRIPE_PRICE_SUPPORT_DONATION?.trim()
  );
}
