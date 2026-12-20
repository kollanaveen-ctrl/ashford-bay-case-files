// Tests for the browser side of the cloud save: save codes, the debounced backup, loading on another device,
// and that failures never throw.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CODE_ALPHABET, isSaveCode, normalizeSaveCode, generateSaveCode } from '../src/cloud/saveCode.js';
import { createCloudSave, CODE_KEY } from '../src/cloud/cloudSave.js';
import { fetchAiStats, describeRecord } from '../src/cloud/aiStats.js';

// ---- Save codes ----

test('generated codes are well formed and use only the look-alike-free alphabet', () => {
  for (let i = 0; i < 200; i += 1) {
    const code = generateSaveCode();
    assert.ok(isSaveCode(code), code);
  }
  assert.ok(!/[01OIL]/.test(CODE_ALPHABET));
});

test('generation rejects biased bytes (>= 248) instead of wrapping them', () => {
  let call = 0;
  const fill = (bytes) => bytes.map(() => (call++ % 2 === 0 ? 255 : 0)); // every other byte must be thrown away
  const code = generateSaveCode(fill);
  assert.equal(code, 'AAAA-AAAA-AAAA');
});

test('normalizeSaveCode accepts what players type and rejects anything else', () => {
  assert.equal(normalizeSaveCode(' abcd efgh jkmn '), 'ABCD-EFGH-JKMN');
  assert.equal(normalizeSaveCode('ABCDEFGHJKMN'), 'ABCD-EFGH-JKMN');
  assert.equal(normalizeSaveCode('ABCD-EFGH-JKM'), null);
  assert.equal(normalizeSaveCode('ABCD-EFGH-JKM1'), null);
  assert.equal(normalizeSaveCode(null), null);
});

// ---- Cloud save client ----

function harness(fetchImpl) {
  const keys = new Map();
  const timers = [];
  const cloud = createCloudSave({
    readKey: (k) => keys.get(k) ?? null,
    writeKey: (k, v) => { keys.set(k, v); return true; },
    fetchImpl,
    makeCode: () => 'QQQQ-RRRR-SSSS',
    setTimer: (fn) => { timers.push(fn); return timers.length; },
    clearTimer: (id) => { timers[id - 1] = null; },
  });
  const runTimers = async () => { timers.splice(0).forEach((fn) => fn?.()); await new Promise((r) => setTimeout(r, 0)); };
  return { cloud, keys, runTimers };
}

const reply = (status, body) => async () => ({ status, ok: status < 400, json: async () => body });

test('the save code is created once and then reused', () => {
  const { cloud, keys } = harness(reply(200, {}));
  assert.equal(cloud.code(), 'QQQQ-RRRR-SSSS');
  keys.set(CODE_KEY, 'ABCD-EFGH-JKMN');
  assert.equal(cloud.code(), 'ABCD-EFGH-JKMN');
});

test('a burst of saves becomes one backup with the latest state, and the status becomes saved', async () => {
  const sent = [];
  const fetchImpl = async (url, init) => { sent.push(JSON.parse(init.body)); return { status: 200, ok: true, json: async () => ({ ok: true, savedAt: '2026-12-21T09:00:00.000Z' }) }; };
  const { cloud, runTimers } = harness(fetchImpl);
  const seen = [];
  cloud.onStatus((s) => seen.push(s.state));
  cloud.schedule({ version: 9, n: 1 });
  cloud.schedule({ version: 9, n: 2 });
  cloud.schedule({ version: 9, n: 3 });
  await runTimers();
  assert.equal(sent.length, 1);
  assert.deepEqual(sent[0], { action: 'put', code: 'QQQQ-RRRR-SSSS', save: { version: 9, n: 3 } });
  assert.deepEqual(seen, ['saving', 'saved']);
  assert.equal(cloud.status().savedAt, '2026-12-21T09:00:00.000Z');
});

test('when the database is unavailable or the network fails, the status is offline and nothing throws', async () => {
  const down = harness(reply(503, { error: 'database_unavailable' }));
  assert.equal((await down.cloud.push({ version: 9 })).state, 'offline');
  const broken = harness(async () => { throw new TypeError('fetch failed'); });
  assert.equal((await broken.cloud.push({ version: 9 })).state, 'offline');
  const noFetch = createCloudSave({ readKey: () => null, writeKey: () => true, fetchImpl: null });
  assert.equal((await noFetch.push({ version: 9 })).state, 'offline');
});

test('flush sends a waiting backup at once, and does nothing when none is waiting', async () => {
  let count = 0;
  const { cloud } = harness(async () => { count += 1; return { status: 200, ok: true, json: async () => ({ ok: true, savedAt: 'x' }) }; });
  assert.equal(cloud.flush(), null);
  cloud.schedule({ version: 9 });
  await cloud.flush();
  assert.equal(count, 1);
});

test('load: a valid code returns the save; bad codes, missing saves and outages give a reason', async () => {
  const ok = harness(reply(200, { ok: true, save: { version: 9 }, savedAt: 'x' }));
  assert.deepEqual(await ok.cloud.load('ABCD-EFGH-JKMN'), { ok: true, save: { version: 9 }, savedAt: 'x' });
  assert.deepEqual(await ok.cloud.load('not-a-code'), { ok: false, reason: 'bad_code' });
  assert.equal((await harness(reply(404, { error: 'not_found' })).cloud.load('ABCD-EFGH-JKMN')).reason, 'not_found');
  assert.equal((await harness(reply(503, {})).cloud.load('ABCD-EFGH-JKMN')).reason, 'unavailable');
});

test('adopt keeps backing up to a loaded code; remove deletes only when a code exists', async () => {
  const sent = [];
  const { cloud, keys } = harness(async (url, init) => { sent.push(JSON.parse(init.body)); return { status: 200, ok: true, json: async () => ({ ok: true }) }; });
  assert.equal(await cloud.remove(), false);
  cloud.adopt('ABCD-EFGH-JKMN');
  cloud.adopt('bogus');
  assert.equal(keys.get(CODE_KEY), 'ABCD-EFGH-JKMN');
  assert.equal(await cloud.remove(), true);
  assert.deepEqual(sent, [{ action: 'delete', code: 'ABCD-EFGH-JKMN' }]);
});

// ---- AI track record client ----

test('fetchAiStats returns the stats, or null when unavailable', async () => {
  const stats = { ok: true, overall: { calls: 2 } };
  assert.deepEqual(await fetchAiStats({ fetchImpl: async () => ({ ok: true, json: async () => stats }) }), stats);
  assert.equal(await fetchAiStats({ fetchImpl: async () => ({ ok: false }) }), null);
  assert.equal(await fetchAiStats({ fetchImpl: async () => { throw new Error('offline'); } }), null);
  assert.equal(await fetchAiStats({ fetchImpl: null }), null);
});

test('describeRecord gives plain-language lines', () => {
  assert.deepEqual(describeRecord({ calls: 0 }), ['No AI calls recorded yet.']);
  const lines = describeRecord({ calls: 10, live: 9, offline: 1, liveRate: 90, avgLiveLatencyMs: 8400, tokensIn: 3700, tokensOut: 900, fallbackReasons: [{ reason: 'timeout', count: 1 }] });
  assert.deepEqual(lines, [
    '10 calls, 90% answered live (9 live, 1 offline)', 'Average live answer: 8.4 s', 'Tokens: 3700 in, 900 out', 'Fallback reasons: timeout 1',
  ]);
});

test('cancel drops a waiting backup, so a delete or restore is never undone by old progress', async () => {
  let count = 0;
  const { cloud, runTimers } = harness(async () => { count += 1; return { status: 200, ok: true, json: async () => ({ ok: true }) }; });
  cloud.schedule({ version: 9, old: true });
  cloud.cancel();
  await runTimers();
  assert.equal(cloud.flush(), null);
  assert.equal(count, 0);
});
