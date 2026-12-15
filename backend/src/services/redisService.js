import { Redis } from "@upstash/redis";

let redis;
try {
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    redis = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN,
    });
  }
} catch (error) {
  console.warn("Upstash Redis initialization failed:", error.message);
}

export async function cacheGet(key) {
  if (!redis) return null;
  try { return await redis.get(key); } catch (error) {
    console.warn("Redis read skipped:", error.message);
    return null;
  }
}
export async function cacheSet(key, value, ttlSeconds = 120) {
  if (!redis) return;
  try { await redis.set(key, value, { ex: ttlSeconds }); } catch (error) {
    console.warn("Redis write skipped:", error.message);
  }
}
export async function cacheDeleteByPrefix(prefix) {
  if (!redis) return;
  try {
    let cursor = 0;
    do {
      const [next, keys] = await redis.scan(cursor, { match: `${prefix}*`, count: 100 });
      cursor = Number(next);
      if (keys.length) await redis.del(...keys);
    } while (cursor !== 0);
  } catch (error) {
    console.warn("Redis invalidation skipped:", error.message);
  }
}
export const redisEnabled = () => Boolean(redis);
