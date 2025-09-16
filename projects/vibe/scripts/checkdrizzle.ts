#!/usr/bin/env tsx
/**
 * Drizzle connectivity and query check for Neon + Upstash setup.
 * - Loads DATABASE_URL from env
 * - Instantiates drizzle with neon-serverless
 * - Runs simple selects against our schema tables using drizzle.query API
 * - Prints a compact report to stdout
 *
 * Usage:
 *   pnpm tsx scripts/checkdrizzle.ts
 */

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import * as schema from "@/lib/db/schema";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("Missing DATABASE_URL in environment. Set it in .env.local or export before running.");
    process.exit(1);
  }

  const sql = neon(url);
  // Cast any to tolerate minor typing mismatches across drizzle versions
  const db = drizzle(sql as any, { schema });

  const result: Record<string, any> = {
    envOk: true,
    tables: {},
    samples: {}
  };

  // Tables to check
  const checks = [
    { key: "locations", q: () => db.query.locations.findMany({ columns: { code: true, name: true } }) },
    { key: "genders", q: () => db.query.genders.findMany({ columns: { key: true } }) },
    { key: "interests", q: () => db.query.interests.findMany({ columns: { id: true, name: true } }) },
    { key: "languages", q: () => db.query.languages.findMany({ columns: { code: true, name: true } }) }
  ] as const;

  for (const c of checks) {
    try {
      const rows = await c.q();
      result.tables[c.key] = { ok: true, count: rows.length };
      // include a small sample
      result.samples[c.key] = rows.slice(0, 5);
    } catch (err: any) {
      result.tables[c.key] = { ok: false, error: err?.message || String(err) };
    }
  }

  // Print report
  // eslint-disable-next-line no-console
  console.log(JSON.stringify({ ok: true, drizzle: result }, null, 2));
}

main().catch((e) => {
  console.error("Drizzle check failed:", e?.message || e);
  process.exit(1);