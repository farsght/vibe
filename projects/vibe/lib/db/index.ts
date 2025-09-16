import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import * as schema from "./schema";
import { logger } from "@/lib/logger";

// Create Neon SQL client from DATABASE_URL
const sql = neon(process.env.DATABASE_URL!);
export const sqlClient = sql;

// Drizzle DB instance bound to Neon HTTP driver with our schema
// Using `as any` to smooth over minor type signature differences across drizzle versions.
export const db = drizzle(sql as any, { schema });

export async function timedDb<T>(label: string, fn: () => Promise<T>): Promise<T> {
  const start = performance.now();
  try {
    const res = await fn();
    logger.info({ msg: `db:${label}`, durationMs: performance.now() - start });
    return res;
  } catch (err: any) {
    logger.error({ msg: `db:${label}:error`, err: err?.message });
    throw err;
  }
}

export { schema };