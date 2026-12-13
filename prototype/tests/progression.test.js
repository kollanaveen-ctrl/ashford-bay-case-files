import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LEVEL_XP, RANKS, levelForXp, xpProgress, rankForLevel, xpForScene,
} from '../src/logic/progression.js';

test('levelForXp starts at level 1 and rises at each threshold', () => {
  assert.equal(levelForXp(0), 1);
  assert.equal(levelForXp(LEVEL_XP[1] - 1), 1);
  assert.equal(levelForXp(LEVEL_XP[1]), 2);
  assert.equal(levelForXp(LEVEL_XP[2]), 3);
  assert.equal(levelForXp(10 ** 9), LEVEL_XP.length);
  assert.equal(levelForXp(-5), 1);
});

test('xpProgress reports progress inside the current level', () => {
  const mid = LEVEL_XP[1] + 5;
  const p = xpProgress(mid);
  assert.equal(p.level, 2);
  assert.equal(p.current, 5);
  assert.equal(p.needed, LEVEL_XP[2] - LEVEL_XP[1]);
  assert.equal(p.pct, Math.round((5 / p.needed) * 100));
  const max = xpProgress(10 ** 9);
  assert.equal(max.level, LEVEL_XP.length);
  assert.equal(max.pct, 100);
});

test('rankForLevel names a police rank and caps at the top rank', () => {
  assert.equal(rankForLevel(1), RANKS[0]);
  assert.equal(rankForLevel(2), RANKS[1]);
  assert.equal(rankForLevel(99), RANKS[RANKS.length - 1]);
});

test('xpForScene gives 1 XP per 1000 points and never negative', () => {
  assert.equal(xpForScene(12345), 12);
  assert.equal(xpForScene(999), 0);
  assert.equal(xpForScene(-50), 0);
  assert.equal(xpForScene(NaN), 0);
});
