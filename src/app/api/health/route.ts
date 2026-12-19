import { getPool } from "@/db/pool";

// Uptime check: 200 "ok" when the app and its database answer, 503 otherwise. Reveals nothing else.
export async function GET() {
  try {
    await getPool().query("SELECT 1");
    return new Response("ok", { headers: { "Cache-Control": "no-store", "Content-Type": "text/plain" } });
  } catch {
    return new Response("unavailable", { status: 503, headers: { "Cache-Control": "no-store", "Content-Type": "text/plain" } });
  }
}
