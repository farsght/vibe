import { sqlClient } from "./index";
import { cache } from "@/lib/cache";
import { timedRedis } from "@/lib/redis";

export type OptionsPayload = {
  locations: { code: string; name: string }[];
  genders: ("male" | "female" | "unknown")[];
  interests: { id: string; name: string }[];
  languages: { code: string; name: string }[];
};

export type OptionsResult = {
  data: OptionsPayload;
  meta: {
    source: "redis" | "neon";
    durationMs: number;
    cached: boolean;
  };
};

const OPTIONS_KEY = "options:v1";

async function loadFromNeon(): Promise<OptionsPayload> {
  const [locs, gens, ints, langs] = await Promise.all([
    sqlClient`select code, name from locations order by code`,
    sqlClient`select key from genders order by key`,
    sqlClient`select id, name from interests order by id`,
    sqlClient`select code, name from languages order by code`
  ]);
  return {
    locations: locs as any,
    genders: (gens as any).map((g: any) => g.key as OptionsPayload["genders"][number]),
    interests: ints as any,
    languages: langs as any
  };
}

export const repo = {
  // Returns options with meta describing cache source and duration
  async getAllOptionsWithMeta(): Promise<OptionsResult> {
    const start = performance.now();
    // Try Redis first (no throw if miss)
    let hit: OptionsPayload | null = null;
    try {
      hit = await timedRedis("get", async () => await (await import("@/lib/redis")).redis.get<OptionsPayload>(OPTIONS_KEY));
    } catch {
      // ignore redis errors here; we'll fall back to Neon
    }

    if (hit) {
      return {
        data: hit,
        meta: { source: "redis", durationMs: performance.now() - start, cached: true }
      };
    }

    // Load from Neon and set Redis
    const data = await loadFromNeon();
    try {
      await timedRedis("setex", async () => await (await import("@/lib/redis")).redis.set(OPTIONS_KEY, data, { ex: 60 * 60 * 24 }));
    } catch {
      // ignore redis write errors
    }
    return {
      data,
      meta: { source: "neon", durationMs: performance.now() - start, cached: false }
    };
  },

  async invalidateOptionsCache() {
    try {
      await (await import("@/lib/redis")).redis.del(OPTIONS_KEY);
    } catch {
      // ignore
    }
  }
};
