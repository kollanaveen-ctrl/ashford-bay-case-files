import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shouldAutoLandscape, enterLandscape, exitLandscape } from '../src/ui/landscape.js';

const ANDROID = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36';
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1';

function fakeBrowser({ ua = ANDROID, portrait = true, coarse = true, fullscreen = true, lock = true, lockFails = false } = {}) {
  const calls = [];
  const doc = {
    fullscreenEnabled: fullscreen,
    fullscreenElement: null,
    documentElement: {
      requestFullscreen: async (opts) => { calls.push(['fullscreen', opts]); doc.fullscreenElement = doc.documentElement; },
    },
    exitFullscreen: async () => { calls.push(['exitFullscreen']); doc.fullscreenElement = null; },
  };
  const orientation = lock ? {
    lock: async (kind) => { calls.push(['lock', kind]); if (lockFails) throw new Error('NotSupportedError'); },
    unlock: () => calls.push(['unlock']),
  } : {};
  const win = {
    navigator: { userAgent: ua },
    screen: { orientation },
    matchMedia: (q) => ({ matches: (q.includes('portrait') && portrait) || (q.includes('coarse') && coarse) }),
  };
  return { doc, win, calls };
}

test('auto landscape only for an Android touch phone held upright that can go full screen and lock', () => {
  assert.equal(shouldAutoLandscape(fakeBrowser()), true);
  assert.equal(shouldAutoLandscape(fakeBrowser({ ua: IPHONE })), false, 'iPhone Safari cannot lock orientation');
  assert.equal(shouldAutoLandscape(fakeBrowser({ portrait: false })), false, 'already sideways');
  assert.equal(shouldAutoLandscape(fakeBrowser({ coarse: false })), false, 'mouse / desktop');
  assert.equal(shouldAutoLandscape(fakeBrowser({ fullscreen: false })), false);
  assert.equal(shouldAutoLandscape(fakeBrowser({ lock: false })), false);
});

test('enterLandscape goes full screen first, then locks to landscape', async () => {
  const b = fakeBrowser();
  assert.equal(await enterLandscape(b), true);
  assert.deepEqual(b.calls.map((c) => c[0]), ['fullscreen', 'lock']);
  assert.equal(b.calls[1][1], 'landscape');
});

test('enterLandscape does nothing on devices that do not qualify', async () => {
  const b = fakeBrowser({ ua: IPHONE });
  assert.equal(await enterLandscape(b), false);
  assert.deepEqual(b.calls, []);
});

test('a refused lock leaves full screen again so the normal portrait view is used', async () => {
  const b = fakeBrowser({ lockFails: true });
  assert.equal(await enterLandscape(b), false);
  assert.deepEqual(b.calls.map((c) => c[0]), ['fullscreen', 'lock', 'exitFullscreen']);
  assert.equal(b.doc.fullscreenElement, null);
});

test('exitLandscape unlocks and leaves full screen, and is safe when nothing was entered', async () => {
  const b = fakeBrowser();
  await enterLandscape(b);
  await exitLandscape(b);
  assert.deepEqual(b.calls.map((c) => c[0]).slice(2), ['unlock', 'exitFullscreen']);
  const idle = fakeBrowser();
  await exitLandscape(idle);
  assert.deepEqual(idle.calls.map((c) => c[0]), ['unlock']);
});

test('without a browser (server-side tests) every call is a harmless no-op', async () => {
  assert.equal(shouldAutoLandscape(null), false);
  assert.equal(await enterLandscape(null), false);
  await exitLandscape(null);
});
