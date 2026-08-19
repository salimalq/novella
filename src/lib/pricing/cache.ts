import { PriceComparison } from "./types";

interface CacheEntry {
  data: PriceComparison;
  expiresAt: number;
}

// Prices change frequently, so this is intentionally short-lived. Module-level
// Map is fine for a single dev/small-scale server instance; a multi-instance
// deployment would want a shared store (e.g. Redis) instead.
const TTL_MS = 20 * 60 * 1000;
const cache = new Map<string, CacheEntry>();

export function getCached(key: string): PriceComparison | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  return entry.data;
}

export function setCached(key: string, data: PriceComparison): void {
  cache.set(key, { data, expiresAt: Date.now() + TTL_MS });
}
