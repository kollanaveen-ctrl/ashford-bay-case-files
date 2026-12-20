// The game's database: Upstash Redis over its REST API, with plain fetch (no SDK).
// Vercel's Upstash integration sets KV_REST_API_URL / KV_REST_API_TOKEN (older stores: UPSTASH_REDIS_REST_*).
// Every call is best-effort: with no credentials, a timeout or an error the caller gets null and the game carries
// on without the database, the same way an AI failure falls back to the authored Offline answer.

export const DB_TIMEOUT_MS = 1500;

/** @returns {{ url: string, token: string } | null} */
export function resolveDbConfig(env = {}) {
  const url = env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL;
  const token = env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token || !/^https:\/\//.test(url)) return null;
  return { url: url.replace(/\/+$/, ''), token };
}

/**
 * @param {object} env - process.env (or a test object)
 * @param {{ fetchImpl?: Function, timeoutMs?: number }} [deps]
 * @returns {{ pipeline: (commands: Array<Array<string|number>>) => Promise<Array<unknown>|null> } | null}
 *   null when the database is not configured.
 */
export function createDb(env = {}, { fetchImpl = globalThis.fetch, timeoutMs = DB_TIMEOUT_MS } = {}) {
  const config = resolveDbConfig(env);
  if (!config) return null;

  /** Runs several Redis commands in one round trip. Returns each command's result, or null if the call failed. */
  async function pipeline(commands) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetchImpl(`${config.url}/pipeline`, {
        method: 'POST',
        headers: { authorization: `Bearer ${config.token}`, 'content-type': 'application/json' },
        body: JSON.stringify(commands.map((cmd) => cmd.map(String))),
        signal: controller.signal,
      });
      if (!response.ok) {
        console.error(JSON.stringify({ evt: 'db_error', status: response.status }));
        return null;
      }
      const rows = await response.json();
      if (!Array.isArray(rows) || rows.some((row) => row?.error)) {
        console.error(JSON.stringify({ evt: 'db_error', reason: 'command_failed' }));
        return null;
      }
      return rows.map((row) => row.result);
    } catch (error) {
      console.error(JSON.stringify({ evt: 'db_error', reason: error?.name === 'AbortError' ? 'timeout' : 'network_error' }));
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  return { pipeline };
}

/** Redis HGETALL returns a flat [field, value, field, value] list; this turns it into an object of numbers. */
export function hashToCounts(flat) {
  const out = {};
  if (!Array.isArray(flat)) return out;
  for (let i = 0; i + 1 < flat.length; i += 2) {
    const n = Number(flat[i + 1]);
    out[flat[i]] = Number.isFinite(n) ? n : 0;
  }
  return out;
}
