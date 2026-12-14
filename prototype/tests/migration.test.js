import test from 'node:test';
import assert from 'node:assert/strict';
import { parseSavedState } from '../src/store.js';
import { createInitialState } from '../src/logic/reducer.js';
import { CASE_01 } from '../src/data/case01.js';
import { CASES } from '../src/data/cases.js';
import { MINI_CASES } from './fixtures.js';

const v2Save = (progressPatch = {}, metaPatch = {}) => ({
  version: 2,
  profile: { name: 'Asha', avatar: 'detective_w', color: '#2980b9' },
  resources: { energy: 40, stars: 3, coins: 900, xp: 120 },
  progress: {
    doneTasks: ['c1_scene_market', 'c1_puzzle_note'], evidence: ['torn_note', 'note_restored'], traits: [], suspects: ['eli'],
    weapon: null, solved: false, wrongArrests: 0, ...progressPatch,
  },
  sceneTotals: { harbour_workshop: 12000 },
  meta: { introSeen: true, epilogueSeen: false, tips: ['tab-case'], chaptersSeen: [1], chapterRewards: [], ...metaPatch },
});

test('a v2 in-progress save becomes v3 case01 without losing anything', () => {
  // Act
  const { state, error } = parseSavedState(JSON.stringify(v2Save()), createInitialState(), CASES);
  // Assert
  assert.equal(error, null);
  assert.equal(state.version, 3);
  assert.equal(state.activeCase, 'case01');
  assert.deepEqual(state.resources, { energy: 40, stars: 3, coins: 900, xp: 120 });
  assert.deepEqual(state.progress.doneTasks, ['c1_scene_market', 'c1_puzzle_note']);
  assert.equal(state.progress.lives, 3);
  assert.equal(state.progress.failed, false);
  assert.deepEqual(state.sceneTotals, { harbour_workshop: 12000 });
  assert.deepEqual(state.meta.tips, ['tab-case']);
  assert.deepEqual(state.caseSlots, {});
  assert.equal(state.records.case01.solved, false);
  assert.equal(state.flags.tutorialSeen, true);
});

test('a migrated save that did the note puzzle gets the rival deduction as its next step', async () => {
  const { availableTasks } = await import('../src/logic/caseLogic.js');
  const { state } = parseSavedState(JSON.stringify(v2Save()), createInitialState(), CASES);
  const open = availableTasks(CASE_01, state.progress).map((t) => t.id);
  const deduction = CASE_01.tasks.find((t) => t.type === 'deduction');
  if (deduction) assert.ok(open.includes(deduction.id));
});

test('a migrated solved save stays solved and cannot claim first-clear or chapter rewards again', () => {
  const legacyDone = CASE_01.tasks.map((t) => t.id).filter((id) => CASE_01.tasks.find((t) => t.id === id).type !== 'deduction');
  const raw = JSON.stringify(v2Save({ doneTasks: legacyDone, solved: true, weapon: 'iron_bar' }, { epilogueSeen: true, chaptersSeen: [1, 2], chapterRewards: [1, 2] }));
  const { state, error } = parseSavedState(raw, createInitialState(), CASES);
  assert.equal(error, null);
  assert.equal(state.progress.solved, true);
  assert.deepEqual(state.records.case01.chapterRewards, [1, 2]);
  assert.equal(state.records.case01.firstClearClaimed, true);
  assert.equal(state.records.case01.solved, true);
  assert.equal(state.records.case01.bestScore, 12000);
  assert.equal(state.meta.completeSeen, true, 'no repeat of the case-complete screen');
  assert.ok(CASE_01.tasks.every((t) => state.progress.doneTasks.includes(t.id)), 'steps added later count as done');
});

test('a v1 save upgrades all the way to v3', () => {
  const v1 = {
    version: 1,
    resources: { energy: 60, stars: 2, coins: 300 },
    progress: { doneTasks: ['c1_scene_market'], evidence: ['torn_note'], traits: [], suspects: [], weapon: null, solved: false, wrongArrests: 0 },
    sceneTotals: { harbour_workshop: 9000 },
  };
  const { state, error } = parseSavedState(JSON.stringify(v1), createInitialState(), CASE_01);
  assert.equal(error, null);
  assert.equal(state.version, 3);
  assert.equal(state.resources.coins, 300);
  assert.equal(state.meta.introSeen, true);
  assert.equal(state.progress.lives, 3);
});

test('a v3 save round-trips and checks parked slots against their own case', () => {
  const base = { ...createInitialState(), activeCase: 'caseA' };
  const goodSlot = { progress: { ...base.progress, doneTasks: ['b_scene'] }, sceneTotals: {}, meta: base.meta };
  const good = { ...base, caseSlots: { caseB: goodSlot } };
  assert.equal(parseSavedState(JSON.stringify(good), createInitialState(), MINI_CASES).error, null);
  const bad = { ...base, caseSlots: { caseB: { ...goodSlot, progress: { ...goodSlot.progress, doneTasks: ['a_scene'] } } } };
  assert.match(parseSavedState(JSON.stringify(bad), createInitialState(), MINI_CASES).error, /unknown task "a_scene" in caseB/);
  const ghostParked = { ...base, caseSlots: { ghost: goodSlot } };
  assert.equal(parseSavedState(JSON.stringify(ghostParked), createInitialState(), MINI_CASES).error, null, 'unknown parked cases are kept');
});

test('a v3 save whose active case is gone reopens case 1 and keeps the other slot parked', () => {
  const base = { ...createInitialState(), activeCase: 'case09' };
  const { state, error } = parseSavedState(JSON.stringify(base), createInitialState(), CASES);
  assert.equal(error, null);
  assert.equal(state.activeCase, 'case01');
  assert.ok(state.caseSlots.case09);
});

test('v3 validation rejects broken lives, records and stats', () => {
  const fallback = createInitialState();
  const bad = [
    { ...fallback, progress: { ...fallback.progress, lives: 7 } },
    { ...fallback, progress: { ...fallback.progress, failed: 'no' } },
    { ...fallback, records: { case01: { solved: 'yes' } } },
    { ...fallback, stats: { ...fallback.stats, retries: -1 } },
    { ...fallback, flags: { tutorialSeen: 'x' } },
    { ...fallback, caseSlots: { case02: { progress: {}, meta: {}, sceneTotals: {} } } },
  ];
  bad.forEach((data) => assert.ok(parseSavedState(JSON.stringify(data), fallback, CASES).error, JSON.stringify(data).slice(0, 80)));
});
