import type { Metadata } from "next";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin" },
  robots: { index: false, follow: false },
};

/** Admin area: no public header/footer. Everything here reads the session cookie, so it streams behind Suspense. */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 items-center justify-center py-32 text-muted">
          <Loader2 className="size-5 animate-spin" />
        </div>
      }
    >
      {children}
    </Suspense>
  );
}
