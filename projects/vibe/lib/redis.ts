import { Redis } from "@upstash/redis";
import { logger } from "@/lib/logger";

export const redis = Redis.fromEnv();

export async function timedRedis<T>(label: string, fn: () => Promise<T>): Promise<T> {
  const start = performance.now();
  try {
    const res = await fn();
    logger.info({ msg: `redis:${label}`, durationMs: performance.now() - start });
    return res;
  } catch (err: any) {
    logger.error({ msg: `redis:${label}:error`, err: err?.message });
    throw err;
  }
}
