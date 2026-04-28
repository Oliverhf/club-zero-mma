import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Events",
  description:
    "Club Zero MMA — upcoming events, watch parties, and promotions we care about.",
};

export default function EventsPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-ink">Events</h1>
      <p className="mt-4 text-ink-muted">
        We&apos;ll list fights nights, open mats, watch parties, and promotions
        here soon. Want your event featured?{" "}
        <Link href="/sponsored-by" className="font-medium text-brand hover:underline">
          Partner with Club Zero
        </Link>{" "}
        or{" "}
        <Link href="/support" className="font-medium text-brand hover:underline">
          support the project
        </Link>
        .
      </p>
    </main>
  );
}
