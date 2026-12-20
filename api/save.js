// POST /api/save: the cloud save in the database.
//   { action: 'put', code, save }  stores the player's progress under their save code (kept 90 days)
//   { action: 'get', code }        returns it, so the same game can continue on another device
//   { action: 'delete', code }     removes it ("Delete all saved data" in Settings)
// The save code is random and anonymous. A save holds the detective name the player chose and their progress;
// no emails, accounts or IP addresses are stored.
import { HttpError, readJsonBody, sendJson, clientIp } from './_lib/http.js';
import { createRateLimiter } from './_lib/limits.js';
import { createDb } from './_lib/db.js';
import { sharedRateLimit } from './_lib/metrics.js';
import { isSaveCode } from '../prototype/src/cloud/saveCode.js';

export const SAVE_TTL_SEC = 90 * 24 * 60 * 60;
export const MAX_SAVE_BYTES = 60_000;
const MAX_BODY_BYTES = 64 * 1024;
const RATE_LIMIT_PER_MIN = 30;
const WRITE_LIMIT_PER_MIN = 10; // backups are sent at most every 8 s, so a real player stays well under this
const ACTIONS = new Set(['put', 'get', 'delete']);
const saveKey = (code) => `save:${code}`;

/** @returns {{ ok: true, value: object } | { ok: false, errors: string[] }} */
export function parseSaveRequest(body) {
  const errors = [];
  if (!ACTIONS.has(body.action)) errors.push('action: must be put, get or delete');
  if (!isSaveCode(body.code)) errors.push('code: not a valid save code');
  let saveJson = null;
  if (body.action === 'put') {
    const save = body.save;
    if (!save || typeof save !== 'object' || Array.isArray(save) || !Number.isInteger(save.version)) {
      errors.push('save: must be a game save object');
    } else {
      saveJson = JSON.stringify(save);
      if (Buffer.byteLength(saveJson, 'utf8') > MAX_SAVE_BYTES) errors.push('save: too large');
    }
  }
  return errors.length ? { ok: false, errors } : { ok: true, value: { action: body.action, code: body.code, saveJson } };
}

async function run(db, { action, code, saveJson }, now) {
  if (action === 'put') {
    const savedAt = new Date(now).toISOString();
    const rows = await db.pipeline([
      ['SET', saveKey(code), JSON.stringify({ savedAt, save: JSON.parse(saveJson) }), 'EX', SAVE_TTL_SEC],
      ['HINCRBY', 'game:stats', 'saves_written', 1],
    ]);
    return rows ? { status: 200, body: { ok: true, savedAt } } : null;
  }
  if (action === 'get') {
    const rows = await db.pipeline([['GET', saveKey(code)]]);
    if (!rows) return null;
    if (rows[0] === null) return { status: 404, body: { error: 'not_found' } };
    try {
      const stored = JSON.parse(rows[0]);
      return { status: 200, body: { ok: true, savedAt: stored.savedAt, save: stored.save } };
    } catch {
      return { status: 404, body: { error: 'not_found' } };
    }
  }
  const rows = await db.pipeline([['DEL', saveKey(code)]]);
  return rows ? { status: 200, body: { ok: true, deleted: rows[0] === 1 } } : null;
}

export function createSaveHandler(deps = {}) {
  const limiter = deps.limiter ?? createRateLimiter({ limit: RATE_LIMIT_PER_MIN });
  const writeLimiter = createRateLimiter({ limit: WRITE_LIMIT_PER_MIN });
  return async function handler(req, res) {
    try {
      if (req.method !== 'POST') throw new HttpError(405, 'method_not_allowed');
      const db = deps.db !== undefined ? deps.db : createDb(deps.env ?? process.env);
      const ip = clientIp(req);
      const gate = (await sharedRateLimit(db, 'save', ip, { limit: RATE_LIMIT_PER_MIN })) ?? limiter(ip);
      if (!gate.ok) {
        sendJson(res, 429, { error: 'rate_limited' }, { 'retry-after': String(gate.retryAfterSec) });
        return;
      }
      const parsed = parseSaveRequest(await readJsonBody(req, MAX_BODY_BYTES));
      if (!parsed.ok) throw new HttpError(400, 'invalid_input', parsed.errors);
      if (!db) throw new HttpError(503, 'database_unavailable');
      if (parsed.value.action === 'put') {
        const writes = (await sharedRateLimit(db, 'save-put', ip, { limit: WRITE_LIMIT_PER_MIN })) ?? writeLimiter(ip);
        if (!writes.ok) {
          sendJson(res, 429, { error: 'rate_limited' }, { 'retry-after': String(writes.retryAfterSec) });
          return;
        }
      }
      const outcome = await run(db, parsed.value, (deps.now ?? Date.now)());
      if (!outcome) throw new HttpError(503, 'database_unavailable');
      console.log(JSON.stringify({ evt: 'cloud_save', action: parsed.value.action, status: outcome.status }));
      sendJson(res, outcome.status, outcome.body);
    } catch (error) {
      if (error instanceof HttpError) {
        sendJson(res, error.status, { error: error.code, details: error.details }, error.status === 405 ? { allow: 'POST' } : {});
        return;
      }
      console.error(JSON.stringify({ evt: 'save_error', message: String(error?.message ?? error) }));
      sendJson(res, 500, { error: 'server_error' });
    }
  };
}

export default createSaveHandler();
