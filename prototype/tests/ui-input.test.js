import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGestureTracker } from '../src/ui/gestures.js';
import { boundsOf, regionOf, hintMessage, regionRect, nextHint, HINT_STEPS } from '../src/ui/hints.js';
import { SCENES } from '../src/data/scenes.js';
import { makeRng } from './helpers.js';

const types = (events) => events.map((e) => e.type);

test('press and release without moving is a tap', () => {
  const g = createGestureTracker();
  g.down(1, 100, 100);
  g.move(1, 104, 103); // inside the 8px slop
  assert.deepEqual(g.up(1, 104, 103), [{ type: 'tap', x: 104, y: 103 }]);
});

test('moving past the slop is a pan, never a tap', () => {
  const g = createGestureTracker({ slop: 8 });
  g.down(1, 100, 100);
  assert.deepEqual(types(g.move(1, 112, 100)), ['pan']);
  assert.deepEqual(types(g.move(1, 120, 100)), ['pan']);
  assert.deepEqual(types(g.up(1, 120, 100)), ['end']);
});

test('a second finger turns the gesture into a pinch and blocks the tap', () => {
  const g = createGestureTracker();
  g.down(1, 100, 100);
  g.down(2, 200, 100);
  const [pinch] = g.move(2, 300, 100);
  assert.equal(pinch.type, 'pinch');
  assert.ok(Math.abs(pinch.factor - 2) < 1e-9);
  assert.equal(pinch.x, 200);
  assert.deepEqual(g.up(2, 300, 100), []);
  assert.deepEqual(types(g.up(1, 100, 100)), ['end']);
});

test('pointercancel resets and the next press can tap again', () => {
  const g = createGestureTracker();
  g.down(1, 10, 10);
  assert.deepEqual(types(g.cancel()), ['cancel']);
  assert.deepEqual(g.up(1, 10, 10), []);
  g.down(3, 50, 50);
  assert.deepEqual(types(g.up(3, 50, 50)), ['tap']);
});

test('a third finger is ignored', () => {
  const g = createGestureTracker();
  g.down(1, 0, 0);
  g.down(2, 10, 0);
  g.down(3, 20, 0);
  assert.equal(g.pointerCount(), 2);
});

const IMAGE = { w: 1280, h: 720 };
const obj = (id, name, area) => ({ id, name, areas: [area] });

test('regions follow the object position in the picture (3x3 grid)', () => {
  assert.deepEqual(regionOf(obj('a', 'A', [10, 56, 88, 126]), IMAGE).row, 'top');
  assert.deepEqual(regionOf(obj('a', 'A', [10, 56, 88, 126]), IMAGE).col, 'left');
  assert.deepEqual(regionOf(obj('b', 'B', [610, 330, 60, 60]), IMAGE), { col: 'centre', row: 'middle', colIndex: 1, rowIndex: 1 });
  assert.equal(regionOf(obj('c', 'C', [1220, 660, 60, 60]), IMAGE).col, 'right');
});

test('hint text names the real object and its region', () => {
  const text = hintMessage(obj('torn_note', 'Paper note', [10, 56, 88, 126]), IMAGE);
  assert.equal(text, "Try up in the top-left corner. You're after the paper note.");
});

test('every object in every scene gets a hint message and a region containing it', () => {
  for (const scene of Object.values(SCENES)) {
    const image = { w: scene.width, h: scene.height };
    for (const o of scene.objects) {
      assert.match(hintMessage(o, image), /^Try .+\. You're after the .+\.$/);
      const [rx, ry, rw, rh] = regionRect(o, image);
      const [bx, by, bw, bh] = boundsOf(o);
      assert.ok(rx <= bx && ry <= by && rx + rw >= bx + bw && ry + rh >= by + bh, `${scene.id}/${o.id}`);
    }
  }
});

test('hints deepen on the same object, then move on', () => {
  const run = { targets: ['a', 'b'], found: [] };
  const rng = makeRng(3);
  let h = nextHint(null, run, rng);
  assert.equal(h.step, 1);
  const first = h.id;
  for (let step = 2; step <= HINT_STEPS; step += 1) {
    h = nextHint(h, run, rng);
    assert.deepEqual(h, { id: first, step });
  }
  const after = nextHint(h, run, rng);
  assert.equal(after.step, 1);
  assert.equal(nextHint({ id: 'a', step: 2 }, { targets: ['a', 'b'], found: ['a'] }, rng).id, 'b');
  assert.equal(nextHint(null, { targets: ['a'], found: ['a'] }, rng), null);
});
