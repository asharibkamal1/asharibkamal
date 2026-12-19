import "server-only";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { getPool } from "./pool";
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
  if (!globalForDb.__db) globalForDb.__db = drizzle(getPool(), { schema });
  return globalForDb.__db;
}

export { schema };
