import { redirect } from "next/navigation";
import { getAdminSession } from "@/modules/admin/auth";
import { AuthCard } from "@/modules/admin/auth-card";
import { LoginForm } from "./login-form";

// Admin pages are per-request (behind a login), so instant-navigation validation does not apply.
export const instant = false;

export const metadata = { title: "Sign in" };

const errors: Record<string, string> = {
  expired: "That link is invalid, already used or expired. Request a new one.",
  limit: "Too many attempts. Try again in a few minutes.",
};

export default async function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  if (await getAdminSession()) redirect("/admin");
  const { error } = await searchParams;
  const message = typeof error === "string" ? errors[error] : undefined;
  return (
    <AuthCard title="Admin sign-in" subtitle="Enter your email and I'll send you a one-time sign-in link.">
      {message && <p className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-500">{message}</p>}
      <LoginForm />
    </AuthCard>
  );
}
