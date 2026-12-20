// Shared request flow for the AI endpoints:
// method check -> rate limit -> body size + JSON -> strict input validation -> server-side retrieval ->
// cache -> model call -> output validation -> response (live, or the authored offline result with a fallbackReason).
import { HttpError, readJsonBody, sendJson, clientIp } from './http.js';
import { createRateLimiter, createLruCache, hashText } from './limits.js';
import { callModel } from './model.js';
import { createDb } from './db.js';
import { recordAiCall, sharedRateLimit } from './metrics.js';
import { envelope, offlineResult } from '../../prototype/src/ai/pipeline.js';

const RATE_LIMIT_PER_MIN = 20;
const RECORD_WAIT_MS = 500; // the player never waits longer than this for the database to count an answer

/** Records the answer, but gives up waiting after RECORD_WAIT_MS (the answer matters more than the counter). */
function recordWithin(db, route, result) {
  let timer;
  const giveUp = new Promise((resolve) => { timer = setTimeout(() => resolve(false), RECORD_WAIT_MS); });
  return Promise.race([recordAiCall(db, route, result), giveUp]).finally(() => clearTimeout(timer));
}

/** Logs one line of JSON per call: never player text, never secrets. */
function logUsage(route, result, extra = {}) {
  console.log(JSON.stringify({
    evt: 'ai_call', route, source: result.source, model: result.model, latencyMs: result.latencyMs,
    fallbackReason: result.fallbackReason, validationOk: result.validation?.ok, ...extra,
  }));
}

/**
 * @param {{ route: string, parse: (body: object) => object, prepare: (input: object) => object|null,
 *   needsModel: (prep: object) => boolean, prompt: (prep: object, input: object) => object,
 *   finalize: (prep: object, json: object) => object, cacheKey: (prep: object, input: object) => string }} spec
 */
export function createAiHandler(spec, deps = {}) {
  const limiter = deps.limiter ?? createRateLimiter({ limit: RATE_LIMIT_PER_MIN });
  const cache = deps.cache ?? createLruCache();
  const dbFor = () => (deps.db !== undefined ? deps.db : createDb(deps.env ?? process.env));

  /** The database's shared limit when it answers; this instance's in-memory limit otherwise. */
  async function checkRate(db, ip) {
    const shared = await sharedRateLimit(db, spec.route, ip, { limit: RATE_LIMIT_PER_MIN });
    return shared ?? limiter(ip);
  }

  async function respond(input, prep, req) {
    if (!spec.needsModel(prep)) return offlineResult(prep, spec.skipReason ?? 'authored');
    const key = `${spec.route}:${spec.cacheKey(prep, input)}`;
    const cached = cache.get(key);
    if (cached) return { ...cached, latencyMs: 0, cached: true };
    const env = deps.env ?? process.env;
    const call = await callModel(spec.prompt(prep, input), { env, headers: req.headers ?? {}, fetchImpl: deps.fetchImpl ?? globalThis.fetch });
    if (!call.ok) return { ...offlineResult(prep, call.reason, call.latencyMs), model: call.model, usage: call.usage ?? null };
    const finalized = spec.finalize(prep, call.json);
    const debug = input.debug ? { raw: call.json } : null;
    if (!finalized.ok) {
      return envelope(prep, finalized, { source: 'offline', model: call.model, latencyMs: call.latencyMs, fallbackReason: 'validation_failed', debug });
    }
    const result = { ...envelope(prep, finalized, { source: 'live', model: call.model, latencyMs: call.latencyMs, debug }), usage: call.usage ?? null };
    cache.set(key, result);
    return result;
  }

  return async function handler(req, res) {
    try {
      if (req.method !== 'POST') throw new HttpError(405, 'method_not_allowed');
      const db = dbFor();
      const gate = await checkRate(db, clientIp(req));
      if (!gate.ok) {
        sendJson(res, 429, { error: 'rate_limited' }, { 'retry-after': String(gate.retryAfterSec) });
        return;
      }
      const parsed = spec.parse(await readJsonBody(req));
      if (!parsed.ok) throw new HttpError(400, 'invalid_input', parsed.errors);
      const prep = spec.prepare(parsed.value);
      if (!prep) throw new HttpError(400, 'invalid_input', ['request does not fit the case']);
      const result = await respond(parsed.value, prep, req);
      logUsage(spec.route, result, { usage: result.usage ?? null, cached: Boolean(result.cached) });
      const recorded = await recordWithin(db, spec.route, result);
      sendJson(res, 200, { ...result, recorded });
    } catch (error) {
      if (error instanceof HttpError) {
        sendJson(res, error.status, { error: error.code, details: error.details }, error.status === 405 ? { allow: 'POST' } : {});
        return;
      }
      console.error(JSON.stringify({ evt: 'ai_error', route: spec.route, message: String(error?.message ?? error) }));
      sendJson(res, 500, { error: 'server_error' });
    }
  };
}

export const questionHash = (q) => (q ? hashText(q.toLowerCase()) : '-');
