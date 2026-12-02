import { revalidatePath, revalidateTag } from "next/cache";
import { getRedis } from "./redis";

export const CACHE_KEYS = {
  home: "pf:v1:home",
  settings: "pf:v1:settings",
  project: (slug: string) => `pf:v1:project:${slug}`,
  adminKpis: "pf:v1:admin:kpis",
  metrics: "pf:v1:metrics:cache",
} as const;

export const CACHE_TTL_SECONDS = {
  home: 3600,
  settings: 3600,
  project: 3600,
  adminKpis: 60,
} as const;

function trackMetric(field: "hits" | "misses") {
  const redis = getRedis();
  if (!redis) return;
  void redis.hincrby(CACHE_KEYS.metrics, field, 1).catch(() => {});
}

export async function withRedisCache<T>(
  key: string,
  ttlSeconds: number,
  fetcher: () => Promise<T>
): Promise<T> {
  const redis = getRedis();
  if (!redis) {
    return fetcher();
  }

  try {
    const cached = await redis.get<T>(key);
    if (cached !== null && cached !== undefined) {
      trackMetric("hits");
      return cached;
    }
    trackMetric("misses");
  } catch (err) {
    console.warn(`[cache:get:${key}] fail-open:`, err);
  }

  const fresh = await fetcher();

  try {
    await redis.set(key, fresh, { ex: ttlSeconds });
  } catch (err) {
    console.warn(`[cache:set:${key}] fail-open:`, err);
  }

  return fresh;
}

export type InvalidateScope = "home" | "settings" | "adminKpis" | "all";

export async function invalidatePortfolioCache(options?: {
  scopes?: InvalidateScope[];
  slugs?: string[];
}) {
  const scopes = options?.scopes ?? ["home", "adminKpis"];
  const slugs = options?.slugs ?? [];

  const keysToDelete = new Set<string>();
  if (scopes.includes("all") || scopes.includes("home")) {
    keysToDelete.add(CACHE_KEYS.home);
  }
  if (scopes.includes("all") || scopes.includes("settings")) {
    keysToDelete.add(CACHE_KEYS.settings);
    keysToDelete.add(CACHE_KEYS.home);
  }
  if (scopes.includes("all") || scopes.includes("adminKpis")) {
    keysToDelete.add(CACHE_KEYS.adminKpis);
  }
  for (const slug of slugs) {
    if (slug) keysToDelete.add(CACHE_KEYS.project(slug));
  }

  const redis = getRedis();
  if (redis && keysToDelete.size > 0) {
    try {
      const pipeline = redis.pipeline();
      for (const k of keysToDelete) {
        pipeline.del(k);
      }
      await pipeline.exec();
    } catch (err) {
      console.warn("[cache:invalidate] Redis pipeline failed:", err);
    }
  }

  try {
    revalidateTag("portfolio:home", "max");
    revalidateTag("portfolio:settings", "max");
    revalidatePath("/");
    for (const slug of slugs) {
      if (slug) {
        revalidateTag(`project:${slug}`, "max");
        revalidatePath(`/projects/${slug}`);
      }
    }
  } catch (err) {
    // revalidatePath/Tag may be no-op outside Next.js request lifecycle
    console.warn("[cache:revalidate] warning:", err);
  }
}

export async function getCacheHealth(): Promise<{
  configured: boolean;
  connected: boolean;
  latencyMs: number | null;
  hits: number;
  misses: number;
}> {
  const redis = getRedis();
  if (!redis) {
    return {
      configured: false,
      connected: false,
      latencyMs: null,
      hits: 0,
      misses: 0,
    };
  }

  const start = Date.now();
  try {
    await redis.ping();
    const latencyMs = Date.now() - start;
    const stats = await redis.hgetall<{ hits?: number; misses?: number }>(
      CACHE_KEYS.metrics
    );
    return {
      configured: true,
      connected: true,
      latencyMs,
      hits: Number(stats?.hits ?? 0),
      misses: Number(stats?.misses ?? 0),
    };
  } catch {
    return {
      configured: true,
      connected: false,
      latencyMs: null,
      hits: 0,
      misses: 0,
    };
  }
}
