// "Piece Together" puzzle: order[position] = piece index. Solved when order[i] === i.
import { shuffle } from './targets.js';

const MAX_SHUFFLE_ATTEMPTS = 20;

/** @param {readonly number[]} order @returns {boolean} */
export function isSolved(order) {
  return order.every((piece, position) => piece === position);
}

/**
 * @param {number} size number of pieces
 * @param {() => number} rng
 * @returns {number[]} a shuffled order that is never already solved
 */
export function createPuzzle(size, rng) {
  if (!Number.isInteger(size) || size < 2) throw new Error('A puzzle needs at least 2 pieces');
  const solved = Array.from({ length: size }, (_, i) => i);
  for (let attempt = 0; attempt < MAX_SHUFFLE_ATTEMPTS; attempt += 1) {
    const order = shuffle(solved, rng);
    if (!isSolved(order)) return order;
  }
  return swapTiles(solved, 0, 1); // fallback for a broken random source
}

/**
 * @param {readonly number[]} order
 * @param {number} a
 * @param {number} b
 * @returns {number[]}
 */
export function swapTiles(order, a, b) {
  const inRange = (i) => Number.isInteger(i) && i >= 0 && i < order.length;
  if (!inRange(a) || !inRange(b)) throw new Error(`Tile position out of range: ${a}, ${b}`);
  const next = [...order];
  [next[a], next[b]] = [next[b], next[a]];
  return next;
}
