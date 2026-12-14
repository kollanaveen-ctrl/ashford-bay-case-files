import test from 'node:test';
import assert from 'node:assert/strict';
import { retrieveFacts, tokenize } from '../src/ai/retrieval.js';
import { visibleFacts, isFactUnlocked, evidenceForFacts, hiddenSuspectNames, unlockedPresets } from '../src/ai/kb.js';
import { CASE_01, AT_DEDUCTION, LATE, progressAfter } from './aiFixtures.js';

const ids = (results) => results.map((r) => r.fact.id);

test('retrieval only returns facts the player has unlocked', () => {
  const start = progressAfter(['c1_scene_market']);
  const found = ids(retrieveFacts(CASE_01, start, { query: 'note signed initial boat shed midnight', limit: 8 }));
  assert.ok(found.length > 0);
  assert.ok(!found.includes('c1_note_signed_e'), 'restored-note facts stay locked before the puzzle');
  found.forEach((id) => assert.ok(isFactUnlocked(CASE_01.kb.find((f) => f.id === id), start)));
});

test('retrieval ranks facts that match the question first', () => {
  const [top] = retrieveFacts(CASE_01, AT_DEDUCTION, { query: 'Who signed the letter with an E?' });
  assert.ok(['c1_note_signed_e', 'c1_eli_signs_e'].includes(top.fact.id));
  assert.ok(top.score > 0);
});

test('spoiler facts are never retrieved before the case is solved, and are after', () => {
  const unsolved = ids(retrieveFacts(CASE_01, { ...LATE, doneTasks: [...LATE.doneTasks, 'c2_arrest'] }, { query: 'killer confession solution tidecaller', limit: 8 }));
  assert.ok(!unsolved.includes('c1_solution'));
  assert.ok(!unsolved.includes('c1_tidecaller'));
  const solved = ids(retrieveFacts(CASE_01, { ...LATE, doneTasks: [...LATE.doneTasks, 'c2_arrest'], solved: true }, { query: 'killer confession solution', limit: 8 }));
  assert.ok(solved.includes('c1_solution'));
});

test('speaker knowledge: a suspect only voices facts they know', () => {
  const sally = visibleFacts(CASE_01, LATE, 'sally').map((f) => f.id);
  assert.ok(sally.includes('c2_sally_shouting'));
  assert.ok(!sally.includes('c1_autopsy_coffee'), 'Sally does not know the autopsy results');
  assert.ok(!sally.includes('c1_eli_signs_e'));
  const nora = ids(retrieveFacts(CASE_01, LATE, { query: 'tattoo ink life ring', speaker: 'nora', limit: 8 }));
  assert.ok(!nora.includes('c2_ring_ink'));
});

test('retrieval only uses the active case and is deterministic', () => {
  const other = { ...CASE_01, id: 'case99', kb: CASE_01.kb };
  assert.equal(retrieveFacts(other, LATE, { query: 'note' }).length, 0, 'facts tagged case01 are not visible in another case');
  assert.deepEqual(ids(retrieveFacts(CASE_01, LATE, { query: 'coffee' })), ids(retrieveFacts(CASE_01, LATE, { query: 'coffee' })));
});

test('focus evidence and the current task boost related facts', () => {
  const plain = retrieveFacts(CASE_01, LATE, { query: '', limit: 8 });
  const focused = retrieveFacts(CASE_01, LATE, { query: '', focus: ['life_ring'], limit: 8 });
  assert.ok(focused[0].fact.source === 'life_ring');
  assert.ok(focused[0].boost > 0);
  assert.ok(plain.every((r) => r.boost === 0));
  const tasked = retrieveFacts(CASE_01, AT_DEDUCTION, { query: '', taskId: 'c1_puzzle_note', limit: 1 });
  assert.equal(tasked[0].fact.unlock.task, 'c1_puzzle_note');
});

test('tokenize drops stopwords and punctuation but keeps the initial E', () => {
  assert.deepEqual(tokenize('Who is E, and what is THE note?'), ['e', 'note']);
  assert.deepEqual(tokenize(null), []);
});

test('limits are clamped', () => {
  assert.equal(retrieveFacts(CASE_01, LATE, { limit: 999 }).length, 8);
  assert.equal(retrieveFacts(CASE_01, LATE, { limit: 0 }).length, 5);
});

test('kb helpers: evidence behind facts, hidden suspects, preset unlocks', () => {
  const ev = evidenceForFacts(CASE_01, ['c1_note_signed_e', 'c1_note_meeting', 'c1_eli_signs_e', 'nope']);
  assert.deepEqual(ev.map((e) => e.id), ['note_restored']);
  const hidden = hiddenSuspectNames(CASE_01, AT_DEDUCTION);
  assert.ok(hidden.includes('Sally') && hidden.includes('Nora Vance'));
  assert.ok(!hidden.includes('Eli'));
  const presets = unlockedPresets(CASE_01.interrogation.eli, AT_DEDUCTION).map((p) => p.id);
  assert.deepEqual(presets, ['eli_debt']);
  assert.equal(isFactUnlocked({ unlock: { evidence: 'janet' } }, LATE), true);
  assert.equal(isFactUnlocked({ unlock: { evidence: 'janet' } }, AT_DEDUCTION), false);
  assert.equal(isFactUnlocked({ unlock: { weird: 1 } }, LATE), false);
});
