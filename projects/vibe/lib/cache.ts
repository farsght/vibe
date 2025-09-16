import { redis, timedRedis } from "@/lib/redis";

export const cache = {
  async getOrSet<T>(key: string, loader: () => Promise<T>, ttlSeconds: number): Promise<T> {
    const hit = await timedRedis("get", async () => await redis.get<T>(key));
    if (hit) return hit;
    const data = await loader();
    await timedRedis("setex", async () => await redis.set(key, data, { ex: ttlSeconds }));
    return data;
  },
  async del(key: string) {
    await timedRedis("del", async () => await redis.del(key));
  }
};