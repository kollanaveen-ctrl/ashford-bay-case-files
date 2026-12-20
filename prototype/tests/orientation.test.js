// The crime-scene search is played in landscape: the orientation guard blocks ONLY the search in portrait on touch
// devices, makes it inert, pauses it and resumes it on rotation; every other screen works upright. The Android
// landscape lock is asked for only where it can work, and released when the player leaves the search.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  PORTRAIT_BLOCK_QUERY, BLOCK_EVENT, UNBLOCK_EVENT, isPortraitBlocked, gameBlocked, canLockLandscape, lockLandscape, unlockLandscape, createOrientationGuard,
} from '../src/ui/orientation.js';

/** A tiny fake browser: one media query whose result the test flips, elements with inert, events. */
function fakeBrowser({ portrait = true, coarse = true, android = false, lockable = true, lockRefused = false, route = 'scene' } = {}) {
  const state = { portrait, coarse };
  const listeners = new Map();
  const on = (target) => ({
    addEventListener(type, fn) { listeners.set(`${target}:${type}`, [...(listeners.get(`${target}:${type}`) ?? []), fn]); },
    removeEventListener(type, fn) { listeners.set(`${target}:${type}`, (listeners.get(`${target}:${type}`) ?? []).filter((f) => f !== fn)); },
  });
  const fire = (target, type, event) => (listeners.get(`${target}:${type}`) ?? []).forEach((fn) => fn(event));
  const classes = new Set();
  const elements = Object.fromEntries(['topbar', 'screen', 'modals', 'toasts', 'boot'].map((id) => [id, { id, inert: false }]));
  const overlay = { attrs: {}, setAttribute(k, v) { this.attrs[k] = v; }, ...on('overlay') };
  const calls = [];
  const body = { dataset: { route } };
  let routeObserver = null;
  const doc = {
    ...on('doc'),
    body,
    fullscreenEnabled: lockable, fullscreenElement: null,
    documentElement: {
      classList: { toggle: (c, v) => (v ? classes.add(c) : classes.delete(c)), contains: (c) => classes.has(c) },
      requestFullscreen: async () => { calls.push('fullscreen'); doc.fullscreenElement = {}; },
    },
    getElementById: (id) => (id === 'rotate-device' ? overlay : elements[id] ?? null),
    exitFullscreen: async () => { calls.push('exit fullscreen'); doc.fullscreenElement = null; },
  };
  const dispatched = [];
  const win = {
    ...on('win'),
    navigator: { userAgent: android ? 'Mozilla/5.0 (Linux; Android 15)' : 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0)' },
    screen: { orientation: { ...on('orientation'), lock: lockable ? async () => { calls.push('lock'); if (lockRefused) throw new Error('NotSupportedError'); } : undefined, unlock: () => { calls.push('unlock'); } } },
    MutationObserver: class { constructor(fn) { routeObserver = fn; } observe() {} disconnect() { routeObserver = null; } },
    matchMedia: (q) => ({
      matches: q === PORTRAIT_BLOCK_QUERY ? state.portrait && state.coarse : q === '(pointer: coarse)' ? state.coarse : false,
      ...on(`media:${q}`),
    }),
    Event: class { constructor(type) { this.type = type; } },
    dispatchEvent: (e) => { dispatched.push(e.type); },
  };
  const rotate = (toPortrait) => { state.portrait = toPortrait; fire(`media:${PORTRAIT_BLOCK_QUERY}`, 'change'); };
  const goTo = (next) => { body.dataset.route = next; routeObserver?.(); };
  return { browser: { doc, win }, elements, overlay, classes, dispatched, calls, rotate, fire, goTo };
}

test('the CSS media query in index.html matches the one the guard uses (they must stay in step)', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.includes(`@media ${PORTRAIT_BLOCK_QUERY} {`));
  assert.ok(html.includes('body[data-route="scene"] #rotate-device { display: grid; }'), 'the CSS blocks only the search');
  assert.ok(html.includes('ROTATE YOUR DEVICE'));
  assert.ok(html.includes('Turn your device sideways to begin your investigation.'));
  assert.ok(html.includes('The crime-scene search is played in landscape mode.'));
  assert.ok(!/<button[^>]*>[^<]*(close|skip|continue)/i.test(html.slice(html.indexOf('id="rotate-device"'), html.indexOf('id="boot"'))), 'no close, skip or continue button');
});

test('the installed app (PWA) may turn freely: only the search needs landscape', () => {
  const manifest = JSON.parse(readFileSync(new URL('../manifest.webmanifest', import.meta.url), 'utf8'));
  assert.equal(manifest.orientation, 'any');
});

test('menus, story and dialogue work upright: only the search is blocked', () => {
  ['home', 'tablet', 'talk', 'interrogate', 'deduction', 'settings', 'cutscene', 'partner'].forEach((route) => {
    assert.equal(isPortraitBlocked(fakeBrowser({ portrait: true, route }).browser), false, route);
  });
  assert.equal(isPortraitBlocked(fakeBrowser({ portrait: true, route: 'scene' }).browser), true);
});

test('entering the search upright shows the rotate screen; leaving it lets the game run upright again', () => {
  const f = fakeBrowser({ portrait: true, route: 'partner' });
  const guard = createOrientationGuard({}, f.browser);
  assert.equal(guard.blocked(), false);
  f.goTo('scene');
  assert.equal(guard.blocked(), true);
  assert.ok(Object.values(f.elements).every((el) => el.inert));
  f.goTo('tablet');
  assert.equal(guard.blocked(), false);
  assert.ok(Object.values(f.elements).every((el) => !el.inert));
  assert.deepEqual(f.dispatched, [UNBLOCK_EVENT, BLOCK_EVENT, UNBLOCK_EVENT]);
});

test('leaving the search releases the Android landscape lock and full screen', async () => {
  const f = fakeBrowser({ android: true, portrait: false });
  await lockLandscape(f.browser);
  await unlockLandscape(f.browser);
  assert.deepEqual(f.calls, ['fullscreen', 'lock', 'unlock', 'exit fullscreen']);
  await unlockLandscape(null);
});

test('only touch devices held upright are blocked; desktops and landscape never are', () => {
  assert.equal(isPortraitBlocked(fakeBrowser({ portrait: true, coarse: true }).browser), true);
  assert.equal(isPortraitBlocked(fakeBrowser({ portrait: false, coarse: true }).browser), false);
  assert.equal(isPortraitBlocked(fakeBrowser({ portrait: true, coarse: false }).browser), false, 'a tall desktop window cannot be rotated');
  assert.equal(isPortraitBlocked(null), false);
});

test('opening in portrait: the game is inert and hidden, the screens are told to pause, the music stops', () => {
  const f = fakeBrowser({ portrait: true });
  let blockedHooks = 0;
  const guard = createOrientationGuard({ onBlock: () => { blockedHooks += 1; } }, f.browser);
  assert.equal(guard.blocked(), true);
  assert.ok(Object.values(f.elements).every((el) => el.inert));
  assert.equal(gameBlocked(f.browser.doc), true);
  assert.equal(f.overlay.attrs['aria-hidden'], 'false');
  assert.deepEqual(f.dispatched, [BLOCK_EVENT]);
  assert.equal(blockedHooks, 1);
});

test('rotating to landscape and back resumes and re-blocks, firing each change once', () => {
  const f = fakeBrowser({ portrait: false });
  const log = [];
  createOrientationGuard({ onBlock: () => log.push('stop music'), onUnblock: () => log.push('resume music') }, f.browser);
  assert.deepEqual(f.dispatched, [UNBLOCK_EVENT]); // opening in landscape: playable at once
  assert.ok(Object.values(f.elements).every((el) => !el.inert));
  f.rotate(true);
  f.rotate(true); // repeated events (resize + orientationchange) must not double-pause
  f.rotate(false);
  assert.deepEqual(f.dispatched, [UNBLOCK_EVENT, BLOCK_EVENT, UNBLOCK_EVENT]);
  assert.deepEqual(log, ['resume music', 'stop music', 'resume music']);
  assert.equal(gameBlocked(f.browser.doc), false);
});

test('resize, full-screen changes and returning to the app re-check the orientation', () => {
  const f = fakeBrowser({ portrait: false });
  createOrientationGuard({}, f.browser);
  for (const [target, type] of [['win', 'resize'], ['doc', 'fullscreenchange'], ['doc', 'visibilitychange'], ['win', 'pageshow'], ['win', 'orientationchange']]) {
    f.dispatched.length = 0;
    f.rotate.call(null, false); // no change yet
    const toggled = f.dispatched.length;
    assert.equal(toggled, 0);
    // flip the state silently, then let only this event notice it
    f.browser.win.matchMedia = ((orig) => (q) => ({ ...orig(q), matches: q === PORTRAIT_BLOCK_QUERY ? true : orig(q).matches }))(f.browser.win.matchMedia);
    f.fire(target, type);
    assert.deepEqual(f.dispatched, [BLOCK_EVENT], `${target}:${type}`);
    f.browser.win.matchMedia = ((orig) => (q) => ({ ...orig(q), matches: q === PORTRAIT_BLOCK_QUERY ? false : orig(q).matches }))(f.browser.win.matchMedia);
    f.fire(target, type);
  }
});

test('dispose stops watching', () => {
  const f = fakeBrowser({ portrait: false });
  const guard = createOrientationGuard({}, f.browser);
  guard.dispose();
  f.dispatched.length = 0;
  f.rotate(true);
  assert.deepEqual(f.dispatched, []);
});

test('Android: full screen then a landscape lock; a refusal changes nothing and never throws', async () => {
  const android = fakeBrowser({ android: true, portrait: false });
  assert.equal(canLockLandscape(android.browser), true);
  assert.equal(await lockLandscape(android.browser), true);
  assert.deepEqual(android.calls, ['fullscreen', 'lock']);
  const refused = fakeBrowser({ android: true, lockRefused: true });
  assert.equal(await lockLandscape(refused.browser), false);
});

test('iPhone and desktop cannot lock the orientation, so nothing is asked (the rotate screen guards them)', async () => {
  const iphone = fakeBrowser({ android: false });
  assert.equal(canLockLandscape(iphone.browser), false);
  assert.equal(await lockLandscape(iphone.browser), false);
  assert.deepEqual(iphone.calls, []);
  assert.equal(canLockLandscape(fakeBrowser({ android: true, coarse: false }).browser), false);
  assert.equal(canLockLandscape(fakeBrowser({ android: true, lockable: false }).browser), false);
  assert.equal(await lockLandscape(null), false);
});

test('tapping the rotate screen on Android asks for the landscape lock', async () => {
  const f = fakeBrowser({ android: true, portrait: true });
  createOrientationGuard({}, f.browser);
  f.fire('overlay', 'pointerup');
  await new Promise((r) => setTimeout(r, 0));
  assert.deepEqual(f.calls, ['fullscreen', 'lock']);
});
