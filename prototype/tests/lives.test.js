import test from 'node:test';
import assert from 'node:assert/strict';
import { createReducer, createInitialState } from '../src/logic/reducer.js';
import { DEDUCTION_REWARD_COINS, DEDUCTION_REWARD_XP, ARREST_REWARD_COINS } from '../src/logic/taskActions.js';
import { MINI_CASES, MINI_ORDER, MINI_SCENES } from './fixtures.js';
import { deepFreeze } from './helpers.js';

const clock = { t: 1000 };
const reduce = createReducer(MINI_CASES, MINI_SCENES, { order: MINI_ORDER, now: () => clock.t });
const run = (state, actions) => actions.reduce(reduce, state);
const fresh = () => ({ ...createInitialState(), activeCase: 'caseA' });
const answer = (challengeId, correct) => ({ type: 'ANSWER_DEDUCTION', taskId: 'a_rival', challengeId, correct, skillTag: 'timeline' });

function atDeduction() {
  return run(fresh(), [
    { type: 'FINISH_SCENE', sceneId: 'dock', score: 5000 },
    { type: 'COMPLETE_TASK', taskId: 'a_scene' },
    { type: 'COMPLETE_TASK', taskId: 'a_lab' },
  ]);
}
const readyToArrest = () => run(atDeduction(), [answer('c_one', true), answer('c_two', true)]);
const arrest = (suspectId, evidenceIds) => ({ type: 'ARREST', suspectId, evidenceIds });

test('a correct deduction is recorded and rewarded once; the task completes when enough are solved', () => {
  // Arrange
  const start = deepFreeze(atDeduction());
  // Act
  const one = reduce(start, answer('c_one', true));
  const two = reduce(one, answer('c_two', true));
  // Assert
  assert.deepEqual(one.progress.deductions, ['c_one']);
  assert.equal(one.progress.doneTasks.includes('a_rival'), false);
  assert.equal(one.resources.coins, start.resources.coins + DEDUCTION_REWARD_COINS);
  assert.equal(one.resources.xp, start.resources.xp + DEDUCTION_REWARD_XP);
  assert.equal(reduce(one, answer('c_one', true)), one, 'the same challenge cannot be answered twice');
  assert.ok(two.progress.doneTasks.includes('a_rival'));
  assert.equal(two.stats.deductionsCorrect, 2);
});

test('deduction rewards are never paid twice, even after restarting the case', () => {
  const solvedOnce = reduce(atDeduction(), answer('c_one', true));
  const restarted = run(solvedOnce, [{ type: 'RESTART_CASE' }]);
  const again = run(restarted, [
    { type: 'FINISH_SCENE', sceneId: 'dock', score: 5000 },
    { type: 'COMPLETE_TASK', taskId: 'a_scene' }, { type: 'COMPLETE_TASK', taskId: 'a_lab' },
  ]);
  const replayed = reduce(again, answer('c_one', true));
  assert.equal(replayed.resources.coins, again.resources.coins);
  assert.deepEqual(replayed.progress.deductions, ['c_one']);
});

test('invalid deduction answers change nothing', () => {
  const s = atDeduction();
  assert.equal(reduce(s, answer('nope', true)), s);
  assert.equal(reduce(s, { ...answer('c_one', true), taskId: 'a_lab' }), s);
  assert.equal(reduce(s, { ...answer('c_one', true), correct: 'yes' }), s);
  const locked = fresh();
  assert.equal(reduce(locked, answer('c_one', true)), locked, 'the deduction is not unlocked yet');
});

test('a wrong deduction costs one life and records the skill mistake', () => {
  const s = reduce(deepFreeze(atDeduction()), answer('c_one', false));
  assert.equal(s.progress.lives, 2);
  assert.deepEqual(s.progress.mistakes, ['timeline']);
  assert.equal(s.stats.deductionsWrong, 1);
  assert.equal(s.stats.mistakesBySkill.timeline, 1);
});

test('lives drop only on wrong deductions, LOSE_LIFE and wrong arrests', () => {
  const s = atDeduction();
  const harmless = run(s, [
    { type: 'RECORD_HINT' }, { type: 'RECORD_SCENE_STATS', sceneId: 'dock', ms: 5000, wrongTaps: 9, hints: 2 },
    { type: 'START_SCENE', sceneId: 'dock' }, { type: 'FINISH_SCENE', sceneId: 'dock', score: 0 },
    { type: 'COMPLETE_TASK', taskId: 'unknown' }, { type: 'REFILL_ENERGY' },
  ]);
  assert.equal(harmless.progress.lives, 3);
  assert.equal(reduce(s, { type: 'LOSE_LIFE', reason: 'test' }).progress.lives, 2);
  assert.equal(reduce(readyToArrest(), arrest('lee', ['knife'])).progress.lives, 2);
});

test('at zero lives the case fails and progress is blocked until retry', () => {
  // Arrange / Act
  const failed = run(atDeduction(), [answer('c_one', false), { type: 'LOSE_LIFE' }, { type: 'LOSE_LIFE' }]);
  // Assert
  assert.equal(failed.progress.lives, 0);
  assert.equal(failed.progress.failed, true);
  [answer('c_two', true), { type: 'LOSE_LIFE' }, { type: 'COMPLETE_TASK', taskId: 'a_rival' }, arrest('kim', ['knife'])]
    .forEach((action) => assert.equal(reduce(failed, action), failed, action.type));
});

test('RETRY_CHECKPOINT restores three lives and keeps evidence and finished steps', () => {
  const failed = run(atDeduction(), [{ type: 'LOSE_LIFE' }, { type: 'LOSE_LIFE' }, { type: 'LOSE_LIFE' }]);
  const retried = reduce(deepFreeze(failed), { type: 'RETRY_CHECKPOINT' });
  assert.equal(retried.progress.lives, 3);
  assert.equal(retried.progress.failed, false);
  assert.deepEqual(retried.progress.evidence, failed.progress.evidence);
  assert.deepEqual(retried.progress.doneTasks, failed.progress.doneTasks);
  assert.equal(retried.stats.retries, 1);
  assert.equal(reduce(retried, { type: 'RETRY_CHECKPOINT' }), retried, 'only a failed case can retry');
});

test('an accusation needs the right suspect AND supporting evidence', () => {
  const ready = readyToArrest();
  assert.equal(reduce(ready, arrest('kim', ['hat'])).progress.lives, 2, 'unsupported evidence costs a life');
  assert.equal(reduce(ready, arrest('kim', [])).progress.lives, 2, 'no evidence costs a life');
  assert.equal(reduce(ready, arrest('kim', ['knife', 'hat'])).progress.solved, false, 'extra unrelated evidence fails');
  assert.equal(reduce(ready, arrest('kim', ['knife', 'glove'])).progress.solved, true);
  assert.equal(reduce(ready, arrest('kim')), ready, 'a malformed accusation is ignored');
  assert.equal(reduce(ready, arrest('kim', ['ghost'])), ready, 'evidence the player does not have is ignored');
});

test('solving records the score, time and first clear; replays never re-grant first-clear rewards', () => {
  // Arrange
  clock.t = 1000;
  const ready = readyToArrest();
  clock.t = 61000;
  // Act
  const solved = reduce(ready, arrest('kim', ['knife']));
  // Assert
  const record = solved.records.caseA;
  assert.equal(solved.resources.coins, ready.resources.coins + ARREST_REWARD_COINS);
  assert.equal(record.solved, true);
  assert.equal(record.firstClearClaimed, true);
  assert.equal(record.plays, 1);
  assert.equal(record.bestTimeMs, 60000);
  assert.equal(record.bestScore, 5000 + 2 * 1000);
  const replay = run(solved, [
    { type: 'RESTART_CASE' }, { type: 'FINISH_SCENE', sceneId: 'dock', score: 9000 },
    { type: 'COMPLETE_TASK', taskId: 'a_scene' }, { type: 'COMPLETE_TASK', taskId: 'a_lab' },
    answer('c_one', true), answer('c_three', true),
  ]);
  const before = replay.resources.coins;
  const solvedAgain = reduce(replay, arrest('kim', ['glove']));
  assert.equal(solvedAgain.resources.coins, before);
  assert.equal(solvedAgain.records.caseA.plays, 2);
  assert.equal(solvedAgain.records.caseA.bestScore, 9000 + 2000);
  assert.equal(solvedAgain.records.caseA.last.newBest, true);
});

test('RESTART_CASE gives a fresh run but keeps chapter rewards claimed', () => {
  const s = reduce(atDeduction(), { type: 'CLAIM_CHAPTER', n: 1 });
  const paidCoins = s.resources.coins;
  const restarted = reduce(s, { type: 'RESTART_CASE' });
  assert.deepEqual(restarted.progress.doneTasks, []);
  assert.deepEqual(restarted.meta.chapterRewards, []);
  const replay = run(restarted, [
    { type: 'FINISH_SCENE', sceneId: 'dock', score: 0 },
    { type: 'COMPLETE_TASK', taskId: 'a_scene' }, { type: 'COMPLETE_TASK', taskId: 'a_lab' },
  ]);
  const claimed = reduce(replay, { type: 'CLAIM_CHAPTER', n: 1 });
  assert.deepEqual(claimed.meta.chapterRewards, [1]);
  assert.equal(claimed.resources.coins, replay.resources.coins, 'no second chapter payout');
  assert.ok(paidCoins > 0);
});
