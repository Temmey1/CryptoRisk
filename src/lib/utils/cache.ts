interface CacheEntry<T> {
  data: T;
  expiresAt: number;
  cachedAt: string;
}

const cache = new Map<string, CacheEntry<unknown>>();
const DEFAULT_TTL = parseInt(process.env.CACHE_TTL || "60") * 1000;

export function getCache<T>(key: string): { data: T; cachedAt: string } | null {
  const entry = cache.get(key) as CacheEntry<T> | undefined;
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) { cache.delete(key); return null; }
  return { data: entry.data, cachedAt: entry.cachedAt };
}

export function setCache<T>(key: string, data: T, ttlMs?: number): void {
  cache.set(key, { data, expiresAt: Date.now() + (ttlMs ?? DEFAULT_TTL), cachedAt: new Date().toISOString() });
}

export function invalidateCache(prefix: string): void {
  for (const key of Array.from(cache.keys())) { if (key.startsWith(prefix)) cache.delete(key); }
}
