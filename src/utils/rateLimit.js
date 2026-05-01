const DEFAULT_LIMIT = 40;
const DEFAULT_WINDOW_MS = 60 * 1000;

export function createRateLimiter({ limit = DEFAULT_LIMIT, windowMs = DEFAULT_WINDOW_MS } = {}) {
  const buckets = new Map();

  function cleanup(now) {
    for (const [key, bucket] of buckets.entries()) {
      if (now - bucket.startedAt > windowMs * 2) buckets.delete(key);
    }
  }

  return function checkRate(req) {
    const now = Date.now();
    const key = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket.remoteAddress || 'local';
    const bucket = buckets.get(key);

    if (!bucket || now - bucket.startedAt > windowMs) {
      buckets.set(key, { count: 1, startedAt: now });
      cleanup(now);
      return { ok: true, remaining: limit - 1 };
    }

    bucket.count += 1;
    if (bucket.count > limit) {
      const retryAfter = Math.ceil((windowMs - (now - bucket.startedAt)) / 1000);
      return { ok: false, retryAfter };
    }
    return { ok: true, remaining: Math.max(0, limit - bucket.count) };
  };
}
