import {
  membershipCheckoutConfigured,
  supportDonationConfigured,
} from "@/lib/stripe";

export function MembershipCheckoutForm() {
  const ok = membershipCheckoutConfigured();
  return (
    <div className="space-y-3">
      <form action="/api/stripe/checkout/membership" method="POST">
        <button
          type="submit"
          disabled={!ok}
          className="inline-flex w-full justify-center rounded-lg bg-brand px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-55 sm:w-auto sm:min-w-[12rem]"
        >
          Start membership checkout
        </button>
      </form>
      {!ok ? (
        <p className="max-w-xl text-sm text-ink-muted">
          Checkout is unavailable until STRIPE_SECRET_KEY and
          STRIPE_PRICE_MEMBERSHIP are configured (see `.env.example`).
        </p>
      ) : null}
    </div>
  );
}

export function SupportCheckoutForm() {
  const ok = supportDonationConfigured();
  return (
    <div className="space-y-3">
      <form action="/api/stripe/checkout/support" method="POST">
        <button
          type="submit"
          disabled={!ok}
          className="inline-flex w-full justify-center rounded-lg bg-brand px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-55 sm:w-auto sm:min-w-[12rem]"
        >
          Contribute with Stripe Checkout
        </button>
      </form>
      {!ok ? (
        <p className="max-w-xl text-sm text-ink-muted">
          Donations are unavailable until STRIPE_SECRET_KEY and
          STRIPE_PRICE_SUPPORT_DONATION are configured (see `.env.example`).
        </p>
      ) : null}
    </div>
  );
}
