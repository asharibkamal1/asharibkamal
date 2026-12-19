import "server-only";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

/**
 * Database client (PostgreSQL via node-postgres).
 * - Production: the `db` container on the VPS (DATABASE_URL in /opt/asharibkamal/.env).
 * - Local development: `npm run db:dev` starts an embedded Postgres (PGlite) on port 5433,
 *   with DATABASE_URL set in .env.local.
 */
type Db = NodePgDatabase<typeof schema>;

const globalForDb = globalThis as unknown as { __db?: Db };

/** Shared database instance (one pool per process, reused across hot reloads in dev). */
export async function getDb(): Promise<Db> {
  if (!globalForDb.__db) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is not set. Locally, run `npm run db:dev` and see .env.example.");
    globalForDb.__db = drizzle(new Pool({ connectionString: url, max: 10 }), { schema });
  }
  return globalForDb.__db;
}

export { schema };
