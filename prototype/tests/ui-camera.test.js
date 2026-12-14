import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ZOOM_LEVELS, createCamera, coverZoom, fitScale, transformOf, screenToImage, imageToScreen, clampCamera, zoomAt, panBy,
  focusOn, maxZoomFor, levelsFor, stepZoom, padArea, hitTest,
} from '../src/ui/camera.js';
import { deepFreeze } from './helpers.js';

const IMAGE = deepFreeze({ w: 1280, h: 720 });
// Scene boxes measured at 390x844 (portrait), 844x390 and 1280x508 (landscape, side panel layout).
const VIEWS = deepFreeze([{ w: 377, h: 212 }, { w: 633, h: 356 }, { w: 889, h: 500 }]);
const CORNERS = deepFreeze([
  { id: 'tl', areas: [[0, 0, 60, 60]] },
  { id: 'tr', areas: [[1220, 0, 60, 60]] },
  { id: 'bl', areas: [[0, 660, 60, 60]] },
  { id: 'br', areas: [[1220, 660, 60, 60]] },
  { id: 'c', areas: [[610, 330, 60, 60]] },
]);
const centreOf = ([x, y, w, h]) => ({ x: x + w / 2, y: y + h / 2 });
const close = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);

test('fitScale contains the whole picture without stretching', () => {
  close(fitScale({ w: 640, h: 720 }, IMAGE), 0.5);
  close(fitScale({ w: 1280, h: 360 }, IMAGE), 0.5);
  assert.equal(fitScale({ w: 0, h: 100 }, IMAGE), 0);
});

test('zoom 1 centres the picture (letterbox) and shows all of it', () => {
  const t = transformOf(createCamera(), { w: 1000, h: 720 }, IMAGE);
  close(t.scale, 1000 / 1280);
  close(t.tx, 0);
  close(t.ty, (720 - 720 * t.scale) / 2);
});

test('screenToImage is the exact inverse of imageToScreen', () => {
  const t = { scale: 1.37, tx: -120.5, ty: -44 };
  const p = screenToImage(t, ...Object.values(imageToScreen(t, 321, 654)));
  close(p.x, 321);
  close(p.y, 654);
});

test('every corner and the centre hit the right object at every zoom level and view size', () => {
  for (const view of VIEWS) {
    for (const zoom of ZOOM_LEVELS) {
      for (const obj of CORNERS) {
        const target = centreOf(obj.areas[0]);
        const cam = focusOn({ zoom, cx: 0.5, cy: 0.5 }, view, IMAGE, target.x / IMAGE.w, target.y / IMAGE.h);
        const t = transformOf(cam, view, IMAGE);
        const s = imageToScreen(t, target.x, target.y);
        assert.ok(s.x >= 0 && s.x <= view.w && s.y >= 0 && s.y <= view.h, `${obj.id} on screen at ${zoom}x in ${view.w}x${view.h}`);
        const hit = hitTest(CORNERS, screenToImage(t, s.x, s.y), t.scale, { minTapPx: 44 });
        assert.equal(hit, obj.id, `${obj.id} at ${zoom}x in ${view.w}x${view.h}`);
      }
    }
  }
});

test('the camera never shows past the picture edges', () => {
  const view = VIEWS[1];
  const cam = panBy({ zoom: 2.4, cx: 0.5, cy: 0.5 }, view, IMAGE, 99999, 99999);
  const t = transformOf(cam, view, IMAGE);
  close(t.tx, 0);
  close(t.ty, 0);
  const far = panBy(cam, view, IMAGE, -99999, -99999);
  const t2 = transformOf(far, view, IMAGE);
  close(t2.tx, view.w - IMAGE.w * t2.scale);
  close(t2.ty, view.h - IMAGE.h * t2.scale);
});

test('zoomAt keeps the picture point under the finger in place', () => {
  const view = VIEWS[0];
  const point = { x: 100, y: 60 };
  const before = transformOf(createCamera(), view, IMAGE);
  const anchor = screenToImage(before, point.x, point.y);
  const cam = zoomAt(createCamera(), view, IMAGE, 1.6, point, 2.4);
  const after = imageToScreen(transformOf(cam, view, IMAGE), anchor.x, anchor.y);
  close(after.x, point.x, 1e-6);
  close(after.y, point.y, 1e-6);
});

test('zoom is clamped between 1 and the maximum', () => {
  assert.equal(clampCamera({ zoom: 9, cx: 0.5, cy: 0.5 }, VIEWS[0], IMAGE, 2.4).zoom, 2.4);
  assert.equal(clampCamera({ zoom: 0.2, cx: 0.5, cy: 0.5 }, VIEWS[0], IMAGE, 2.4).zoom, 1);
  assert.deepEqual(clampCamera({ zoom: 1, cx: 0.9, cy: 0.1 }, VIEWS[0], IMAGE), { zoom: 1, cx: 0.5, cy: 0.5 });
});

test('a resize or rotation keeps the normalised focus (audit: centre drifted 50% -> 58%)', () => {
  const cam = focusOn({ zoom: 2.4, cx: 0.5, cy: 0.5 }, VIEWS[0], IMAGE, 0.5, 0.5);
  const rotated = clampCamera(cam, { w: 633, h: 356 }, IMAGE, 2.4);
  close(rotated.cx, 0.5);
  close(rotated.cy, 0.5);
  const offCentre = focusOn({ zoom: 2.4, cx: 0.5, cy: 0.5 }, VIEWS[2], IMAGE, 0.4, 0.45);
  const shrunk = clampCamera(offCentre, VIEWS[0], IMAGE, 2.4);
  close(shrunk.cx, 0.4);
  close(shrunk.cy, 0.45);
});

test('camera functions never mutate their input', () => {
  const cam = deepFreeze({ zoom: 1.6, cx: 0.3, cy: 0.7 });
  zoomAt(cam, VIEWS[1], IMAGE, 2.4, { x: 10, y: 10 }, 2.4);
  panBy(cam, VIEWS[1], IMAGE, 5, 5);
  focusOn(cam, VIEWS[1], IMAGE, 0.1, 0.1);
  assert.deepEqual(cam, { zoom: 1.6, cx: 0.3, cy: 0.7 });
});

test('3x zoom is only offered when the art has enough pixels', () => {
  assert.equal(maxZoomFor(1280, 633, 1), 3);
  assert.equal(maxZoomFor(1280, 633, 2), 2.4);
  assert.equal(maxZoomFor(4096, 633, 2), 3);
  assert.equal(maxZoomFor(0, 633, 1), 2.4);
  assert.deepEqual(levelsFor(3), [1, 1.6, 2.4, 3]);
  assert.deepEqual(levelsFor(2.4), [1, 1.6, 2.4]);
});

test('stepZoom walks the levels from any pinch zoom', () => {
  assert.equal(stepZoom(1, ZOOM_LEVELS, 1), 1.6);
  assert.equal(stepZoom(1.3, ZOOM_LEVELS, 1), 1.6);
  assert.equal(stepZoom(2.4, ZOOM_LEVELS, 1), 2.4);
  assert.equal(stepZoom(2.0, ZOOM_LEVELS, -1), 1.6);
  assert.equal(stepZoom(1, ZOOM_LEVELS, -1), 1);
});

test('tiny areas are padded to the minimum tap size, big ones are not', () => {
  assert.deepEqual(padArea([100, 100, 10, 10], 30), [90, 90, 30, 30]);
  assert.deepEqual(padArea([0, 0, 50, 50], 30), [0, 0, 50, 50]);
});

test('hitTest prefers a wanted object, then the smallest, and misses empty space', () => {
  const objects = [{ id: 'mat', areas: [[0, 0, 500, 500]] }, { id: 'mug', areas: [[100, 100, 20, 20]] }];
  assert.equal(hitTest(objects, { x: 110, y: 110 }, 1, {}), 'mug');
  assert.equal(hitTest(objects, { x: 110, y: 110 }, 1, { targets: ['mat'], found: [] }), 'mat');
  assert.equal(hitTest(objects, { x: 110, y: 110 }, 1, { targets: ['mat', 'mug'], found: ['mug'] }), 'mat');
  assert.equal(hitTest(objects, { x: 900, y: 900 }, 1, {}), null);
  assert.equal(hitTest(objects, { x: 95, y: 95 }, 0.5, { targets: ['mug'], minTapPx: 44 }), 'mug');
});

test('coverZoom fills a taller view and is 1 when the view already matches the picture', () => {
  const image = { w: 1280, h: 720 };
  assert.equal(coverZoom({ w: 640, h: 360 }, image), 1);
  assert.ok(Math.abs(coverZoom({ w: 400, h: 300 }, image) - 4 / 3) < 1e-9);
  const t = transformOf({ zoom: coverZoom({ w: 400, h: 300 }, image), cx: 0.5, cy: 0.5 }, { w: 400, h: 300 }, image);
  assert.ok(Math.abs(image.h * t.scale - 300) < 1e-9, 'fills the height');
  assert.equal(coverZoom({ w: 0, h: 300 }, image), 1);
});
