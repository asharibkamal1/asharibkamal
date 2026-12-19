"use client";

import Link from "next/link";
import { Home, RotateCcw } from "lucide-react";

/**
 * The "500" screen. Never shows the real error: in production Next.js replaces server error
 * messages with a generic one plus a reference code (digest) that matches the admin error log.
 */
export function ErrorView({ error, retry, homeHref = "/" }: { error: unknown; retry?: () => void; homeHref?: string }) {
  const digest = error && typeof error === "object" && "digest" in error ? String((error as { digest?: string }).digest ?? "") : "";
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center px-4 py-28 text-center">
      <p className="text-gradient text-7xl font-extrabold">500</p>
      <h1 className="mt-4 text-2xl font-bold">Something went wrong on my side</h1>
      <p className="mt-2 text-muted">
        Sorry about that. The error has been logged and I&apos;ll look into it. Please try again in a moment.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {retry && (
          <button
            onClick={() => retry()}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-brand px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-2/25 transition hover:brightness-110"
          >
            <RotateCcw className="size-4" /> Try again
          </button>
        )}
        <Link
          href={homeHref}
          className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-5 py-2.5 text-sm font-semibold transition hover:border-brand-2/60"
        >
          <Home className="size-4" /> Back to home
        </Link>
      </div>
      {digest && <p className="mt-10 font-mono text-xs text-muted">Reference: {digest}</p>}
    </div>
  );
}
