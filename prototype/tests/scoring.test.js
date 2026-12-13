import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SCORING, createRun, applyFind, applyWrongTap, isComplete, isLocked,
  timeBonus, finalScore, starsForTotal, hintBonus,
} from '../src/logic/scoring.js';
import { deepFreeze } from './helpers.js';

const TARGETS = ['fish', 'crab', 'key'];

test('first find awards base points at combo 1', () => {
  const run = deepFreeze(createRun(TARGETS, 0));
  const next = applyFind(run, 'fish', 1000);
  assert.equal(next.score, SCORING.BASE_POINTS);
  assert.equal(next.combo, 1);
  assert.deepEqual(next.found, ['fish']);
});

test('quick consecutive finds raise the combo multiplier', () => {
  let run = createRun(TARGETS, 0);
  run = applyFind(run, 'fish', 1000);
  run = applyFind(run, 'crab', 2000);
  assert.equal(run.combo, 2);
  assert.equal(run.score, SCORING.BASE_POINTS * 3);
});

test('combo is capped at MAX_COMBO', () => {
  const ids = Array.from({ length: 8 }, (_, i) => `item${i}`);
  let run = createRun(ids, 0);
  ids.forEach((id, i) => { run = applyFind(run, id, 100 * (i + 1)); });
  assert.equal(run.combo, SCORING.MAX_COMBO);
});

test('a slow find resets the combo to 1', () => {
  let run = createRun(TARGETS, 0);
  run = applyFind(run, 'fish', 1000);
  run = applyFind(run, 'crab', 1000 + SCORING.COMBO_WINDOW_MS + 1);
  assert.equal(run.combo, 1);
});

test('unknown or already-found items leave the run unchanged', () => {
  const run = deepFreeze(applyFind(createRun(TARGETS, 0), 'fish', 10));
  assert.equal(applyFind(run, 'fish', 20), run);
  assert.equal(applyFind(run, 'not-a-target', 20), run);
});

test('a wrong tap subtracts the penalty, never below zero, and resets combo', () => {
  let run = applyFind(createRun(TARGETS, 0), 'fish', 10);
  run = applyWrongTap(run, 5000);
  assert.equal(run.score, SCORING.BASE_POINTS - SCORING.WRONG_TAP_PENALTY);
  assert.equal(run.combo, 0);
  const empty = applyWrongTap(createRun(TARGETS, 0), 100);
  assert.equal(empty.score, 0);
});

test('rapid wrong taps lock input, and taps while locked are ignored', () => {
  let run = createRun(TARGETS, 0);
  for (let t = 0; t < SCORING.SPAM_TAPS; t += 1) run = applyWrongTap(run, t * 100);
  const lockStart = (SCORING.SPAM_TAPS - 1) * 100;
  assert.equal(isLocked(run, lockStart + 1), true);
  assert.equal(applyFind(run, 'fish', lockStart + 50), run);
  assert.equal(applyWrongTap(run, lockStart + 50), run);
  assert.equal(isLocked(run, lockStart + SCORING.SPAM_LOCK_MS + 1), false);
});

test('isComplete is true only when every target is found', () => {
  let run = createRun(['a', 'b'], 0);
  run = applyFind(run, 'a', 1);
  assert.equal(isComplete(run), false);
  run = applyFind(run, 'b', 2);
  assert.equal(isComplete(run), true);
});

test('time bonus is full at the start and zero after par time', () => {
  const run = createRun(TARGETS, 0);
  assert.equal(timeBonus(run, 0), SCORING.PAR_SECONDS * SCORING.TIME_BONUS_PER_SECOND);
  assert.equal(timeBonus(run, (SCORING.PAR_SECONDS + 10) * 1000), 0);
  const found = applyFind(run, 'fish', 1000);
  assert.equal(finalScore(found, 1000), found.score + timeBonus(found, 1000));
});

test('unused hints add a hint bonus to the final score', () => {
  const run = createRun(TARGETS, 0);
  const late = (SCORING.PAR_SECONDS + 1) * 1000;
  assert.equal(hintBonus(2), 2 * SCORING.HINT_BONUS_POINTS);
  assert.equal(hintBonus(-1), 0);
  assert.equal(finalScore(run, late, 3), 3 * SCORING.HINT_BONUS_POINTS);
});

test('relaxed mode: a wrong tap costs nothing and never locks', () => {
  let run = applyFind(createRun(TARGETS, 0), 'fish', 10);
  for (let t = 0; t < SCORING.SPAM_TAPS + 2; t += 1) run = applyWrongTap(run, 100 + t, { relaxed: true });
  assert.equal(run.score, SCORING.BASE_POINTS);
  assert.equal(isLocked(run, 200), false);
  assert.equal(run.combo, 0);
});

test('starsForTotal counts how many thresholds were reached', () => {
  const thresholds = [10, 20, 30];
  assert.equal(starsForTotal(0, thresholds), 0);
  assert.equal(starsForTotal(10, thresholds), 1);
  assert.equal(starsForTotal(25, thresholds), 2);
  assert.equal(starsForTotal(99, thresholds), 3);
});
