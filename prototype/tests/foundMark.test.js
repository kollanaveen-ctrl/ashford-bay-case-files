// A found object gets one green box when its tap areas are parts of one thing, and a box per copy otherwise.
import test from 'node:test';
import assert from 'node:assert/strict';
import { areasJoined } from '../src/ui/hints.js';
import { ALL_SCENES } from '../src/data/cases.js';

const object = (id) => Object.values(ALL_SCENES).flatMap((s) => s.objects).find((o) => o.id === id);

test('the diagonal iron bar (two overlapping boxes) is marked as ONE found object', () => {
  assert.equal(areasJoined(object('iron_bar').areas), true);
});

test('separate copies in different places keep their own boxes', () => {
  ['life_ring', 'red_ladder', 'coiled_rope'].forEach((id) => assert.equal(areasJoined(object(id).areas), false, id));
});

test('a single area is never merged; touching boxes within 12 px count as one thing', () => {
  assert.equal(areasJoined([[0, 0, 10, 10]]), false);
  assert.equal(areasJoined([[0, 0, 10, 10], [20, 0, 10, 10]]), true);
  assert.equal(areasJoined([[0, 0, 10, 10], [40, 0, 10, 10]]), false);
});
