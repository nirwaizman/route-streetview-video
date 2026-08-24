import { createHash } from 'node:crypto';

/**
 * Tiny TTL + LRU cache. Viral posts get analysed by many users within minutes, so a
 * content-hash cache removes most duplicate model calls (and their cost).
 */
export class TtlCache<T> {
  private readonly map = new Map<string, { value: T; expires: number }>();

  constructor(private readonly maxEntries = 500, private readonly ttlMs = 30 * 60 * 1000) {}

  get(key: string): T | undefined {
    const hit = this.map.get(key);
    if (!hit) return undefined;
    if (hit.expires < Date.now()) {
      this.map.delete(key);
      return undefined;
    }
    // Refresh recency for LRU eviction.
    this.map.delete(key);
    this.map.set(key, hit);
    return hit.value;
  }

  set(key: string, value: T): void {
    if (this.map.size >= this.maxEntries) {
      const oldest = this.map.keys().next();
      if (!oldest.done) this.map.delete(oldest.value);
    }
    this.map.set(key, { value, expires: Date.now() + this.ttlMs });
  }
}

export function contentKey(parts: (string | undefined)[]): string {
  const hash = createHash('sha256');
  for (const part of parts) hash.update(part ?? ' ');
  return hash.digest('hex');
}
