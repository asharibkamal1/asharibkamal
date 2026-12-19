"use client";

import { ErrorView } from "@/shared/ui/error-view";

export default function AdminError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return <ErrorView error={error} retry={retry} homeHref="/" />;
}
