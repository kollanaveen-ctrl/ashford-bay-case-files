// Tests for the database layer: the Upstash REST client, AI metrics, the shared rate limit, /api/save, /api/stats,
// and the AI handler recording each call. The database is an in-memory fake; fetch is stubbed where the REST
// client itself is under test.
import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { createDb, resolveDbConfig, hashToCounts } from '../../api/_lib/db.js';
import { aiCallCommands, recordAiCall, summarizeRoute, sharedRateLimit, hashClient } from '../../api/_lib/metrics.js';
import { createSaveHandler, parseSaveRequest, MAX_SAVE_BYTES } from '../../api/save.js';
import { createStatsHandler } from '../../api/stats.js';
import { createAiHandler } from '../../api/_lib/handler.js';
import { suspectSpec } from '../../api/interrogate.js';

const realLog = console.log;
const realError = console.error;
afterEach(() => { console.log = realLog; console.error = realError; });
const quiet = () => { console.log = () => {}; console.error = () => {}; };

/** In-memory stand-in for Redis: enough commands for the game, plus a switch to simulate an outage. */
function fakeDb() {
  const data = new Map();
  const hash = (key) => { if (!data.has(key)) data.set(key, new Map()); return data.get(key); };
  const db = {
    data, down: false, calls: [],
    async pipeline(commands) {
      db.calls.push(commands);
      if (db.down) return null;
      return commands.map(([cmd, key, ...args]) => {
        if (cmd === 'HINCRBY') { const h = hash(key); h.set(args[0], (h.get(args[0]) ?? 0) + Number(args[1])); return h.get(args[0]); }
        if (cmd === 'HGETALL') return [...(data.get(key) ?? new Map())].flat().map(String);
        if (cmd === 'SET') { data.set(key, String(args[0])); return 'OK'; }
        if (cmd === 'GET') return data.has(key) ? data.get(key) : null;
        if (cmd === 'DEL') return data.delete(key) ? 1 : 0;
        if (cmd === 'INCR') { const n = Number(data.get(key) ?? 0) + 1; data.set(key, n); return n; }
        if (cmd === 'EXPIRE') return 1;
        throw new Error(`fake db: unknown command ${cmd}`);
      });
    },
  };
  return db;
}

let ipCounter = 0;
function call(handler, body, { method = 'POST', ip } = {}) {
  ipCounter += 1;
  const req = { method, headers: { 'x-forwarded-for': ip ?? `10.9.0.${ipCounter}` }, body: body === undefined ? undefined : JSON.stringify(body) };
  return new Promise((resolve) => {
    const res = {
      statusCode: 0, headers: {},
      setHeader(k, v) { this.headers[k.toLowerCase()] = v; },
      end(payload) { resolve({ status: this.statusCode, headers: this.headers, body: JSON.parse(payload) }); },
    };
    handler(req, res);
  });
}

const CODE = 'ABCD-EFGH-JKMN';
const SAVE = { version: 9, profile: { name: 'Ada' }, progress: { doneTasks: ['t1'] } };

// ---- REST client ----

test('database config: needs an https URL and a token; supports both Vercel and Upstash variable names', () => {
  assert.equal(resolveDbConfig({}), null);
  assert.equal(resolveDbConfig({ KV_REST_API_URL: 'http://insecure.example', KV_REST_API_TOKEN: 't' }), null);
  assert.deepEqual(resolveDbConfig({ KV_REST_API_URL: 'https://db.example/', KV_REST_API_TOKEN: 't' }), { url: 'https://db.example', token: 't' });
  assert.deepEqual(resolveDbConfig({ UPSTASH_REDIS_REST_URL: 'https://u.example', UPSTASH_REDIS_REST_TOKEN: 'u' }), { url: 'https://u.example', token: 'u' });
  assert.equal(createDb({}), null);
});

test('pipeline sends every command in one request with the bearer token and returns the results', async () => {
  let sent;
  const fetchImpl = async (url, init) => { sent = { url, init }; return { ok: true, json: async () => [{ result: 1 }, { result: 'OK' }] }; };
  const db = createDb({ KV_REST_API_URL: 'https://db.example', KV_REST_API_TOKEN: 'secret' }, { fetchImpl });
  const rows = await db.pipeline([['INCR', 'k'], ['EXPIRE', 'k', 70]]);
  assert.deepEqual(rows, [1, 'OK']);
  assert.equal(sent.url, 'https://db.example/pipeline');
  assert.equal(sent.init.headers.authorization, 'Bearer secret');
  assert.deepEqual(JSON.parse(sent.init.body), [['INCR', 'k'], ['EXPIRE', 'k', '70']]);
});

test('pipeline returns null (never throws) on HTTP errors, command errors, network errors and timeouts', async () => {
  quiet();
  const env = { KV_REST_API_URL: 'https://db.example', KV_REST_API_TOKEN: 't' };
  const http500 = createDb(env, { fetchImpl: async () => ({ ok: false, status: 500 }) });
  const cmdError = createDb(env, { fetchImpl: async () => ({ ok: true, json: async () => [{ error: 'WRONGTYPE' }] }) });
  const network = createDb(env, { fetchImpl: async () => { throw new TypeError('fetch failed'); } });
  const slow = createDb(env, { timeoutMs: 20, fetchImpl: (url, init) => new Promise((_, reject) => init.signal.addEventListener('abort', () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' })))) });
  for (const db of [http500, cmdError, network, slow]) assert.equal(await db.pipeline([['GET', 'k']]), null);
});

test('hashToCounts turns a Redis hash reply into numbers', () => {
  assert.deepEqual(hashToCounts(['calls', '3', 'live', '2']), { calls: 3, live: 2 });
  assert.deepEqual(hashToCounts(null), {});
});

// ---- AI metrics ----

test('a live call records calls, live, latency and tokens; an offline call records its fallback reason', () => {
  const live = aiCallCommands('rival', { source: 'live', latencyMs: 2400, usage: { input: 370, output: 90 } });
  assert.deepEqual(live, [
    ['HINCRBY', 'ai:stats:rival', 'calls', 1], ['HINCRBY', 'ai:stats:rival', 'live', 1],
    ['HINCRBY', 'ai:stats:rival', 'latency_ms_total', 2400],
    ['HINCRBY', 'ai:stats:rival', 'tokens_in', 370], ['HINCRBY', 'ai:stats:rival', 'tokens_out', 90],
  ]);
  const offline = aiCallCommands('interrogate', { source: 'offline', fallbackReason: 'timeout', latencyMs: 13000 });
  assert.deepEqual(offline, [
    ['HINCRBY', 'ai:stats:interrogate', 'calls', 1], ['HINCRBY', 'ai:stats:interrogate', 'offline', 1],
    ['HINCRBY', 'ai:stats:interrogate', 'reason:timeout', 1],
  ]);
});

test('metrics never store anything that is not a plain reason code, and cached answers do not skew latency', () => {
  const odd = aiCallCommands('rival', { source: 'offline', fallbackReason: 'http_500; DROP <script>' });
  assert.ok(odd.every(([, , field]) => !field.includes('<')));
  const cached = aiCallCommands('rival', { source: 'live', cached: true, latencyMs: 0 });
  assert.ok(cached.some(([, , field]) => field === 'cached'));
  assert.ok(!cached.some(([, , field]) => field === 'latency_ms_total'));
});

test('summarizeRoute: live rate, average live latency (cached answers excluded), fallback reasons by count', () => {
  const s = summarizeRoute({ calls: 10, live: 8, offline: 2, cached: 2, latency_ms_total: 54000, tokens_in: 3000, tokens_out: 900, 'reason:timeout': 1, 'reason:validation_failed': 1 });
  assert.equal(s.liveRate, 80);
  assert.equal(s.avgLiveLatencyMs, 9000);
  assert.deepEqual(s.fallbackReasons.map((r) => r.reason).sort(), ['timeout', 'validation_failed']);
  assert.equal(summarizeRoute({}).liveRate, null);
});

test('recordAiCall writes to the database, and reports false with no database or when it is down', async () => {
  const db = fakeDb();
  assert.equal(await recordAiCall(db, 'rival', { source: 'live', latencyMs: 1000 }), true);
  assert.equal(db.data.get('ai:stats:rival').get('calls'), 1);
  assert.equal(await recordAiCall(null, 'rival', { source: 'live' }), false);
  db.down = true;
  assert.equal(await recordAiCall(db, 'rival', { source: 'live' }), false);
});

// ---- Shared rate limit ----

test('shared rate limit: the 21st request in a minute is refused; IPs are stored only as hashes', async () => {
  const db = fakeDb();
  const now = 1_700_000_000_000;
  for (let i = 0; i < 20; i += 1) assert.equal((await sharedRateLimit(db, 'rival', '1.2.3.4', { limit: 20, now })).ok, true);
  const blocked = await sharedRateLimit(db, 'rival', '1.2.3.4', { limit: 20, now });
  assert.equal(blocked.ok, false);
  assert.ok(blocked.retryAfterSec >= 1 && blocked.retryAfterSec <= 60);
  assert.ok([...db.data.keys()].every((k) => !k.includes('1.2.3.4')));
  assert.ok(db.data.has(`rl:rival:${hashClient('1.2.3.4')}:${Math.floor(now / 60000)}`));
});

test('shared rate limit answers null when there is no database or it is down (caller uses its memory limit)', async () => {
  assert.equal(await sharedRateLimit(null, 'rival', 'ip', { limit: 20 }), null);
  const db = fakeDb();
  db.down = true;
  assert.equal(await sharedRateLimit(db, 'rival', 'ip', { limit: 20 }), null);
});

// ---- /api/save ----

test('save request validation: action, code format, save shape and size', () => {
  assert.equal(parseSaveRequest({ action: 'put', code: CODE, save: SAVE }).ok, true);
  assert.equal(parseSaveRequest({ action: 'get', code: CODE }).ok, true);
  assert.equal(parseSaveRequest({ action: 'drop', code: CODE }).ok, false);
  assert.equal(parseSaveRequest({ action: 'get', code: 'abcd-efgh-jkmn' }).ok, false);
  assert.equal(parseSaveRequest({ action: 'get', code: 'ABCD-EFGH-JKM0' }).ok, false); // 0 is not in the alphabet
  assert.equal(parseSaveRequest({ action: 'put', code: CODE, save: [] }).ok, false);
  assert.equal(parseSaveRequest({ action: 'put', code: CODE, save: { profile: {} } }).ok, false);
  const huge = { version: 9, blob: 'x'.repeat(MAX_SAVE_BYTES) };
  assert.deepEqual(parseSaveRequest({ action: 'put', code: CODE, save: huge }).errors, ['save: too large']);
});

test('put then get returns the same save on another device; delete removes it; unknown codes are 404', async () => {
  quiet();
  const db = fakeDb();
  const handler = createSaveHandler({ db, now: () => Date.UTC(2026, 11, 21, 9, 0) });
  const put = await call(handler, { action: 'put', code: CODE, save: SAVE });
  assert.equal(put.status, 200);
  assert.equal(put.body.savedAt, '2026-12-21T09:00:00.000Z');
  const got = await call(handler, { action: 'get', code: CODE });
  assert.equal(got.status, 200);
  assert.deepEqual(got.body.save, SAVE);
  assert.equal(db.data.get('game:stats').get('saves_written'), 1);
  const del = await call(handler, { action: 'delete', code: CODE });
  assert.deepEqual(del.body, { ok: true, deleted: true });
  assert.equal((await call(handler, { action: 'get', code: CODE })).status, 404);
});

test('save API: 400 for bad input, 405 for GET, 503 with no database or when it is down', async () => {
  quiet();
  const db = fakeDb();
  const handler = createSaveHandler({ db });
  assert.equal((await call(handler, { action: 'get', code: 'nope' })).status, 400);
  const wrongMethod = await call(handler, undefined, { method: 'GET' });
  assert.equal(wrongMethod.status, 405);
  assert.equal(wrongMethod.headers.allow, 'POST');
  assert.equal((await call(createSaveHandler({ db: null }), { action: 'get', code: CODE })).status, 503);
  db.down = true;
  assert.equal((await call(handler, { action: 'put', code: CODE, save: SAVE })).status, 503);
});

test('save API rate limit: the 31st request in a minute from one client gets 429', async () => {
  quiet();
  const handler = createSaveHandler({ db: fakeDb() });
  let last;
  for (let i = 0; i < 31; i += 1) last = await call(handler, { action: 'get', code: CODE }, { ip: '7.7.7.7' });
  assert.equal(last.status, 429);
  assert.ok(Number(last.headers['retry-after']) >= 1);
});

// ---- /api/stats ----

test('stats API: per-route and overall AI record plus cloud saves; 503 without a database', async () => {
  const db = fakeDb();
  await recordAiCall(db, 'rival', { source: 'live', latencyMs: 3000, usage: { input: 400, output: 100 } });
  await recordAiCall(db, 'interrogate', { source: 'live', latencyMs: 9000 });
  await recordAiCall(db, 'interrogate', { source: 'offline', fallbackReason: 'timeout' });
  const r = await call(createStatsHandler({ db }), undefined, { method: 'GET' });
  assert.equal(r.status, 200);
  assert.equal(r.body.overall.calls, 3);
  assert.equal(r.body.overall.live, 2);
  assert.equal(r.body.overall.avgLiveLatencyMs, 6000);
  assert.equal(r.body.routes.interrogate.fallbackReasons[0].reason, 'timeout');
  assert.equal(r.body.savesWritten, 0);
  assert.equal((await call(createStatsHandler({ db: null }), undefined, { method: 'GET' })).status, 503);
  assert.equal((await call(createStatsHandler({ db }), {}, { method: 'POST' })).status, 405);
});

// ---- The AI handler records every answer ----

test('each AI answer is recorded in the database, and the game still answers when the database is down', async () => {
  quiet();
  const db = fakeDb();
  const handler = createAiHandler(suspectSpec, { db, env: {} });
  const body = { caseId: 'case01', suspectId: 'nora', question: 'Where were you at midnight?', progress: { suspects: ['nora'] } };
  const first = await call(handler, body);
  assert.equal(first.status, 200);
  assert.equal(first.body.source, 'offline'); // no model credentials in tests
  assert.equal(first.body.recorded, true);
  assert.equal(db.data.get('ai:stats:interrogate').get('reason:no_credentials'), 1);
  db.down = true;
  const second = await call(handler, body);
  assert.equal(second.status, 200);
  assert.equal(second.body.recorded, false);
});

test('the AI handler uses the shared database rate limit when the database answers', async () => {
  quiet();
  const db = fakeDb();
  const handler = createAiHandler(suspectSpec, { db, env: {} });
  const body = { caseId: 'case01', suspectId: 'nora', question: 'Hello?', progress: { suspects: ['nora'] } };
  let last;
  for (let i = 0; i < 21; i += 1) last = await call(handler, body, { ip: '8.8.4.4' });
  assert.equal(last.status, 429);
  assert.ok([...db.data.keys()].some((k) => k.startsWith('rl:interrogate:')));
});

test('save writes have their own lower limit: the 11th backup in a minute gets 429, reads still work', async () => {
  quiet();
  const handler = createSaveHandler({ db: fakeDb() });
  let last;
  for (let i = 0; i < 11; i += 1) last = await call(handler, { action: 'put', code: CODE, save: SAVE }, { ip: '6.6.6.6' });
  assert.equal(last.status, 429);
  assert.equal((await call(handler, { action: 'get', code: CODE }, { ip: '6.6.6.6' })).status, 200);
});

test('stats API is rate limited too (31st request in a minute gets 429)', async () => {
  const handler = createStatsHandler({ db: fakeDb() });
  let last;
  for (let i = 0; i < 31; i += 1) last = await call(handler, undefined, { method: 'GET', ip: '5.5.5.5' });
  assert.equal(last.status, 429);
});
