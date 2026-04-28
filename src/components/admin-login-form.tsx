"use client";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function AdminLoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <form
      className="mt-8 flex flex-col gap-4"
      action={async (formData) => {
        setError(null);
        setPending(true);
        const email = formData.get("email") as string;
        const password = formData.get("password") as string;
        const result = await signIn("credentials", {
          email,
          password,
          redirect: false,
        });
        setPending(false);
        if (result?.error) {
          setError("Invalid email or password.");
          return;
        }
        router.push("/admin");
        router.refresh();
      }}
    >
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-ink-muted">Email</span>
        <input
          name="email"
          type="email"
          autoComplete="username"
          required
          className="rounded-lg border border-border bg-canvas-elevated px-3 py-2 text-ink"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-ink-muted">Password</span>
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="rounded-lg border border-border bg-canvas-elevated px-3 py-2 text-ink"
        />
      </label>
      {error ? (
        <p className="text-sm text-brand" role="alert">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="mt-2 rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-hover disabled:opacity-60"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
