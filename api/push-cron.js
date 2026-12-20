// GET /api/push-cron: the daily scheduled push (Vercel Cron, see vercel.json). Every subscriber gets Rowan's
// taunt for the case they follow, even when the game is closed: that is what makes this real push.
// Only Vercel's scheduler may call it: it sends "Authorization: Bearer <CRON_SECRET>".
import { timingSafeEqual } from 'node:crypto';
import { HttpError, sendJson } from './_lib/http.js';
import { createDb } from './_lib/db.js';
import { recordAiCall } from './_lib/metrics.js';
import { resolveVapid, sendPush } from './_lib/webpush.js';
import { SUBS_SET, subKey, caseOrFirst, makeTaunt, saveLastCommands, forgetCommands } from './_lib/pushStore.js';

export const MAX_PER_RUN = 500; // matches MAX_SUBSCRIPTIONS in pushStore.js

function authorized(req, secret) {
  if (!secret) return false;
  const given = Buffer.from(String(req.headers?.authorization ?? ''));
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/** Sends one taunt per subscriber; one AI call per case, shared by everyone following that case. */
export async function runDailyTaunts({ db, vapid, env, fetchImpl, pushFetch }) {
  const ids = ((await db.pipeline([['SMEMBERS', SUBS_SET]]))?.[0] ?? []).slice(0, MAX_PER_RUN);
  if (!ids.length) return { subscribers: 0, sent: 0, removed: 0 };
  const rows = await db.pipeline(ids.map((id) => ['GET', subKey(id)])) ?? [];
  const subs = ids.map((id, i) => {
    try { return rows[i] ? { id, ...JSON.parse(rows[i]) } : { id, missing: true }; } catch { return { id, missing: true }; }
  });
  const taunts = new Map();
  for (const caseId of new Set(subs.filter((s) => !s.missing).map((s) => caseOrFirst(s.caseId).id))) {
    const taunt = await makeTaunt(caseOrFirst(caseId), { env, fetchImpl });
    await recordAiCall(db, 'taunt', taunt);
    taunts.set(caseId, taunt);
  }
  let sent = 0;
  let removed = 0;
  for (const sub of subs) {
    if (sub.missing) { await db.pipeline(forgetCommands(sub.id)); removed += 1; continue; }
    await db.pipeline(saveLastCommands(sub.id, taunts.get(caseOrFirst(sub.caseId).id)));
    const push = await sendPush(vapid, sub.endpoint, { fetchImpl: pushFetch ?? fetchImpl });
    if (push.ok) sent += 1;
    if (push.gone) { await db.pipeline(forgetCommands(sub.id)); removed += 1; }
  }
  return { subscribers: ids.length, sent, removed };
}

export function createCronHandler(deps = {}) {
  return async function handler(req, res) {
    try {
      const env = deps.env ?? process.env;
      if (req.method !== 'GET') throw new HttpError(405, 'method_not_allowed');
      if (!authorized(req, env.CRON_SECRET)) throw new HttpError(401, 'unauthorized');
      const db = deps.db !== undefined ? deps.db : createDb(env);
      const vapid = resolveVapid(env);
      if (!db || !vapid) throw new HttpError(503, 'push_unavailable');
      const summary = await runDailyTaunts({ db, vapid, env, fetchImpl: deps.fetchImpl ?? globalThis.fetch, pushFetch: deps.pushFetch });
      console.log(JSON.stringify({ evt: 'push_cron', ...summary }));
      sendJson(res, 200, { ok: true, ...summary });
    } catch (error) {
      if (error instanceof HttpError) { sendJson(res, error.status, { error: error.code }); return; }
      console.error(JSON.stringify({ evt: 'push_cron_error', message: String(error?.message ?? error) }));
      sendJson(res, 500, { error: 'server_error' });
    }
  };
}

export default createCronHandler();
