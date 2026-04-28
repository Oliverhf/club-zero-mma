import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AdminLoginForm } from "@/components/admin-login-form";

export default async function AdminLoginPage() {
  const session = await auth();
  if (session?.user) {
    redirect("/admin");
  }

  return (
    <main className="mx-auto flex min-h-[60vh] max-w-md flex-col justify-center px-4 py-16 sm:px-6">
      <h1 className="text-xl font-semibold tracking-tight">Admin sign in</h1>
      <p className="mt-2 text-sm text-ink-muted">
        Credentials come from{" "}
        <code className="rounded border border-border bg-brand-subtle px-1">
          ADMIN_EMAIL
        </code>{" "}
        and{" "}
        <code className="rounded border border-border bg-brand-subtle px-1">
          ADMIN_PASSWORD
        </code>
        . Use a strong password in production.
      </p>
      <AdminLoginForm />
    </main>
  );
}
