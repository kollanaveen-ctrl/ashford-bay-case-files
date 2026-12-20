// What the database keeps about the AI: counters only, never player text, ids or IP addresses.
// One Redis hash per AI route ("ai:stats:rival", "ai:stats:interrogate") holds:
//   calls, live, offline, cached, latency_ms_total (live calls), tokens_in, tokens_out, reason:<fallbackReason>

export const AI_ROUTES = Object.freeze(['rival', 'interrogate', 'taunt']);
const statsKey = (route) => `ai:stats:${route}`;
const asCount = (n) => (Number.isFinite(n) && n > 0 ? Math.round(n) : 0);
const SAFE_REASON = /^[a-z0-9_]{1,40}$/;

/** Redis commands that record one AI result. Exported for tests. */
export function aiCallCommands(route, result) {
  const key = statsKey(route);
  const live = result.source === 'live';
  const commands = [
    ['HINCRBY', key, 'calls', 1],
    ['HINCRBY', key, live ? 'live' : 'offline', 1],
  ];
  if (result.cached) commands.push(['HINCRBY', key, 'cached', 1]);
  if (live && !result.cached) commands.push(['HINCRBY', key, 'latency_ms_total', asCount(result.latencyMs)]);
  if (result.usage) {
    commands.push(['HINCRBY', key, 'tokens_in', asCount(result.usage.input)]);
    commands.push(['HINCRBY', key, 'tokens_out', asCount(result.usage.output)]);
  }
  if (!live && SAFE_REASON.test(String(result.fallbackReason ?? ''))) {
    commands.push(['HINCRBY', key, `reason:${result.fallbackReason}`, 1]);
  }
  return commands;
}

/** Records one AI call. Never throws and never delays the answer by more than the database timeout. */
export async function recordAiCall(db, route, result) {
  if (!db) return false;
  return (await db.pipeline(aiCallCommands(route, result))) !== null;
}

/** Turns one route's raw counters into the numbers shown in the AI developer view. */
export function summarizeRoute(counts) {
  const calls = counts.calls ?? 0;
  const live = counts.live ?? 0;
  const timedLive = Math.max(0, live - (counts.cached ?? 0));
  const reasons = Object.entries(counts)
    .filter(([field]) => field.startsWith('reason:'))
    .map(([field, n]) => ({ reason: field.slice('reason:'.length), count: n }))
    .sort((a, b) => b.count - a.count);
  return {
    calls,
    live,
    offline: counts.offline ?? 0,
    liveRate: calls ? Math.round((live / calls) * 1000) / 10 : null,
    avgLiveLatencyMs: timedLive ? Math.round((counts.latency_ms_total ?? 0) / timedLive) : null,
    tokensIn: counts.tokens_in ?? 0,
    tokensOut: counts.tokens_out ?? 0,
    fallbackReasons: reasons,
  };
}

// ---- Shared rate limit: one counter per client per minute, shared by every server instance. ----

/** Hashes the client IP so the database never stores an address. */
export function hashClient(ip) {
  let h = 0x811c9dc5;
  for (const ch of String(ip)) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(36);
}

/**
 * @returns {Promise<{ ok: boolean, retryAfterSec: number } | null>} null when the database could not answer
 *   (the caller then uses its in-memory limiter).
 */
export async function sharedRateLimit(db, bucket, ip, { limit, now = Date.now() }) {
  if (!db) return null;
  const minute = Math.floor(now / 60_000);
  const key = `rl:${bucket}:${hashClient(ip)}:${minute}`;
  const rows = await db.pipeline([['INCR', key], ['EXPIRE', key, 70]]);
  if (!rows) return null;
  const count = Number(rows[0]);
  if (!Number.isFinite(count)) return null;
  return count > limit
    ? { ok: false, retryAfterSec: Math.max(1, 60 - Math.floor((now % 60_000) / 1000)) }
    : { ok: true, retryAfterSec: 0 };
}
