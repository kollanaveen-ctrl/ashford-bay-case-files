// The hidden-object crime scene. Tap the listed objects in the picture; your partner gives progressive hints.
// Camera (pinch, drag, double tap, wheel, buttons, keys) lives in ui/sceneView.js + ui/sceneInput.js; the HUD in
// ui/sceneHud.js; hint visuals in ui/sceneHints.js. Portrait: title and HUD around the picture. Landscape: the
// picture takes the full height and the HUD moves to a side panel (styles.css).
import { h, button, showToast, withIcon } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { coachTip } from '../ui/coach.js';
import { clueCard } from '../ui/cards.js';
import { hitTest } from '../ui/camera.js';
import { nextHint, boundsOf, areasJoined } from '../ui/hints.js';
import { buildStage, createCameraView, stageMarker } from '../ui/sceneView.js';
import { attachSceneInput } from '../ui/sceneInput.js';
import { BLOCK_EVENT, UNBLOCK_EVENT, gameBlocked, unlockLandscape } from '../ui/orientation.js';
import { buildHud, updateHud, updateZoomButtons } from '../ui/sceneHud.js';
import { showHint, later } from '../ui/sceneHints.js';
import { createRun, applyFind, applyWrongTap, isComplete, isLocked, finalScore, timeBonus, hintBonus } from '../logic/scoring.js';
import { chooseTargets } from '../logic/targets.js';
import { findTask, isTaskDone } from '../logic/caseLogic.js';
import { skillProfile, sceneHints, scoredHintsLeft } from '../ai/adaptive.js';
import { renderSceneResult } from './sceneResult.js';

const MISS_MS = 650;
const POP_MS = 900;
const CLUE_MS = 1500;
const FLASH_MS = 420;
const TICK_MS = 200;
const RESULT_DELAY_MS = 600;
const MIN_TAP_PX = 32; // smallest on-screen size of a tap area (picture objects; buttons are 44px)
const DOUBLE_TAP_MS = 280; // a miss waits this long, so a double tap on empty space zooms instead of costing points
const DOUBLE_TAP_PX = 30;
// Open the game with ?hotspots to see every tap area and read picture coordinates (for adding scenes).
const DEBUG_HOTSPOTS = new URLSearchParams(window.location.search).has('hotspots');

/** Only scenes made from someone else's photo or art carry a credit; original illustrations show none. */
function photoCredit(scene) {
  const { credit } = scene;
  if (!credit) return null;
  return h('p', { class: 'photo-credit' }, 'Image: ',
    h('a', { href: credit.source, target: '_blank', rel: 'noopener noreferrer' }, `“${credit.title}”`), ` by ${credit.author}, `,
    h('a', { href: credit.licenseUrl, target: '_blank', rel: 'noopener noreferrer' }, credit.license), credit.changes ? ` (${credit.changes})` : '');
}

function floatText(env, { x, y }, text, cls) {
  const el = h('span', { class: cls, style: { left: `${x}px`, top: `${y}px` } }, text);
  env.stage.append(el);
  later(env.session, () => el.remove(), cls === 'miss' ? MISS_MS : POP_MS);
}

function flash(env, el, cls) {
  el.classList.remove(cls);
  void el.offsetWidth; // restart the animation when it repeats quickly
  el.classList.add(cls);
  later(env.session, () => el.classList.remove(cls), FLASH_MS);
}

function showNewClue(env, id) {
  const card = h('div', { class: 'new-clue', role: 'status' }, h('div', { class: 'new-clue-title' }, 'New clue!'), clueCard(env.ctx, ['evidence', id]));
  env.wrap.append(card);
  env.ctx.sfx.play('clue');
  later(env.session, () => card.remove(), CLUE_MS);
}

/**
 * Marks a found object. An object drawn as several touching tap areas (a diagonal iron bar is hugged by two boxes so
 * taps beside it miss) gets ONE green box and tick around all of them. Separate copies of an object in different
 * places (a life ring on the wall and one on the floor) keep a box each.
 */
function markFound(env, id, point, gained, combo) {
  const parts = env.objectEls.get(id) ?? [];
  const obj = env.scene.objects.find((o) => o.id === id);
  if (obj && areasJoined(obj.areas)) stageMarker(env.stage, boundsOf(obj), 'hotspot found');
  else parts.forEach((el) => el.classList.add('found'));
  env.hud.items.get(id).classList.add('found');
  env.ctx.sfx.play('find');
  floatText(env, point, combo > 1 ? `+${gained} ×${combo}` : `+${gained}`, 'score-pop');
  flash(env, env.hud.refs.count.parentElement, 'bump');
  if (env.required.includes(id)) showNewClue(env, id);
}

function applyMiss(env, point) {
  const { session, ctx } = env;
  session.pendingMiss = null;
  if (!session.ready || session.finished || session.pausedAt) return;
  const now = performance.now();
  if (isLocked(session.run, now)) return;
  session.run = applyWrongTap(session.run, now, { relaxed: ctx.settings().relaxed });
  session.wrongTaps += 1;
  floatText(env, point, '×', 'miss');
  flash(env, env.wrap, 'flash-miss');
  ctx.sfx.play('miss');
  updateHud(env.hud, session, now);
}

function collect(env, id, point) {
  const { session } = env;
  const now = performance.now();
  const run = session.run;
  if (run.found.includes(id)) return; // tapping something already found is not a miss
  const next = applyFind(run, id, now);
  if (next === run) return;
  session.run = next;
  markFound(env, id, point, next.score - run.score, next.combo);
  updateHud(env.hud, session, now);
  if (isComplete(session.run)) finish(env, now);
}

function zoomFromDoubleTap(env, tap) {
  const at = env.camera.toView(tap.clientX, tap.clientY);
  if (env.camera.zoom() >= env.camera.maxZoom() - 0.01) env.camera.fit();
  else env.camera.zoomTo(env.camera.nextLevel(), at);
}

/** A clean tap (no drag, no second finger): collect, or after a short wait count a miss unless it was a double tap. */
function handleTap(env, tap) {
  const { session, scene } = env;
  if (!session.ready || session.finished || session.pausedAt) return;
  const prev = session.lastTap;
  const isDouble = prev && tap.time - prev.time < DOUBLE_TAP_MS && Math.hypot(tap.clientX - prev.clientX, tap.clientY - prev.clientY) < DOUBLE_TAP_PX;
  const point = env.camera.toImage(tap.clientX, tap.clientY);
  const { run } = session;
  const id = hitTest(scene.objects, point, env.camera.transform().scale, { targets: run.targets, found: run.found, minTapPx: MIN_TAP_PX });
  if (DEBUG_HOTSPOTS) showToast(`x ${Math.round(point.x)}, y ${Math.round(point.y)}${id ? ` · ${id}` : ''}`);
  if (isDouble && session.pendingMiss) {
    clearTimeout(session.pendingMiss);
    session.timers.delete(session.pendingMiss);
    session.pendingMiss = null;
    session.lastTap = null;
    zoomFromDoubleTap(env, tap);
    return;
  }
  session.lastTap = tap;
  if (id && run.targets.includes(id)) { collect(env, id, point); return; }
  if (id && run.found.includes(id)) return;
  const timer = setTimeout(() => { session.timers.delete(timer); applyMiss(env, point); }, DOUBLE_TAP_MS);
  session.timers.add(timer);
  session.pendingMiss = timer;
}

function useHint(env) {
  const { session, ctx } = env;
  if (!session.ready || session.finished || session.pausedAt || session.hintsLeft <= 0) return;
  const hint = nextHint(session.hint, session.run, ctx.rng);
  if (!hint) return;
  session.hint = hint;
  session.hintsLeft -= 1;
  ctx.dispatch({ type: 'RECORD_HINT' });
  ctx.sfx.play('hint');
  showHint(env, hint);
  updateHud(env.hud, session, performance.now());
}

function finish(env, now) {
  const { ctx, scene, session, task, partner } = env;
  session.finished = true;
  clearInterval(session.tick);
  const scored = scoredHintsLeft(session.hintsLeft, partner.hints ?? 0);
  const score = finalScore(session.run, now, scored);
  const previousTotal = ctx.getState().sceneTotals[scene.id] ?? 0;
  ctx.dispatch({ type: 'FINISH_SCENE', sceneId: scene.id, score });
  ctx.dispatch({
    type: 'RECORD_SCENE_STATS', sceneId: scene.id, ms: Math.round(now - session.run.startedAt),
    wrongTaps: session.wrongTaps, hints: Math.max(0, session.hintsTotal - session.hintsLeft),
  });
  if (env.firstTime) ctx.dispatch({ type: 'COMPLETE_TASK', taskId: task.id });
  const showStory = env.firstTime && task.afterScene?.length;
  const overlay = renderSceneResult(ctx, {
    scene, task: env.firstTime ? task : null, partner, run: session.run, score, previousTotal,
    timeBonus: timeBonus(session.run, now), hintBonus: hintBonus(scored),
    onContinue: () => (showStory ? ctx.navigate({ name: 'cutscene', script: 'afterScene', taskId: task.id }) : ctx.toCase('case')),
  });
  later(session, () => { env.root.append(overlay); ctx.sfx.play('star'); }, RESULT_DELAY_MS);
}

function toggleFullscreen(root) {
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
    return;
  }
  // No orientation lock: the scene works upright and sideways. iOS Safari has no Fullscreen API: the option is hidden.
  root.requestFullscreen().catch(() => showToast('Full screen is not available here.'));
}

/** Stops the clock and shows the pause menu (Resume / Full screen / Restart / Leave). */
function pauseGame(env) {
  const { session, ctx } = env;
  if (!session.ready || session.finished || session.pausedAt) return;
  session.pausedAt = performance.now();
  const resumeBtn = button(withIcon('play', 'Resume'), () => resumeGame(env), 'primary big');
  const fullscreen = document.fullscreenEnabled
    ? button(withIcon('fullscreen', document.fullscreenElement ? 'Leave full screen' : 'Full screen'), () => { resumeGame(env); toggleFullscreen(env.root); }, 'ghost')
    : null;
  session.pauseMenu = h('div', { class: 'pause-overlay', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'pause-title' },
    h('div', { class: 'pause-card paper' },
      h('h2', { id: 'pause-title' }, icon('pause'), h('span', {}, 'Paused')),
      h('p', { class: 'muted' }, 'The clock is stopped. Take your time.'),
      resumeBtn, fullscreen,
      button(withIcon('restart', 'Restart this search'), () => ctx.navigate({ ...env.route }), 'ghost'),
      button(withIcon('back', 'Leave the scene'), () => ctx.toCase(), 'ghost')));
  env.root.append(session.pauseMenu);
  env.root.classList.add('paused');
  resumeBtn.focus();
}

/** Restarts the clock; every time in the run moves forward by the paused time, so pausing never costs points. */
function resumeGame(env) {
  const { session } = env;
  if (!session.pausedAt) return;
  const shift = performance.now() - session.pausedAt;
  const { run } = session;
  session.run = {
    ...run,
    startedAt: run.startedAt + shift,
    lastFindAt: run.lastFindAt === null ? null : run.lastFindAt + shift,
    lockedUntil: run.lockedUntil ? run.lockedUntil + shift : 0,
    wrongTapTimes: run.wrongTapTimes.map((t) => t + shift),
  };
  session.pausedAt = null;
  session.pauseMenu?.remove();
  session.pauseMenu = null;
  env.root.classList.remove('paused');
  updateHud(env.hud, session, performance.now());
  env.wrap.focus({ preventScroll: true });
}

function createEnv(ctx, route) {
  const scene = ctx.scenes[route.sceneId];
  if (!scene) throw new Error(`Unknown scene: ${route.sceneId}`);
  const task = route.taskId ? findTask(ctx.caseData, route.taskId) : null;
  const partner = { id: route.partnerId, ...(ctx.team[route.partnerId] ?? ctx.team.reyes) };
  const firstTime = Boolean(task) && !isTaskDone(ctx.getState().progress, task.id);
  const required = firstTime ? (task.effects?.evidence ?? []).filter((id) => scene.objects.some((o) => o.id === id)) : [];
  const targets = chooseTargets(scene.objects, required, scene.findCount, ctx.rng);
  const { stats, progress } = ctx.getState();
  const hints = sceneHints(partner.hints ?? 0, skillProfile(stats, progress));
  const session = {
    run: createRun(targets, performance.now()), ready: false, hintsLeft: hints.total, hintsTotal: hints.total, spareHints: hints.bonus, finished: false, timers: new Set(),
    tick: null, hint: null, wrongTaps: 0, lastTap: null, pendingMiss: null,
  };
  return { ctx, scene, task, partner, firstTime, required, targets, session, route };
}

function startClock(env) {
  const { session } = env;
  if (session.ready) return;
  session.ready = true;
  if (session.spareHints > 0) showToast(`${env.partner.name} brings ${session.spareHints === 1 ? 'a spare hint' : `${session.spareHints} spare hints`} for this scene.`);
  session.run = createRun(env.targets, performance.now());
  session.tick = setInterval(() => { if (!session.pausedAt) updateHud(env.hud, session, performance.now()); }, TICK_MS);
  updateHud(env.hud, session, performance.now());
  // Loaded behind the rotate screen (device upright): start paused, so not a second is lost before the player turns it.
  if (gameBlocked()) { pauseGame(env); session.pausedByRotation = Boolean(session.pausedAt); }
}

export function renderSceneScreen(ctx, route) {
  const env = createEnv(ctx, route);
  const { scene, session } = env;
  const onLoad = () => coachTip(ctx, 'scene', 'Find the objects in the *list* and tap them in the scene. Quick finds in a row give a *combo*. *Pinch* or double-tap to zoom, drag to look around. Stuck? Tap *my picture*: each tap gives a clearer hint.',
    { target: env.hud.refs.hint, onClose: () => startClock(env) });
  const onError = () => env.wrap.replaceChildren(h('div', { class: 'stage-error' },
    h('p', {}, `The picture for ${scene.name} could not be loaded.`), button('Back to the case file', () => ctx.toCase(), 'primary')));
  const onHidden = () => { if (document.hidden) pauseGame(env); }; // switching apps or tabs pauses the search
  // Turning the device upright (rotate screen) pauses the clock; turning it back resumes exactly where it was,
  // unless the player had already paused the search themselves.
  const onBlocked = () => {
    if (env.session.pausedAt) return;
    pauseGame(env);
    env.session.pausedByRotation = Boolean(env.session.pausedAt);
  };
  const onUnblocked = () => {
    if (!env.session.pausedByRotation) return;
    env.session.pausedByRotation = false;
    resumeGame(env);
  };

  Object.assign(env, buildStage(scene, { onLoad, onError, debug: DEBUG_HOTSPOTS }));
  env.root = h('section', { class: 'scene-screen', style: { '--ar': String(scene.width / scene.height), '--ar-ratio': `${scene.width} / ${scene.height}` } });
  env.hud = buildHud(env, env.targets, {
    onHint: () => useHint(env),
    onPause: () => pauseGame(env),
    onZoomIn: () => env.camera.step(1),
    onZoomOut: () => env.camera.step(-1),
    onFit: () => env.camera.fit(),
  });
  env.camera = createCameraView(env.wrap, env.stage, env.photo, scene, { onChange: (zoom, max) => updateZoomButtons(env.hud, zoom, max) });
  env.root.append(...[env.hud.top, env.hud.title, env.wrap, env.hud.bottom, photoCredit(scene)].filter(Boolean));
  const detachInput = attachSceneInput(env.wrap, env.camera, { onTap: (tap) => handleTap(env, tap) });
  updateHud(env.hud, session, performance.now());
  document.addEventListener('visibilitychange', onHidden);
  window.addEventListener(BLOCK_EVENT, onBlocked);
  window.addEventListener(UNBLOCK_EVENT, onUnblocked);
  return {
    node: env.root,
    dispose: () => {
      document.removeEventListener('visibilitychange', onHidden);
      window.removeEventListener(BLOCK_EVENT, onBlocked);
      window.removeEventListener(UNBLOCK_EVENT, onUnblocked);
      detachInput();
      clearInterval(session.tick);
      env.camera.dispose();
      session.timers.forEach(clearTimeout);
      // Leave full screen / the Android landscape lock, unless the next screen is a search again (Restart).
      // navigate() sets the new route right after this cleanup, so check it a moment later.
      queueMicrotask(() => { if (document.body.dataset.route !== 'scene') unlockLandscape(); });
    },
  };
}
