import { sqlClient } from "./index";

export type LogEntry = {
  id?: string;
  level: "info" | "error";
  msg: string;
  meta?: Record<string, any> | null;
  duration_ms?: number | null;
  created_at?: string;
};

export const logRepo = {
  // Inserts a log entry into Neon. Returns the inserted row id.
  async insert(entry: LogEntry): Promise<{ id: string }> {
    const id = crypto.randomUUID();
    const metaJson = entry.meta ? JSON.stringify(entry.meta) : null;
    const duration = entry.duration_ms ?? null;
    await sqlClient`
      insert into logs (id, level, msg, meta, duration_ms)
      values (${id}, ${entry.level}, ${entry.msg}, ${metaJson}, ${duration})
    `;
    return { id };
  },

  async bulkInsert(entries: LogEntry[]): Promise<number> {
    if (!entries.length) return 0;
    // Neon supports parameterized bulk insert via VALUES
    const rows = entries.map((e) => [
      crypto.randomUUID(),
      e.level,
      e.msg,
      e.meta ? JSON.stringify(e.meta) : null,
      e.duration_ms ?? null
    ]);
    // columns order: id, level, msg, meta, duration_ms
    await sqlClient`
      insert into logs (id, level, msg, meta, duration_ms)
      select * from unnest(
        ${rows.map((r) => r[0])}::uuid[],
        ${rows.map((r) => r[1])}::text[],
        ${rows.map((r) => r[2])}::text[],
        ${rows.map((r) => r[3])}::jsonb[],
        ${rows.map((r) => r[4])}::int[]
      ) as t(id, level, msg, meta, duration_ms)
    `;
    return entries.length;
  },

  async recent(limit = 50): Promise<LogEntry[]> {
    const rows = await sqlClient`select id, level, msg, meta, duration_ms, created_at from logs order by created_at desc limit ${limit}` as any;
    return rows.map((r: any) => ({
      id: r.id,
      level: r.level,
      msg: r.msg,
      meta: r.meta ?? null,
      duration_ms: r.duration_ms ?? null,
      created_at: r.created_at
    }));
  }
};