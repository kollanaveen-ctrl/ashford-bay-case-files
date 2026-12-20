// GET /api/stats: the AI's track record from the database, for the AI developer view.
// Only counters: how many calls, how many live vs offline, average live latency, tokens, fallback reasons.
import { HttpError, sendJson, clientIp } from './_lib/http.js';
import { createDb, hashToCounts } from './_lib/db.js';
import { AI_ROUTES, summarizeRoute, sharedRateLimit } from './_lib/metrics.js';

/** Adds the per-route counters together into one overall record. */
function combine(countsList) {
  const total = {};
  countsList.forEach((counts) => Object.entries(counts).forEach(([field, n]) => { total[field] = (total[field] ?? 0) + n; }));
  return total;
}

export function createStatsHandler(deps = {}) {
  return async function handler(req, res) {
    try {
      if (req.method !== 'GET') throw new HttpError(405, 'method_not_allowed');
      const db = deps.db !== undefined ? deps.db : createDb(deps.env ?? process.env);
      if (!db) throw new HttpError(503, 'database_unavailable');
      const gate = await sharedRateLimit(db, 'stats', clientIp(req), { limit: 30 });
      if (gate && !gate.ok) {
        sendJson(res, 429, { error: 'rate_limited' }, { 'retry-after': String(gate.retryAfterSec) });
        return;
      }
      const rows = await db.pipeline([...AI_ROUTES.map((route) => ['HGETALL', `ai:stats:${route}`]), ['HGETALL', 'game:stats']]);
      if (!rows) throw new HttpError(503, 'database_unavailable');
      const perRoute = AI_ROUTES.map((_, i) => hashToCounts(rows[i]));
      const game = hashToCounts(rows[AI_ROUTES.length]);
      sendJson(res, 200, {
        ok: true,
        overall: summarizeRoute(combine(perRoute)),
        routes: Object.fromEntries(AI_ROUTES.map((route, i) => [route, summarizeRoute(perRoute[i])])),
        savesWritten: game.saves_written ?? 0,
      });
    } catch (error) {
      if (error instanceof HttpError) {
        sendJson(res, error.status, { error: error.code }, error.status === 405 ? { allow: 'GET' } : {});
        return;
      }
      console.error(JSON.stringify({ evt: 'stats_error', message: String(error?.message ?? error) }));
      sendJson(res, 500, { error: 'server_error' });
    }
  };
}

export default createStatsHandler();
