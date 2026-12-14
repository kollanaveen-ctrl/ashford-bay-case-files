import test from 'node:test';
import assert from 'node:assert/strict';
import { unlockedTools, timeOf, timelineEntries, factsForEvidence, compareEvidence } from '../src/logic/tools.js';
import { CASES } from '../src/data/cases.js';
import { CASE_02 } from '../src/data/case02.js';

const progressWith = (evidence, doneTasks = []) => ({ evidence, doneTasks, solved: false });

test('unlockedTools returns only rewards of solved cases', () => {
  assert.deepEqual(unlockedTools(CASES, {}), []);
  assert.deepEqual(unlockedTools(CASES, { case02: { solved: true } }), ['timeline']);
  assert.deepEqual(unlockedTools(CASES, { case02: { solved: true }, case03: { solved: false } }), ['timeline']);
  assert.deepEqual(unlockedTools(CASES, { case02: { solved: true }, case03: { solved: true } }).sort(), ['compare', 'timeline']);
});

test('timeOf parses the first clock time, including seconds, and rejects text without one', () => {
  assert.equal(timeOf('found at 00:20'), 20);
  assert.equal(timeOf('posted for 23:30, later 23:45'), 23 * 60 + 30);
  assert.equal(timeOf('at 9:05:30'), 9 * 60 + 5.5);
  assert.equal(timeOf('ten minutes fast'), null);
  assert.equal(timeOf(undefined), null);
  assert.equal(timeOf('25:99'), null);
});

test('timelineEntries lists only uncovered time-stamped facts, earliest first', () => {
  assert.deepEqual(timelineEntries(CASE_02, progressWith([])), []);
  const some = timelineEntries(CASE_02, progressWith(['ferry_ticket', 'analog_clock'], ['c2_scene_office']));
  assert.ok(some.length >= 2, 'ticket and theft facts carry times');
  assert.ok(some.every((e) => typeof e.minutes === 'number'));
  const minutes = some.map((e) => e.minutes);
  assert.deepEqual(minutes, [...minutes].sort((a, b) => a - b));
  assert.ok(!some.some((e) => e.id === 'f2_clock_fast'), 'facts without a time are left out');
});

test('timelineEntries hides spoiler facts until the case is solved', () => {
  const spoilers = CASE_02.kb.filter((f) => f.spoiler);
  const all = progressWith(Object.keys(CASE_02.evidence), (CASE_02.tasks ?? []).map((t) => t.id));
  const ids = new Set(timelineEntries(CASE_02, all).map((e) => e.id));
  for (const f of spoilers) assert.ok(!ids.has(f.id), `${f.id} must stay hidden`);
});

test('factsForEvidence returns uncovered facts for that evidence only', () => {
  const facts = factsForEvidence(CASE_02, progressWith(['analog_clock']), 'analog_clock');
  assert.ok(facts.length >= 1);
  assert.ok(facts.every((f) => f.source === 'analog_clock'));
  assert.deepEqual(factsForEvidence(CASE_02, progressWith([]), 'analog_clock'), []);
});

test('compareEvidence needs two different collected items', () => {
  const p = progressWith(['analog_clock', 'ferry_ticket']);
  assert.equal(compareEvidence(CASE_02, p, 'analog_clock', 'analog_clock'), null);
  assert.equal(compareEvidence(CASE_02, p, 'analog_clock', 'ledger_sleeve'), null);
  assert.equal(compareEvidence(CASE_02, p, 'analog_clock', 'not_real'), null);
  const result = compareEvidence(CASE_02, p, 'analog_clock', 'ferry_ticket');
  assert.equal(result.left.id, 'analog_clock');
  assert.equal(result.right.id, 'ferry_ticket');
  assert.ok(Array.isArray(result.sharedTags));
});
