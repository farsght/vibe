import { logRepo } from "@/lib/db/logRepo";

export type LogPayload = Record<string, any> & { msg: string };

function now() {
  return typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
}

async function persist(level: "info" | "error", payload: LogPayload, durationMs?: number) {
  try {
    const { msg, ...meta } = payload;
    await logRepo.insert({
      level,
      msg,
      meta: Object.keys(meta).length ? meta : null,
      duration_ms: typeof durationMs === "number" ? Math.round(durationMs) : null
    });
  } catch (e) {
    // Avoid crashing app on logging failures; still print to console.
  }
}

const emit = (level: "info" | "error", payload: LogPayload) => {
  const entry = { level, time: new Date().toISOString(), ...payload };
  // eslint-disable-next-line no-console
  (level === "error" ? console.error : console.log)(JSON.stringify(entry));
};

export const logger = {
  info: async (p: LogPayload) => {
    emit("info", p);
    await persist("info", p, (p as any).durationMs);
  },
  error: async (p: LogPayload) => {
    emit("error", p);
    await persist("error", p, (p as any).durationMs);
  },
  withTime<T>(fn: () => Promise<T> | T) {
    const start = now();
    const run = async () => await fn();
    return run().then((res) => ({ res, durationMs: now() - start }));
  }
};

// Optional: middleware-style helper to wrap async handlers and capture duration + errors
export async function withLogging<T>(label: string, fn: () => Promise<T>): Promise<T> {
  const start = now();
  try {
    const res = await fn();
    await logger.info({ msg: label, durationMs: now() - start });
    return res;
  } catch (err: any) {
    await logger.error({ msg: `${label}:error`, err: err?.message || String(err), durationMs: now() - start });
    throw err;
  }
}