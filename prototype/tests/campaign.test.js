import test from 'node:test';
import assert from 'node:assert/strict';
import { createReducer, createInitialState, MAX_ENERGY } from '../src/logic/reducer.js';
import {
  isCaseUnlocked, nextCaseId, caseScore, caseStars, deductionAccuracy, mistakeSummary, formatDuration, skillName, livesLeft,
} from '../src/logic/campaign.js';
import { availableTasks, canAfford, caseSceneIds, supportingEvidence } from '../src/logic/caseLogic.js';
import { MINI_CASES, MINI_ORDER, MINI_SCENES, CASE_A } from './fixtures.js';
import { deepFreeze } from './helpers.js';

const reduce = createReducer(MINI_CASES, MINI_SCENES, { order: MINI_ORDER, now: () => 0 });
const run = (state, actions) => actions.reduce(reduce, state);
const fresh = () => ({ ...createInitialState(), activeCase: 'caseA' });
const solvedA = () => run(fresh(), [
  { type: 'FINISH_SCENE', sceneId: 'dock', score: 5000 },
  { type: 'COMPLETE_TASK', taskId: 'a_scene' }, { type: 'COMPLETE_TASK', taskId: 'a_lab' },
  { type: 'ANSWER_DEDUCTION', taskId: 'a_rival', challengeId: 'c_one', correct: true },
  { type: 'ANSWER_DEDUCTION', taskId: 'a_rival', challengeId: 'c_two', correct: true },
  { type: 'ARREST', suspectId: 'kim', evidenceIds: ['knife'] },
]);

test('case 1 is always unlocked; later cases unlock when the previous case is solved', () => {
  assert.equal(isCaseUnlocked(MINI_ORDER, {}, 'caseA'), true);
  assert.equal(isCaseUnlocked(MINI_ORDER, {}, 'caseB'), false);
  assert.equal(isCaseUnlocked(MINI_ORDER, { caseA: { solved: true } }, 'caseB'), true);
  assert.equal(isCaseUnlocked(MINI_ORDER, {}, 'nope'), false);
  assert.equal(nextCaseId(MINI_ORDER, 'caseA'), 'caseB');
  assert.equal(nextCaseId(MINI_ORDER, 'caseC'), null);
});

test('presenter mode (unlockAll) opens every known case but still refuses unknown ids', () => {
  assert.equal(isCaseUnlocked(MINI_ORDER, {}, 'caseB', { unlockAll: true }), true);
  assert.equal(isCaseUnlocked(MINI_ORDER, {}, 'nope', { unlockAll: true }), false);
  assert.equal(isCaseUnlocked(MINI_ORDER, {}, 'caseB', { unlockAll: false }), false);
});

test('SELECT_CASE in presenter mode jumps straight to a later case without solving the earlier one', () => {
  // Arrange
  const presenterReduce = createReducer(MINI_CASES, MINI_SCENES, { order: MINI_ORDER, now: () => 0, unlockAll: true });
  // Act
  const inB = presenterReduce(deepFreeze(fresh()), { type: 'SELECT_CASE', caseId: 'caseB' });
  // Assert
  assert.equal(inB.activeCase, 'caseB');
  assert.equal(presenterReduce(fresh(), { type: 'SELECT_CASE', caseId: 'ghost' }).activeCase, 'caseA');
});

test('SELECT_CASE refuses locked, unknown, missing (null) and already-active cases', () => {
  const s = deepFreeze(fresh());
  ['caseB', 'caseC', 'ghost', 'caseA'].forEach((caseId) => assert.equal(reduce(s, { type: 'SELECT_CASE', caseId }), s, caseId));
});

test('switching cases parks the current slot and restores it later', () => {
  // Arrange
  const done = solvedA();
  // Act
  const inB = reduce(deepFreeze(done), { type: 'SELECT_CASE', caseId: 'caseB' });
  const progressedB = run(inB, [{ type: 'COMPLETE_TASK', taskId: 'b_scene' }]);
  const backInA = reduce(progressedB, { type: 'SELECT_CASE', caseId: 'caseA' });
  const backInB = reduce(backInA, { type: 'SELECT_CASE', caseId: 'caseB' });
  // Assert
  assert.equal(inB.activeCase, 'caseB');
  assert.deepEqual(inB.progress.doneTasks, []);
  assert.equal(inB.meta.introSeen, false, 'a new case starts with its briefing');
  assert.deepEqual(inB.caseSlots.caseA.progress, done.progress);
  assert.equal(backInA.progress.solved, true);
  assert.deepEqual(backInB.progress.doneTasks, ['b_scene']);
  assert.equal(backInB.caseSlots.caseB, undefined, 'the active case is never also parked');
  assert.deepEqual(backInB.resources, backInA.resources, 'resources are global');
});

test('case actions are ignored when the active case is not in the registry', () => {
  const lost = { ...fresh(), activeCase: 'ghost' };
  assert.equal(reduce(lost, { type: 'COMPLETE_TASK', taskId: 'a_scene' }), lost);
});

test('dead-end free: with no energy and no stars a player can always move on without paying', () => {
  // Arrange: chapter 1 star task needs 1 star, the scene is already fully starred, nothing left.
  const stuck = deepFreeze({
    ...fresh(),
    resources: { energy: 0, stars: 0, coins: 0, xp: 0 },
    sceneTotals: { dock: 99999 },
    progress: { ...fresh().progress, doneTasks: ['a_scene'], evidence: ['knife', 'hat'], suspects: ['kim', 'lee'] },
  });
  const lab = availableTasks(CASE_A, stuck.progress).find((t) => t.id === 'a_lab');
  assert.equal(canAfford(stuck.resources, lab.cost), false);
  assert.equal(reduce(stuck, { type: 'START_SCENE', sceneId: 'dock' }), stuck);
  // Act: free coffee break, replay the mastered scene.
  const after = run(stuck, [
    { type: 'REFILL_ENERGY' },
    { type: 'START_SCENE', sceneId: 'dock' },
    { type: 'FINISH_SCENE', sceneId: 'dock', score: MINI_SCENES.dock.starThresholds[0] },
    { type: 'COMPLETE_TASK', taskId: 'a_lab' },
  ]);
  // Assert
  assert.ok(after.progress.doneTasks.includes('a_lab'));
  assert.equal(after.resources.coins >= 0, true);
});

test('a mastered scene replay with a tiny score gives no star', () => {
  const s = { ...fresh(), sceneTotals: { dock: 99999 } };
  assert.equal(reduce(s, { type: 'FINISH_SCENE', sceneId: 'dock', score: 10 }).resources.stars, 0);
  assert.equal(reduce({ ...s, resources: { ...s.resources, energy: 0 } }, { type: 'REFILL_ENERGY' }).resources.energy, MAX_ENERGY);
});

test('RECORD_SCENE_STATS keeps the last 10 runs; RECORD_HINT and SEE_FLAG count once', () => {
  const stat = { type: 'RECORD_SCENE_STATS', sceneId: 'dock', ms: 1000, wrongTaps: 1, hints: 0 };
  const s = run(fresh(), Array.from({ length: 12 }, () => stat));
  assert.equal(s.stats.scenes.length, 10);
  assert.equal(s.stats.wrongTaps, 12);
  assert.equal(reduce(s, { ...stat, ms: -1 }), s);
  assert.equal(reduce(s, { ...stat, sceneId: 'nowhere' }), s);
  assert.equal(reduce(s, { type: 'RECORD_HINT' }).stats.hintsUsed, 1);
  const flagged = reduce(s, { type: 'SEE_FLAG', flag: 'tutorialSeen' });
  assert.equal(flagged.flags.tutorialSeen, true);
  assert.equal(reduce(flagged, { type: 'SEE_FLAG', flag: 'tutorialSeen' }), flagged);
  assert.equal(reduce(s, { type: 'SEE_FLAG', flag: '<bad flag>' }), s);
  assert.equal(reduce(s, null), s);
});

test('MARK_SEEN complete is remembered once', () => {
  const s = reduce(fresh(), { type: 'MARK_SEEN', key: 'complete' });
  assert.equal(s.meta.completeSeen, true);
  assert.equal(reduce(s, { type: 'MARK_SEEN', key: 'complete' }), s);
});

test('campaign helpers: score, stars, accuracy, mistakes, durations', () => {
  const progress = { deductions: ['a', 'b', 'c'], mistakes: ['timeline', 'timeline', 'correlation'], wrongArrests: 1, lives: 2 };
  assert.equal(caseScore({ sceneTotals: { x: 100, y: 50 }, progress }), 3150);
  assert.equal(caseStars(progress), 1);
  assert.equal(caseStars({ deductions: [], mistakes: [], wrongArrests: 0 }), 5);
  assert.deepEqual(deductionAccuracy(progress), { correct: 3, wrong: 3, pct: 50 });
  assert.equal(deductionAccuracy({}).pct, null);
  assert.deepEqual(mistakeSummary(progress.mistakes).map((m) => [m.tag, m.count]), [['timeline', 2], ['correlation', 1]]);
  assert.equal(skillName('nonsense'), 'Careful reasoning');
  assert.equal(formatDuration(65000), '1:05');
  assert.equal(formatDuration(3723000), '1:02:03');
  assert.equal(formatDuration(null), '—');
  assert.equal(livesLeft({}), 3);
});

test('caseLogic helpers for scenes and supporting evidence', () => {
  assert.deepEqual(caseSceneIds(CASE_A), ['dock']);
  assert.deepEqual(supportingEvidence(CASE_A), ['knife', 'glove']);
  assert.deepEqual(supportingEvidence({ ...CASE_A, arrestEvidence: undefined }), ['knife']);
});
