// Best-effort in-memory rate limiter and LRU cache. Each serverless instance has its own memory, so these
// protect against bursts and repeated identical calls, not against a determined attacker.

export function createRateLimiter({ limit = 20, windowMs = 60_000, maxKeys = 5000, now = Date.now } = {}) {
  const hits = new Map();
  return function check(key) {
    const t = now();
    const recent = (hits.get(key) ?? []).filter((at) => t - at < windowMs);
    if (recent.length >= limit) {
      hits.set(key, recent);
      return { ok: false, retryAfterSec: Math.ceil((windowMs - (t - recent[0])) / 1000) };
    }
    hits.delete(key); // re-insert so the Map stays ordered by last use
    hits.set(key, [...recent, t]);
    if (hits.size > maxKeys) hits.delete(hits.keys().next().value);
    return { ok: true, retryAfterSec: 0 };
  };
}

export function createLruCache({ max = 200, ttlMs = 10 * 60_000, now = Date.now } = {}) {
  const store = new Map();
  return {
    get(key) {
      const hit = store.get(key);
      if (!hit) return undefined;
      store.delete(key);
      if (now() - hit.at > ttlMs) return undefined;
      store.set(key, hit);
      return hit.value;
    },
    set(key, value) {
      store.delete(key);
      store.set(key, { value, at: now() });
      if (store.size > max) store.delete(store.keys().next().value);
    },
    get size() { return store.size; },
  };
}

/** Small stable string hash (FNV-1a), used only for cache keys. */
export function hashText(text) {
  let h = 0x811c9dc5;
  for (const ch of String(text)) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(36);
}
