import type { Metadata } from "next";
import { Wrench } from "lucide-react";
import { getMaintenanceCached } from "@/modules/settings/repo";

export const metadata: Metadata = { title: "Back soon", robots: { index: false, follow: false } };

// Shown (with HTTP 503) by proxy.ts while the site is closed for maintenance.
export default async function MaintenancePage() {
  const { message } = await getMaintenanceCached();
  return (
    <main className="flex min-h-screen flex-1 flex-col items-center justify-center px-4 text-center">
      <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-gradient-brand text-white shadow-lg shadow-brand-2/30">
        <Wrench className="size-7" />
      </span>
      <h1 className="mt-6 text-3xl font-bold tracking-tight">Back soon</h1>
      <p className="mt-3 max-w-md text-muted">{message}</p>
      <p className="mt-8 text-sm text-muted">
        <span className="text-gradient font-semibold">Asharib Kamal</span> · asharibkamal.com
      </p>
    </main>
  );
}
