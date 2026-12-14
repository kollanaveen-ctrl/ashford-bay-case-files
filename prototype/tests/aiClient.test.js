import test from 'node:test';
import assert from 'node:assert/strict';
import { askRival, askRivalExplain, askSuspect, slimProgress, slimStats } from '../src/ai/client.js';
import { offlineSuspect, matchPreset, offlineRivalLine } from '../src/ai/offline.js';
import { CASE_01, AT_DEDUCTION, LATE, TASK } from './aiFixtures.js';

const notFound = async () => ({ ok: false, status: 404 });
const jsonResponse = (data) => async () => ({ ok: true, status: 200, json: async () => data });
const META = ['source', 'model', 'latencyMs', 'retrievedIds', 'validation', 'fallbackReason'];

test('askRival falls back offline without a server and still returns all metadata', async () => {
  const r = await askRival({ caseData: CASE_01, taskId: TASK, progress: AT_DEDUCTION, stats: {} }, { fetchImpl: notFound });
  META.forEach((k) => assert.ok(k in r, k));
  assert.equal(r.source, 'offline');
  assert.equal(r.fallbackReason, 'no_server');
  assert.equal(r.challenge.id, r.challengeId);
  assert.ok(r.retrievedIds.includes('c1_note_signed_e'));
});

test('askRival accepts a live server answer but resolves the challenge from local data', async () => {
  const live = { source: 'live', model: 'm', latencyMs: 5, retrievedIds: [], validation: { ok: true, errors: [] }, fallbackReason: null,
    status: 'challenge', challengeId: 'case01_note_correlation', rivalLine: 'Hm.', question: 'Q', sourceIds: [] };
  const r = await askRival({ caseData: CASE_01, taskId: TASK, progress: AT_DEDUCTION, stats: {} }, { fetchImpl: jsonResponse(live) });
  assert.equal(r.source, 'live');
  assert.equal(r.challenge.options.filter((o) => o.correct).length, 1);
});

test('askRival rejects a server answer outside the eligible list, and handles errors and timeouts', async () => {
  const bad = { source: 'live', validation: { ok: true }, status: 'challenge', challengeId: 'invented' };
  const opts = { caseData: CASE_01, taskId: TASK, progress: AT_DEDUCTION, stats: {} };
  assert.equal((await askRival(opts, { fetchImpl: jsonResponse(bad) })).fallbackReason, 'bad_response');
  assert.equal((await askRival(opts, { fetchImpl: async () => { throw new Error('down'); } })).fallbackReason, 'network_error');
  assert.equal((await askRival(opts, { fetchImpl: async () => ({ ok: false, status: 500 }) })).fallbackReason, 'http_500');
  const hang = (url, { signal }) => new Promise((_, reject) => signal.addEventListener('abort', () => reject(Object.assign(new Error('a'), { name: 'AbortError' }))));
  assert.equal((await askRival(opts, { fetchImpl: hang, timeoutMs: 20 })).fallbackReason, 'timeout');
});

test('identical in-flight requests are de-duplicated', async () => {
  let calls = 0;
  const slow = async () => { calls += 1; await new Promise((r) => setTimeout(r, 10)); return { ok: false, status: 404 }; };
  const opts = { caseData: CASE_01, taskId: TASK, progress: AT_DEDUCTION, stats: {} };
  await Promise.all([askRival(opts, { fetchImpl: slow }), askRival(opts, { fetchImpl: slow })]);
  assert.equal(calls, 1);
});

test('explain: correctness comes from game data', async () => {
  const r = await askRivalExplain({ caseData: CASE_01, taskId: TASK, progress: AT_DEDUCTION, challengeId: 'case01_note_inference', optionId: 'a' }, { fetchImpl: notFound });
  assert.equal(r.correct, false);
  assert.match(r.line, /not proof/);
  assert.equal(await askRivalExplain({ caseData: CASE_01, taskId: TASK, progress: AT_DEDUCTION, challengeId: 'nope', optionId: 'a' }), null);
});

test('askSuspect: presets are authored without a network call; evidence and questions fall back offline', async () => {
  let called = false;
  const spy = async () => { called = true; return { ok: false, status: 404 }; };
  const preset = await askSuspect({ caseData: CASE_01, suspectId: 'eli', progress: LATE, presetId: 'eli_alibi' }, { fetchImpl: spy });
  assert.equal(called, false);
  assert.equal(preset.fallbackReason, 'authored_preset');
  const ev = await askSuspect({ caseData: CASE_01, suspectId: 'eli', progress: LATE, evidenceId: 'life_ring' }, { fetchImpl: notFound });
  assert.equal(ev.reply, CASE_01.interrogation.eli.evidenceReactions.life_ring);
  const challenge = await askSuspect({ caseData: CASE_01, suspectId: 'eli', progress: LATE, evidenceId: 'life_ring', challenge: true }, { fetchImpl: notFound });
  assert.equal(challenge.kind, 'contradiction');
  assert.ok(challenge.challengeLine);
  assert.equal(await askSuspect({ caseData: CASE_01, suspectId: 'sally', progress: LATE, evidenceId: 'janet', challenge: true }), null);
  assert.equal(await askSuspect({ caseData: CASE_01, suspectId: 'eli', progress: AT_DEDUCTION, evidenceId: 'life_ring' }), null, 'evidence not collected');
  assert.equal(await askSuspect({ caseData: CASE_01, suspectId: 'ghost', progress: LATE }), null);
});

test('offline suspect matching and lines', () => {
  const p = CASE_01.interrogation.eli;
  assert.equal(matchPreset(p, LATE, 'What about your tattoo?').id, 'eli_tattoo');
  assert.equal(matchPreset(p, LATE, ''), null);
  assert.match(offlineSuspect(p, LATE, { question: 'zzz qqq' }).reply, /told you/);
  assert.match(offlineSuspect(p, LATE, { evidenceId: 'torn_note' }).reply, /Never seen/);
  assert.match(offlineRivalLine(null), /evidence/);
});

test('slim payloads keep only known fields', () => {
  const p = slimProgress({ doneTasks: ['a', 3], profile: { name: 'x' } });
  assert.deepEqual(p.doneTasks, ['a']);
  assert.ok(!('profile' in p));
  assert.equal(slimStats(null).retries, 0);
});
