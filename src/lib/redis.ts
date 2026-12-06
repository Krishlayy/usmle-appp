import { Redis } from '@upstash/redis'
import { Ratelimit } from '@upstash/ratelimit'

const isMock = process.env.CI === 'true' || !process.env.UPSTASH_REDIS_REST_URL;

export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || 'http://localhost:8079', // Fallback for dev if needed
  token: process.env.UPSTASH_REDIS_REST_TOKEN || 'dummy',
  // Fail fast: the default retry backoff adds seconds to every request when Redis is unreachable.
  retry: false,
})

// Circuit breaker: after a Redis failure, skip the cache on this instance for a minute instead of
// paying for a failing round trip on every request.
let redisDownUntil = 0;
const REDIS_COOLDOWN_MS = 60_000;
const REDIS_TIMEOUT_MS = 500;

// Create a new ratelimiter, that allows 10 requests per 10 seconds per IP/User
export const testSubmitRateLimiter = isMock ? { limit: async () => ({ success: true }) } as any : new Ratelimit({
  redis: redis,
  limiter: Ratelimit.slidingWindow(10, "10 s"),
  analytics: true,
});

export const webhookRateLimiter = isMock ? { limit: async () => ({ success: true }) } as any : new Ratelimit({
  redis: redis,
  limiter: Ratelimit.slidingWindow(5, "10 s"),
  analytics: true,
});

// Strict rate limiter for authentication endpoints (e.g. 5 requests per minute)
export const authRateLimiter = isMock ? { limit: async () => ({ success: true }) } as any : new Ratelimit({
  redis: redis,
  limiter: Ratelimit.slidingWindow(5, "1 m"),
  analytics: true,
});

/**
 * Generic caching utility to check Redis first, and if miss, fetch and cache.
 * @param key Redis cache key
 * @param fetcher Function to fetch data from DB if cache miss
 * @param ttlSeconds Time to live in seconds (default 1 hour = 3600)
 */
export async function getCachedOrFetch<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttlSeconds: number = 3600
): Promise<T> {
  if (isMock || Date.now() < redisDownUntil) {
    return fetcher();
  }

  try {
    const cached = await Promise.race([
      redis.get<T>(key),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error('Redis timeout')), REDIS_TIMEOUT_MS)),
    ]);
    if (cached !== null) {
      return cached;
    }
  } catch (error) {
    redisDownUntil = Date.now() + REDIS_COOLDOWN_MS;
    console.error(`[Redis] Error getting key ${key}; skipping cache for 60s:`, (error as Error).message);
    return fetcher();
  }

  // Cache miss, fetch fresh data
  const freshData = await fetcher();

  // Don't await the set, let it happen in background
  redis.set(key, freshData, { ex: ttlSeconds }).catch((err) => {
    redisDownUntil = Date.now() + REDIS_COOLDOWN_MS;
    console.error(`[Redis] Error setting key ${key}:`, (err as Error).message);
  });

  return freshData;
}
