import { Redis } from '@upstash/redis'

export const redis = Redis.fromEnv()

export async function withCache<T>(key: string, ttlSeconds: number, loader: () => Promise<T>): Promise<T> {
  const cached = await redis.get<T>(key)
  if (cached) return cached
  const data = await loader()
  await redis.set(key, data, { ex: ttlSeconds })
  return data
}
