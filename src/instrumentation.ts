import type { Instrumentation } from "next";

// Next.js calls this for every uncaught server error (pages, Server Actions, route handlers, proxy).
// We save it with the URL, the user and the stack trace; read them in the admin under "Errors".
export const onRequestError: Instrumentation.onRequestError = async (error, request, context) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { logError, userFromCookieHeader } = await import("@/modules/ops/errors");
  const h = request.headers as Record<string, string | string[] | undefined>;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  await logError({
    source: `${context.routeType}:${context.routePath}`,
    error,
    url: request.path,
    method: request.method,
    user: await userFromCookieHeader(one(h.cookie)),
    ip: one(h["x-forwarded-for"])?.split(",")[0]?.trim(),
  });
};
