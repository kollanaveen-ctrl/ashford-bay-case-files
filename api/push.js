// /api/push: Rowan Vale's taunts as real push notifications.
//   GET                                         -> { publicKey } (the VAPID key the browser subscribes with)
//   POST { action: 'subscribe', subscription, caseId }
//   POST { action: 'unsubscribe', endpoint }
//   POST { action: 'taunt', endpoint, caseId }  -> AI writes a taunt (validated, authored fallback), then a push is sent
//   POST { action: 'latest', endpoint }         -> the service worker fetches the taunt to show
// Pushes carry no payload; the text is fetched here, so only this server ever stores it (for 6 hours).
import { HttpError, readJsonBody, sendJson, clientIp } from './_lib/http.js';
import { createRateLimiter } from './_lib/limits.js';
import { createDb } from './_lib/db.js';
import { sharedRateLimit, recordAiCall } from './_lib/metrics.js';
import { isPushEndpoint, resolveVapid, sendPush } from './_lib/webpush.js';
import {
  SUBS_SET, SUB_TTL_SEC, MAX_SUBSCRIPTIONS, subId, subKey, lastKey, caseOrFirst, makeTaunt, saveLastCommands, forgetCommands,
} from './_lib/pushStore.js';
import { TAUNT_TITLE } from '../prototype/src/ai/taunt.js';

const RATE_LIMIT_PER_MIN = 30;
const TAUNT_LIMIT_PER_MIN = 3; // each taunt is an AI call
const ACTIONS = new Set(['subscribe', 'unsubscribe', 'taunt', 'latest']);
const DEFAULT_NOTE = { title: TAUNT_TITLE, body: 'The harbour has gone quiet, Officer. Your case is waiting.' };

/** @returns {{ ok: true, value: object } | { ok: false, errors: string[] }} */
export function parsePushRequest(body) {
  const errors = [];
  if (!ACTIONS.has(body.action)) errors.push('action: unknown');
  const endpoint = body.action === 'subscribe' ? body.subscription?.endpoint : body.endpoint;
  if (!isPushEndpoint(endpoint)) errors.push('endpoint: not a browser push service');
  if (body.caseId !== undefined && typeof body.caseId !== 'string') errors.push('caseId: invalid');
  return errors.length ? { ok: false, errors } : { ok: true, value: { action: body.action, endpoint, caseId: body.caseId } };
}

async function readSub(db, id) {
  const rows = await db.pipeline([['GET', subKey(id)]]);
  if (!rows) return { error: true };
  try { return { sub: rows[0] ? JSON.parse(rows[0]) : null }; } catch { return { sub: null }; }
}

async function handlePost(ctx, { action, endpoint, caseId }) {
  const { db, vapid, deps, req, ip } = ctx;
  const id = subId(endpoint);
  if (action === 'subscribe') {
    const caseData = caseOrFirst(caseId);
    const count = await db.pipeline([['SCARD', SUBS_SET], ['SISMEMBER', SUBS_SET, id]]);
    if (!count) return null;
    if (Number(count[0]) >= MAX_SUBSCRIPTIONS && !Number(count[1])) return { status: 503, body: { error: 'subscriptions_full' } };
    const rows = await db.pipeline([
      ['SET', subKey(id), JSON.stringify({ endpoint, caseId: caseData.id }), 'EX', SUB_TTL_SEC],
      ['SADD', SUBS_SET, id],
    ]);
    return rows ? { status: 200, body: { ok: true } } : null;
  }
  if (action === 'unsubscribe') {
    return (await db.pipeline(forgetCommands(id))) ? { status: 200, body: { ok: true } } : null;
  }
  if (action === 'latest') {
    const rows = await db.pipeline([['GET', lastKey(id)]]);
    let note = DEFAULT_NOTE;
    try { if (rows?.[0]) note = JSON.parse(rows[0]); } catch { /* keep the default note */ }
    return { status: 200, body: { ok: true, ...note } };
  }
  // action === 'taunt'
  const gate = (await sharedRateLimit(db, 'push-taunt', ip, { limit: TAUNT_LIMIT_PER_MIN })) ?? ctx.tauntLimiter(ip);
  if (!gate.ok) return { status: 429, body: { error: 'rate_limited' }, headers: { 'retry-after': String(gate.retryAfterSec) } };
  const { sub, error } = await readSub(db, id);
  if (error) return null;
  if (!sub) return { status: 404, body: { error: 'not_subscribed' } };
  const caseData = caseOrFirst(caseId ?? sub.caseId);
  const env = deps.env ?? process.env;
  const taunt = await makeTaunt(caseData, { env, headers: req.headers ?? {}, fetchImpl: deps.fetchImpl ?? globalThis.fetch });
  await recordAiCall(db, 'taunt', taunt);
  await db.pipeline(saveLastCommands(id, taunt));
  const push = await sendPush(vapid, endpoint, { fetchImpl: deps.pushFetch ?? deps.fetchImpl ?? globalThis.fetch });
  if (push.gone) await db.pipeline(forgetCommands(id));
  console.log(JSON.stringify({ evt: 'push_taunt', source: taunt.source, fallbackReason: taunt.fallbackReason, pushStatus: push.status }));
  return {
    status: 200,
    body: { ok: push.ok, sent: push.ok, gone: push.gone, source: taunt.source, model: taunt.model, fallbackReason: taunt.fallbackReason, body: taunt.body },
  };
}

export function createPushHandler(deps = {}) {
  const limiter = deps.limiter ?? createRateLimiter({ limit: RATE_LIMIT_PER_MIN });
  const tauntLimiter = createRateLimiter({ limit: TAUNT_LIMIT_PER_MIN });
  return async function handler(req, res) {
    try {
      const env = deps.env ?? process.env;
      const vapid = resolveVapid(env);
      const db = deps.db !== undefined ? deps.db : createDb(env);
      if (req.method === 'GET') {
        if (!vapid) throw new HttpError(503, 'push_unavailable');
        sendJson(res, 200, { ok: true, publicKey: vapid.publicKey });
        return;
      }
      if (req.method !== 'POST') throw new HttpError(405, 'method_not_allowed');
      const ip = clientIp(req);
      const gate = (await sharedRateLimit(db, 'push', ip, { limit: RATE_LIMIT_PER_MIN })) ?? limiter(ip);
      if (!gate.ok) {
        sendJson(res, 429, { error: 'rate_limited' }, { 'retry-after': String(gate.retryAfterSec) });
        return;
      }
      const parsed = parsePushRequest(await readJsonBody(req));
      if (!parsed.ok) throw new HttpError(400, 'invalid_input', parsed.errors);
      if (!db || !vapid) throw new HttpError(503, 'push_unavailable');
      const outcome = await handlePost({ db, vapid, deps, req, ip, tauntLimiter }, parsed.value);
      if (!outcome) throw new HttpError(503, 'push_unavailable');
      sendJson(res, outcome.status, outcome.body, outcome.headers ?? {});
    } catch (error) {
      if (error instanceof HttpError) {
        sendJson(res, error.status, { error: error.code, details: error.details }, error.status === 405 ? { allow: 'GET, POST' } : {});
        return;
      }
      console.error(JSON.stringify({ evt: 'push_error', message: String(error?.message ?? error) }));
      sendJson(res, 500, { error: 'server_error' });
    }
  };
}

export default createPushHandler();
