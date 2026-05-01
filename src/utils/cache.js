// @ts-check

/**
 * Tiny dependency-free TTL cache with hit/miss stats. It is intentionally simple:
 * safe for one Node process and easy to replace with Redis in production.
 */
export class TtlCache {
  /** @param {{now?: () => number, maxEntries?: number}} [options] */
  constructor(options = {}) {
    this.now = options.now || Date.now;
    this.maxEntries = options.maxEntries || 200;
    /** @type {Map<string, {value: unknown, expiresAt: number, createdAt: number}>} */
    this.entries = new Map();
    this.hits = 0;
    this.misses = 0;
    this.sets = 0;
    this.deletes = 0;
  }

  /** @param {string} key @param {unknown} value @param {number} [ttlSeconds] */
  set(key, value, ttlSeconds = 60) {
    if (this.entries.size >= this.maxEntries) this.prune(true);
    const now = this.now();
    this.entries.set(key, { value, createdAt: now, expiresAt: now + ttlSeconds * 1000 });
    this.sets += 1;
  }

  /** @template T @param {string} key @returns {T|null} */
  get(key) {
    const entry = this.entries.get(key);
    if (!entry) {
      this.misses += 1;
      return null;
    }
    if (entry.expiresAt <= this.now()) {
      this.entries.delete(key);
      this.deletes += 1;
      this.misses += 1;
      return null;
    }
    this.hits += 1;
    return /** @type {T} */ (entry.value);
  }

  /** @param {string|RegExp} [pattern] @returns {number} */
  clear(pattern = /.*/) {
    let count = 0;
    for (const key of [...this.entries.keys()]) {
      const match = typeof pattern === 'string' ? key.startsWith(pattern) : pattern.test(key);
      if (match) {
        this.entries.delete(key);
        this.deletes += 1;
        count += 1;
      }
    }
    return count;
  }

  /** @param {boolean} [forceOne] */
  prune(forceOne = false) {
    const now = this.now();
    for (const [key, entry] of this.entries.entries()) {
      if (entry.expiresAt <= now) {
        this.entries.delete(key);
        this.deletes += 1;
      }
    }
    if (forceOne && this.entries.size >= this.maxEntries) {
      const oldest = this.entries.keys().next().value;
      if (oldest) {
        this.entries.delete(oldest);
        this.deletes += 1;
      }
    }
  }

  stats() {
    const total = this.hits + this.misses;
    return {
      entries: this.entries.size,
      size: this.entries.size,
      hits: this.hits,
      misses: this.misses,
      sets: this.sets,
      deletes: this.deletes,
      hitRate: total ? Number((this.hits / total).toFixed(3)) : 0
    };
  }
}

export const appCache = new TtlCache();

/** @param {string} key @param {unknown} value @param {number} [ttlSeconds] */
export function setCache(key, value, ttlSeconds = 3600) {
  appCache.set(key, value, ttlSeconds);
}

/** @template T @param {string} key @returns {T|null} */
export function getCache(key) {
  return appCache.get(key);
}

/** @param {string|RegExp} [pattern] */
export function clearCache(pattern) {
  return appCache.clear(pattern);
}

export function cacheStats() {
  return appCache.stats();
}
