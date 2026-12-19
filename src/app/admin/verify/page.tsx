import { LogIn } from "lucide-react";
import { verifyLogin } from "@/modules/admin/auth-actions";
import { AuthCard } from "@/modules/admin/auth-card";
import { SubmitButton } from "@/modules/admin/form-controls";

// Admin pages are per-request (behind a login), so instant-navigation validation does not apply.
export const instant = false;

export const metadata = { title: "Confirm sign-in" };

// The emailed link lands here. Signing in needs this button (a POST), so link scanners in
// email clients can't use up the one-time token by opening the URL.
export default async function VerifyPage({ searchParams }: PageProps<"/admin/verify">) {
  const { token } = await searchParams;
  return (
    <AuthCard title="Confirm sign-in" subtitle="Press the button to finish signing in on this device.">
      <form action={verifyLogin}>
        <input type="hidden" name="token" value={typeof token === "string" ? token : ""} />
        <SubmitButton>
          <LogIn className="size-4" /> Sign in to admin
        </SubmitButton>
      </form>
    </AuthCard>
  );
}
