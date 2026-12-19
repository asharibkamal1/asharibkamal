import { Pool } from "pg";

// One shared connection pool per process. Kept free of "server-only" so proxy.ts and
// instrumentation.ts (which run outside React's server environment) can use it too.
const g = globalThis as unknown as { __pgPool?: Pool };

export function getPool(): Pool {
  if (!g.__pgPool) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is not set. Locally, run `npm run db:dev` and see .env.example.");
    g.__pgPool = new Pool({ connectionString: url, max: 10, connectionTimeoutMillis: 5000 });
    // An idle client erroring (e.g. database restart) must not crash the process.
    g.__pgPool.on("error", (err) => console.error("[db] idle client error", err.message));
  }
  return g.__pgPool;
}
