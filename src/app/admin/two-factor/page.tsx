import { redirect } from "next/navigation";
import QRCode from "qrcode";
import { getPendingSession } from "@/modules/admin/auth";
import { AuthCard } from "@/modules/admin/auth-card";
import { getMfa, pendingEnrollmentSecret } from "@/modules/admin/mfa";
import { adminHref } from "@/modules/admin/paths";
import { otpauthUri } from "@/modules/admin/totp";
import { TwoFactorForm } from "@/modules/admin/two-factor-form";

// Admin pages are per-request (behind a login), so instant-navigation validation does not apply.
export const instant = false;

export const metadata = { title: "Two-factor sign-in" };

export default async function TwoFactorPage() {
  const pending = await getPendingSession();
  if (!pending) redirect(`${adminHref("/login")}?error=expired`);

  const mfa = await getMfa(pending.email);
  if (mfa?.enabled) {
    return (
      <AuthCard title="Enter your code" subtitle="Open your authenticator app and enter the 6-digit code for asharibkamal.com.">
        <TwoFactorForm mode="verify" />
      </AuthCard>
    );
  }

  const secret = (await pendingEnrollmentSecret(pending.email))!;
  const qrSvg = await QRCode.toString(otpauthUri(secret, pending.email), { type: "svg", margin: 1, width: 200, color: { dark: "#000000", light: "#ffffff" } });
  return (
    <AuthCard title="Set up two-factor sign-in" subtitle="One-time setup. From now on, signing in needs your email link and a code from your phone.">
      <ol className="mb-5 list-decimal space-y-2 pl-5 text-sm text-muted">
        <li>Install an authenticator app (Google Authenticator, Microsoft Authenticator or 1Password).</li>
        <li>Scan this QR code with it:</li>
      </ol>
      <div className="mx-auto mb-3 w-fit rounded-lg bg-white p-2" dangerouslySetInnerHTML={{ __html: qrSvg }} />
      <details className="mb-5 text-xs text-muted">
        <summary className="cursor-pointer">Can&apos;t scan? Enter this key instead</summary>
        <code className="mt-2 block select-all break-all rounded bg-surface-2 p-2 font-mono text-foreground">{secret.match(/.{1,4}/g)?.join(" ")}</code>
      </details>
      <p className="mb-3 text-sm text-muted">3. Enter the 6-digit code the app shows:</p>
      <TwoFactorForm mode="enroll" />
    </AuthCard>
  );
}
