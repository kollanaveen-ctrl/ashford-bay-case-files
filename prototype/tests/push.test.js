// Tests for Rowan Vale's push taunts: VAPID signing, the push-service allowlist, taunt validation and fallback,
// /api/push, the daily cron, and the browser client. Push services, the model and the database are all faked.
import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync, createPublicKey, verify } from 'node:crypto';
import { isPushEndpoint, resolveVapid, vapidJwt, sendPush } from '../../api/_lib/webpush.js';
import { makeTaunt } from '../../api/_lib/pushStore.js';
import { createPushHandler, parsePushRequest } from '../../api/push.js';
import { createCronHandler } from '../../api/push-cron.js';
import { validateTaunt, authoredTaunts, TAUNT_MAX } from '../src/ai/taunt.js';
import { base64UrlToBytes, pushSupport, createPush } from '../src/cloud/push.js';
import { CASES } from '../src/data/cases.js';
import { fakeDb } from './fakeDb.js';

const realLog = console.log;
const realError = console.error;
afterEach(() => { console.log = realLog; console.error = realError; });
const quiet = () => { console.log = () => {}; console.error = () => {}; };

function vapidEnv() {
  const { privateKey, publicKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
  const jwk = privateKey.export({ format: 'jwk' });
  const point = Buffer.concat([Buffer.from([4]), Buffer.from(jwk.x, 'base64url'), Buffer.from(jwk.y, 'base64url')]);
  return { VAPID_PUBLIC_KEY: point.toString('base64url'), VAPID_PRIVATE_KEY: jwk.d, publicKeyObject: publicKey };
}
const ENV = vapidEnv();
const VAPID = resolveVapid(ENV);
const ENDPOINT = 'https://fcm.googleapis.com/fcm/send/abc123';
const case1 = CASES.case01;

let ipCounter = 0;
function call(handler, body, { method = 'POST', ip, headers = {} } = {}) {
  ipCounter += 1;
  const req = { method, headers: { 'x-forwarded-for': ip ?? `10.7.0.${ipCounter}`, ...headers }, body: body === undefined ? undefined : JSON.stringify(body) };
  return new Promise((resolve) => {
    const res = {
      statusCode: 0, headers: {},
      setHeader(k, v) { this.headers[k.toLowerCase()] = v; },
      end(payload) { resolve({ status: this.statusCode, headers: this.headers, body: JSON.parse(payload) }); },
    };
    handler(req, res);
  });
}
const pushReply = (status) => { const sent = []; const fn = async (url, init) => { sent.push({ url, init }); return { status }; }; fn.sent = sent; return fn; };

// ---- Web Push (VAPID) ----

test('only https endpoints on known browser push services are accepted (no SSRF)', () => {
  assert.ok(isPushEndpoint(ENDPOINT));
  assert.ok(isPushEndpoint('https://updates.push.services.mozilla.com/wpush/v2/x'));
  assert.ok(isPushEndpoint('https://wns2-par02p.notify.windows.com/w/?token=x'));
  assert.ok(isPushEndpoint('https://web.push.apple.com/abc'));
  for (const bad of ['http://fcm.googleapis.com/x', 'https://evil.example/x', 'https://fcm.googleapis.com.evil.example/x',
    'https://fcm.googleapis.com:8443/x', 'https://user@fcm.googleapis.com/x', 'https://127.0.0.1/x', 42, null, `https://fcm.googleapis.com/${'a'.repeat(1001)}`]) {
    assert.equal(isPushEndpoint(bad), false, String(bad));
  }
});

test('VAPID keys load from the environment; broken or missing keys mean no push', () => {
  assert.equal(VAPID.publicKey, ENV.VAPID_PUBLIC_KEY);
  assert.equal(resolveVapid({}), null);
  assert.equal(resolveVapid({ VAPID_PUBLIC_KEY: 'short', VAPID_PRIVATE_KEY: ENV.VAPID_PRIVATE_KEY }), null);
});

test('the VAPID JWT is ES256-signed by our key, for the push service origin, and expires', () => {
  const jwt = vapidJwt(VAPID, 'https://fcm.googleapis.com', 1_800_000_000);
  const [h, c, s] = jwt.split('.');
  assert.deepEqual(JSON.parse(Buffer.from(h, 'base64url')), { typ: 'JWT', alg: 'ES256' });
  const claims = JSON.parse(Buffer.from(c, 'base64url'));
  assert.equal(claims.aud, 'https://fcm.googleapis.com');
  assert.equal(claims.exp, 1_800_000_000 + 12 * 3600);
  assert.match(claims.sub, /^https:\/\//);
  const ok = verify('sha256', Buffer.from(`${h}.${c}`), { key: createPublicKey(ENV.publicKeyObject.export({ format: 'pem', type: 'spki' })), dsaEncoding: 'ieee-p1363' }, Buffer.from(s, 'base64url'));
  assert.equal(ok, true);
});

test('sendPush posts an empty push with VAPID auth; 404/410 mean the subscription is gone', async () => {
  const ok = pushReply(201);
  assert.deepEqual(await sendPush(VAPID, ENDPOINT, { fetchImpl: ok }), { ok: true, gone: false, status: 201 });
  const { url, init } = ok.sent[0];
  assert.equal(url, ENDPOINT);
  assert.match(init.headers.authorization, new RegExp(`^vapid t=[^,]+, k=${VAPID.publicKey}$`));
  assert.equal(init.headers.ttl, String(6 * 3600));
  assert.equal(init.body, undefined);
  assert.equal((await sendPush(VAPID, ENDPOINT, { fetchImpl: pushReply(410) })).gone, true);
  assert.equal((await sendPush(VAPID, ENDPOINT, { fetchImpl: pushReply(404) })).gone, true);
  const broken = await sendPush(VAPID, ENDPOINT, { fetchImpl: async () => { throw new Error('offline'); } });
  assert.deepEqual(broken, { ok: false, gone: false, status: 0 });
  let called = false;
  assert.equal((await sendPush(VAPID, 'https://evil.example/x', { fetchImpl: async () => { called = true; } })).gone, true);
  assert.equal(called, false);
});

// ---- Taunts ----

test('validateTaunt accepts a short in-character line and rejects links, guilt, spoilers, suspects, emoji and long text', () => {
  assert.deepEqual(validateTaunt({ line: 'Still stuck on Hook, Line and Sinker, Officer? I am two steps ahead.' }, case1).ok, true);
  const bad = [
    'Check www.example.com, Officer.', 'The killer is closer than you think.', 'Eli is sweating, Officer.',
    'Tidecaller, Officer. Remember the name.', 'Catch me if you can 🕵️', 'x'.repeat(TAUNT_MAX + 1), '',
  ];
  bad.forEach((line) => assert.equal(validateTaunt({ line }, case1).ok, false, line));
  assert.equal(validateTaunt(null, case1).ok, false);
});

test('every authored taunt names its case and passes the same validation', () => {
  Object.values(CASES).forEach((c) => authoredTaunts(c).forEach((line) => {
    assert.ok(line.includes(c.title));
    assert.equal(validateTaunt({ line }, c).ok, true, line);
  }));
});

const openRouter = (content) => async () => ({ ok: true, status: 200, json: async () => ({ model: 'm:free', choices: [{ message: { content: JSON.stringify(content) } }], usage: { prompt_tokens: 120, completion_tokens: 40 } }) });

test('makeTaunt: a valid AI line is live; no model or a failed check falls back to an authored taunt', async () => {
  quiet();
  const live = await makeTaunt(case1, { env: { OPENROUTER_API_KEY: 'k' }, fetchImpl: openRouter({ line: 'The tide keeps time better than you, Officer.' }) });
  assert.equal(live.source, 'live');
  assert.equal(live.body, 'The tide keeps time better than you, Officer.');
  assert.equal(live.title, 'Rowan Vale');
  const none = await makeTaunt(case1, { env: {}, rng: () => 0 });
  assert.equal(none.source, 'offline');
  assert.equal(none.fallbackReason, 'no_credentials');
  assert.equal(none.body, authoredTaunts(case1)[0]);
  const guilty = await makeTaunt(case1, { env: { OPENROUTER_API_KEY: 'k' }, fetchImpl: openRouter({ line: 'The culprit is Eli, Officer.' }) });
  assert.equal(guilty.source, 'offline');
  assert.equal(guilty.fallbackReason, 'validation_failed');
});

// ---- /api/push ----

const handlerWith = (db, pushFetch, env = ENV) => createPushHandler({ db, env, pushFetch, fetchImpl: async () => { throw new Error('no model in tests'); } });

test('GET returns the public key; without VAPID keys push is unavailable', async () => {
  const r = await call(handlerWith(fakeDb(), pushReply(201)), undefined, { method: 'GET' });
  assert.deepEqual(r.body, { ok: true, publicKey: ENV.VAPID_PUBLIC_KEY });
  assert.equal((await call(handlerWith(fakeDb(), pushReply(201), {}), undefined, { method: 'GET' })).status, 503);
});

test('request validation: unknown actions and non-push endpoints are 400', () => {
  assert.equal(parsePushRequest({ action: 'subscribe', subscription: { endpoint: ENDPOINT } }).ok, true);
  assert.equal(parsePushRequest({ action: 'blast', endpoint: ENDPOINT }).ok, false);
  assert.equal(parsePushRequest({ action: 'taunt', endpoint: 'https://evil.example/x' }).ok, false);
  assert.equal(parsePushRequest({ action: 'taunt', endpoint: ENDPOINT, caseId: 7 }).ok, false);
});

test('subscribe, taunt, latest, unsubscribe: the full flow, recorded in the AI track record', async () => {
  quiet();
  const db = fakeDb();
  const push = pushReply(201);
  const handler = handlerWith(db, push);
  assert.equal((await call(handler, { action: 'subscribe', subscription: { endpoint: ENDPOINT, keys: {} }, caseId: 'case02' })).status, 200);
  assert.equal(db.data.get('push:subs').size, 1);
  const taunt = await call(handler, { action: 'taunt', endpoint: ENDPOINT });
  assert.equal(taunt.status, 200);
  assert.equal(taunt.body.sent, true);
  assert.equal(taunt.body.source, 'offline'); // the model is unreachable in tests, so an authored line
  assert.ok(taunt.body.body.includes(CASES.case02.title), 'uses the case the player follows');
  assert.equal(push.sent.length, 1);
  assert.equal(db.data.get('ai:stats:taunt').get('calls'), 1);
  const latest = await call(handler, { action: 'latest', endpoint: ENDPOINT });
  assert.deepEqual(latest.body, { ok: true, title: 'Rowan Vale', body: taunt.body.body });
  assert.equal((await call(handler, { action: 'unsubscribe', endpoint: ENDPOINT })).status, 200);
  assert.equal(db.data.get('push:subs').size, 0);
  assert.equal((await call(handler, { action: 'taunt', endpoint: ENDPOINT })).status, 404);
});

test('latest without a stored taunt still gives the service worker a default line', async () => {
  const r = await call(handlerWith(fakeDb(), pushReply(201)), { action: 'latest', endpoint: ENDPOINT });
  assert.equal(r.body.title, 'Rowan Vale');
  assert.ok(r.body.body.length > 10);
});

test('a subscription the push service reports gone (410) is deleted', async () => {
  quiet();
  const db = fakeDb();
  const handler = handlerWith(db, pushReply(410));
  await call(handler, { action: 'subscribe', subscription: { endpoint: ENDPOINT } });
  const r = await call(handler, { action: 'taunt', endpoint: ENDPOINT });
  assert.equal(r.body.gone, true);
  assert.equal(db.data.get('push:subs').size, 0);
});

test('taunts are limited to 3 a minute per client (each is an AI call); no database means 503', async () => {
  quiet();
  const db = fakeDb();
  const handler = handlerWith(db, pushReply(201));
  await call(handler, { action: 'subscribe', subscription: { endpoint: ENDPOINT } }, { ip: '9.9.9.9' });
  let last;
  for (let i = 0; i < 4; i += 1) last = await call(handler, { action: 'taunt', endpoint: ENDPOINT }, { ip: '9.9.9.9' });
  assert.equal(last.status, 429);
  assert.equal((await call(createPushHandler({ db: null, env: ENV }), { action: 'latest', endpoint: ENDPOINT })).status, 503);
});

// ---- Daily cron ----

test('the cron needs the secret; it sends to every subscriber with one AI call per case and cleans up', async () => {
  quiet();
  const db = fakeDb();
  const subscribe = handlerWith(db, pushReply(201));
  const second = 'https://updates.push.services.mozilla.com/wpush/v2/second';
  await call(subscribe, { action: 'subscribe', subscription: { endpoint: ENDPOINT }, caseId: 'case01' });
  await call(subscribe, { action: 'subscribe', subscription: { endpoint: second }, caseId: 'case01' });
  db.data.get('push:subs').add('stale-id-without-record');
  const env = { ...ENV, CRON_SECRET: 'cron-secret' };
  const sent = [];
  const pushFetch = async (url) => { sent.push(url); return { status: url === second ? 410 : 201 }; };
  const cron = createCronHandler({ db, env, pushFetch, fetchImpl: async () => { throw new Error('no model'); } });
  assert.equal((await call(cron, undefined, { method: 'GET' })).status, 401);
  assert.equal((await call(cron, undefined, { method: 'GET', headers: { authorization: 'Bearer wrong-secret!' } })).status, 401);
  const r = await call(cron, undefined, { method: 'GET', headers: { authorization: 'Bearer cron-secret' } });
  assert.equal(r.status, 200);
  assert.deepEqual({ subscribers: r.body.subscribers, sent: r.body.sent, removed: r.body.removed }, { subscribers: 3, sent: 1, removed: 2 });
  assert.equal(sent.length, 2);
  assert.equal(db.data.get('ai:stats:taunt').get('calls'), 1, 'one AI taunt shared by both case 1 subscribers');
  assert.equal(db.data.get('push:subs').size, 1);
  const noSecret = createCronHandler({ db, env: ENV });
  assert.equal((await call(noSecret, undefined, { method: 'GET', headers: { authorization: 'Bearer ' } })).status, 401);
});

// ---- Browser client ----

test('base64UrlToBytes decodes the VAPID key to its 65 bytes', () => {
  const bytes = base64UrlToBytes(ENV.VAPID_PUBLIC_KEY);
  assert.equal(bytes.length, 65);
  assert.equal(bytes[0], 4);
});

test('pushSupport explains missing support, including iPhone without the Home Screen app', () => {
  assert.equal(pushSupport({ navigator: { userAgent: 'Firefox' } }), 'no_support');
  assert.equal(pushSupport({ navigator: { userAgent: 'iPhone OS 18' } }), 'ios_needs_install');
  assert.equal(pushSupport({ navigator: { serviceWorker: {} }, PushManager: {}, Notification: {} }), 'ok');
});

function fakeBrowser({ permission = 'granted' } = {}) {
  let subscription = null;
  const pushManager = {
    getSubscription: async () => subscription,
    subscribe: async (opts) => { subscription = { endpoint: ENDPOINT, options: opts, toJSON: () => ({ endpoint: ENDPOINT, keys: {} }), unsubscribe: async () => { subscription = null; return true; } }; return subscription; },
  };
  const reg = { pushManager };
  const env = {
    navigator: { serviceWorker: { register: async () => reg, getRegistration: async () => reg } },
    PushManager: {}, Notification: { requestPermission: async () => permission },
  };
  return { env, sub: () => subscription };
}

test('client: enable subscribes with the server key; denied permission is reported; tauntNow and disable work', async () => {
  const posts = [];
  const fetchImpl = async (url, init) => {
    if (init.method === 'GET') return { ok: true, status: 200, json: async () => ({ ok: true, publicKey: ENV.VAPID_PUBLIC_KEY }) };
    const body = JSON.parse(init.body);
    posts.push(body);
    const reply = body.action === 'taunt' ? { ok: true, sent: true, source: 'live', body: 'Your move, Officer.' } : { ok: true };
    return { ok: true, status: 200, json: async () => reply };
  };
  const browser = fakeBrowser();
  const push = createPush({ env: browser.env, fetchImpl });
  assert.equal(await push.isOn(), false);
  assert.deepEqual(await push.enable('case03'), { ok: true });
  assert.equal(browser.sub().options.userVisibleOnly, true);
  assert.equal(browser.sub().options.applicationServerKey.length, 65);
  assert.deepEqual(posts[0], { action: 'subscribe', subscription: { endpoint: ENDPOINT, keys: {} }, caseId: 'case03' });
  assert.deepEqual(await push.tauntNow('case03'), { ok: true, source: 'live', body: 'Your move, Officer.' });
  assert.equal(await push.disable(), true);
  assert.equal(await push.isOn(), false);
  assert.equal(posts.at(-1).action, 'unsubscribe');
  const denied = createPush({ env: fakeBrowser({ permission: 'denied' }).env, fetchImpl });
  assert.deepEqual(await denied.enable('case01'), { ok: false, reason: 'denied' });
  assert.deepEqual(await createPush({ env: { navigator: {} }, fetchImpl }).enable('case01'), { ok: false, reason: 'no_support' });
});

test('taunts get more room to think: 2,500 tokens and a 25 s wait; unknown case ids fall back to case 1', async () => {
  quiet();
  let sent;
  const fetchImpl = async (url, init) => { sent = JSON.parse(init.body); return { ok: true, status: 200, json: async () => ({ choices: [{ message: { content: '{"line":"Your move, Officer."}' } }] }) }; };
  await makeTaunt(case1, { env: { OPENROUTER_API_KEY: 'k' }, fetchImpl });
  assert.equal(sent.max_tokens, 2500);
  const { caseOrFirst } = await import('../../api/_lib/pushStore.js');
  assert.equal(caseOrFirst('constructor'), CASES.case01);
  assert.equal(caseOrFirst('case03'), CASES.case03);
});

test('new subscriptions stop at the cap, but an existing subscriber can still re-subscribe', async () => {
  quiet();
  const db = fakeDb();
  const handler = handlerWith(db, pushReply(201));
  await call(handler, { action: 'subscribe', subscription: { endpoint: ENDPOINT } });
  const subs = db.data.get('push:subs');
  for (let i = 0; i < 499; i += 1) subs.add(`filler-${i}`);
  const fresh = await call(handler, { action: 'subscribe', subscription: { endpoint: 'https://fcm.googleapis.com/fcm/send/new' } });
  assert.equal(fresh.status, 503);
  assert.equal((await call(handler, { action: 'subscribe', subscription: { endpoint: ENDPOINT } })).status, 200);
});
