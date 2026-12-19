"use client";

import "./globals.css";
import { ErrorView } from "@/shared/ui/error-view";

// Last resort: replaces the root layout when even that fails, so it brings its own <html>/<body>.
export default function GlobalError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <html lang="en" data-theme="dark">
      <body className="flex min-h-screen flex-col items-center justify-center bg-background font-sans text-foreground antialiased">
        <title>Something went wrong — Asharib Kamal</title>
        <ErrorView error={error} retry={retry} />
      </body>
    </html>
  );
}
