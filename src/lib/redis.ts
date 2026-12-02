import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";
import { isRedisConfigured } from "./env";

let redisClient: Redis | null = null;

export function getRedis(): Redis | null {
  if (!isRedisConfigured()) return null;
  if (!redisClient) {
    redisClient = Redis.fromEnv({
      enableAutoPipelining: true,
      latencyLogging: false,
    });
  }
  return redisClient;
}

function createLimiter(prefix: string, tokens: number, window: `${number} m`) {
  const redis = getRedis();
  if (!redis) return null;
  return new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(tokens, window),
    prefix,
    analytics: false,
  });
}

export async function checkRateLimit(
  prefix: string,
  tokens: number,
  window: `${number} m`,
  identifier: string
): Promise<{ allowed: boolean; remaining: number; reset: number }> {
  const limiter = createLimiter(prefix, tokens, window);
  if (!limiter) {
    return { allowed: true, remaining: tokens, reset: 0 };
  }
  try {
    const res = await limiter.limit(identifier);
    return {
      allowed: res.success,
      remaining: res.remaining,
      reset: res.reset,
    };
  } catch (err) {
    console.warn(`[ratelimit:${prefix}] fail-open:`, err);
    return { allowed: true, remaining: tokens, reset: 0 };
  }
}
