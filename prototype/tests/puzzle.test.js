import test from 'node:test';
import assert from 'node:assert/strict';
import { createPuzzle, swapTiles, isSolved } from '../src/logic/puzzle.js';
import { makeRng } from './helpers.js';

test('createPuzzle returns a shuffled permutation that is never already solved', () => {
  for (let seed = 1; seed < 50; seed += 1) {
    const order = createPuzzle(6, makeRng(seed));
    assert.deepEqual([...order].sort(), [0, 1, 2, 3, 4, 5]);
    assert.equal(isSolved(order), false);
  }
});

test('createPuzzle still works with a degenerate random source', () => {
  const order = createPuzzle(4, () => 0.999999);
  assert.equal(isSolved(order), false);
});

test('createPuzzle rejects puzzles with fewer than 2 pieces', () => {
  assert.throws(() => createPuzzle(1, makeRng(1)), /at least 2/);
});

test('swapTiles swaps two positions and returns a new array', () => {
  const order = Object.freeze([2, 1, 0]);
  const next = swapTiles(order, 0, 2);
  assert.deepEqual(next, [0, 1, 2]);
  assert.equal(isSolved(next), true);
});

test('swapTiles rejects out-of-range positions', () => {
  assert.throws(() => swapTiles([0, 1], 0, 5), /out of range/);
});
