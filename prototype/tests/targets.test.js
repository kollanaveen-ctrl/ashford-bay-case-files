import test from 'node:test';
import assert from 'node:assert/strict';
import { chooseTargets, pickHint, shuffle } from '../src/logic/targets.js';
import { createRun, applyFind } from '../src/logic/scoring.js';
import { makeRng } from './helpers.js';

const OBJECTS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'].map((id) => ({ id }));

test('chooseTargets returns the requested number of unique scene objects', () => {
  const picked = chooseTargets(OBJECTS, [], 6, makeRng(7));
  assert.equal(picked.length, 6);
  assert.equal(new Set(picked).size, 6);
  picked.forEach((id) => assert.ok(OBJECTS.some((o) => o.id === id)));
});

test('chooseTargets always includes the required story items', () => {
  for (let seed = 1; seed < 20; seed += 1) {
    const picked = chooseTargets(OBJECTS, ['c', 'j'], 4, makeRng(seed));
    assert.ok(picked.includes('c') && picked.includes('j'));
    assert.equal(picked.length, 4);
  }
});

test('chooseTargets rejects required items missing from the scene', () => {
  assert.throws(() => chooseTargets(OBJECTS, ['zzz'], 4, makeRng(1)), /not in scene/);
});

test('chooseTargets rejects asking for more items than the scene has', () => {
  assert.throws(() => chooseTargets(OBJECTS, [], 99, makeRng(1)), /only has/);
});

test('shuffle returns a permutation without touching the input', () => {
  const input = Object.freeze([1, 2, 3, 4, 5]);
  const out = shuffle(input, makeRng(3));
  assert.deepEqual([...out].sort(), [1, 2, 3, 4, 5]);
});

test('pickHint returns an unfound target, or null when all are found', () => {
  let run = createRun(['a', 'b'], 0);
  run = applyFind(run, 'a', 1);
  assert.equal(pickHint(run, makeRng(1)), 'b');
  run = applyFind(run, 'b', 2);
  assert.equal(pickHint(run, makeRng(1)), null);
});
