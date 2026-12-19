// The admin lives at a secret path set by ADMIN_PATH (e.g. "manage-k7q2x9"), so bots and scanners
// can't find the login page. Internally the routes are still app/admin/*: proxy.ts rewrites the
// secret path to /admin and answers 404 for /admin itself. No "server-only": proxy.ts uses this.

export function adminSlug() {
  const slug = (process.env.ADMIN_PATH || "admin").trim().replace(/^\/+|\/+$/g, "");
  return /^[A-Za-z0-9_-]{1,64}$/.test(slug) ? slug : "admin";
}

/** Public URL path of an admin page, e.g. adminHref("/posts") → "/manage-k7q2x9/posts". */
export function adminHref(path = "") {
  return `/${adminSlug()}${path}`;
}
