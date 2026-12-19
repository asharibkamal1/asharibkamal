import { NextResponse, type NextRequest } from "next/server";
import { getPool } from "@/db/pool";
import { adminSlug } from "@/modules/admin/paths";

// Runs before every page request (static files are excluded by the matcher below).
//  1. Secret admin path: /<ADMIN_PATH>/... is served by app/admin/*, and /admin itself returns 404.
//  2. Maintenance "closed" mode: visitors get the maintenance page with HTTP 503 (search engines
//     treat that as temporary). The admin, health check and webhooks keep working.
// Every admin page and Server Action still checks the session itself — this file is not the lock.

let maintenanceCache: { closed: boolean; at: number } = { closed: false, at: 0 };

async function siteClosed() {
  if (Date.now() - maintenanceCache.at < 5000) return maintenanceCache.closed;
  let closed = false;
  try {
    const { rows } = await getPool().query<{ mode: string }>("SELECT value->>'mode' AS mode FROM settings WHERE key = 'maintenance'");
    closed = rows[0]?.mode === "closed";
  } catch {
    closed = maintenanceCache.closed; // database hiccup: keep the last known state
  }
  maintenanceCache = { closed, at: Date.now() };
  return closed;
}

const notFound = (req: NextRequest) => NextResponse.rewrite(new URL("/__not-found", req.url), { status: 404 });

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const slug = adminSlug();

  // --- Admin ---
  if (slug !== "admin") {
    if (pathname === "/admin" || pathname.startsWith("/admin/")) return notFound(req);
    if (pathname === `/${slug}` || pathname.startsWith(`/${slug}/`)) {
      const url = req.nextUrl.clone();
      url.pathname = `/admin${pathname.slice(slug.length + 1)}`;
      return NextResponse.rewrite(url);
    }
  } else if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return NextResponse.next();
  }

  // --- Maintenance ---
  if (pathname === "/maintenance") return NextResponse.next();
  if (await siteClosed()) {
    const res = NextResponse.rewrite(new URL("/maintenance", req.url), { status: 503 });
    res.headers.set("Retry-After", "3600");
    res.headers.set("Cache-Control", "no-store");
    return res;
  }
  return NextResponse.next();
}

export const config = {
  // Skip static assets, health check and webhooks.
  matcher: ["/((?!_next/|api/health|api/webhooks/|favicon|icon|apple-icon|robots.txt|sitemap.xml|.*\\.(?:png|jpg|jpeg|svg|webp|ico|pdf|txt|xml|js|css|woff2?)$).*)"],
};
