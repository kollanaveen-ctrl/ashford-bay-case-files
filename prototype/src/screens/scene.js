// The hidden-object crime scene. Tap the listed objects in the photo; your partner gives hints.
// Phones: zoom buttons with drag-to-look-around, full screen, a rotate tip, and bigger tap areas for tiny objects.
import { h, px, button, portrait, showToast, withIcon } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { coachTip } from '../ui/coach.js';
import { clueCard } from '../ui/cards.js';
import {
  SCORING, createRun, applyFind, applyWrongTap, isComplete, isLocked, finalScore, timeBonus, hintBonus,
} from '../logic/scoring.js';
import { chooseTargets, pickHint } from '../logic/targets.js';
import { findTask, isTaskDone } from '../logic/caseLogic.js';
import { renderSceneResult } from './sceneResult.js';

const HINT_MS = 2200;
const MISS_MS = 650;
const POP_MS = 900;
const CLUE_MS = 1500;
const TICK_MS = 200;
const RESULT_DELAY_MS = 600;
const MIN_TAP_PX = 28; // smallest on-screen size of a clickable area
const TAP_SLOP_PX = 10; // a press that moves further than this is a drag, not a tap
const ZOOM_LEVELS = [1, 1.6, 2.4];
// Open the game with ?hotspots to see every clickable area and read click coordinates (for adding scenes).
const DEBUG_HOTSPOTS = new URLSearchParams(window.location.search).has('hotspots');

function hotspotEl(id, [x, y, w, hgt]) {
  return h('div', { class: 'hotspot', dataset: { id, rect: [x, y, w, hgt].join(',') }, style: { left: px(x), top: px(y), width: px(w), height: px(hgt) } });
}

/** Grows small clickable areas (around their centre) so each is at least MIN_TAP_PX on screen. */
function padHotspots(stage, scale) {
  const minSize = MIN_TAP_PX / scale;
  stage.querySelectorAll('.hotspot').forEach((el) => {
    const [x, y, w, hgt] = el.dataset.rect.split(',').map(Number);
    const padX = Math.max(0, (minSize - w) / 2);
    const padY = Math.max(0, (minSize - hgt) / 2);
    Object.assign(el.style, { left: px(x - padX), top: px(y - padY), width: px(w + 2 * padX), height: px(hgt + 2 * padY) });
  });
}

function buildStage(scene, { onLoad, onError }) {
  const photo = h('img', { class: 'scene-photo', alt: `Crime scene: ${scene.name}`, width: scene.width, height: scene.height, draggable: 'false', onload: onLoad, onerror: onError });
  photo.src = scene.image; // set after the listeners so a cached photo can't load before we listen
  const stage = h('div', { class: `stage ${DEBUG_HOTSPOTS ? 'debug' : ''}`, style: { width: px(scene.width), height: px(scene.height) } }, photo);
  const objectEls = new Map();
  scene.objects.flatMap((obj) => obj.areas.map((area) => ({ id: obj.id, area })))
    .sort((a, b) => b.area[2] * b.area[3] - a.area[2] * a.area[3]) // big first, so small objects sit on top
    .forEach(({ id, area }) => {
      const el = hotspotEl(id, area);
      objectEls.set(id, [...(objectEls.get(id) ?? []), el]);
      stage.append(el);
    });
  const ribbon = h('div', { class: 'scene-ribbon', 'aria-hidden': 'true' }, scene.name);
  const wrap = h('div', { class: 'stage-wrap', style: { aspectRatio: `${scene.width} / ${scene.height}` } }, stage, ribbon);
  return { wrap, stage, objectEls };
}

/** Fits the stage to the screen width, and handles zoom + pan. */
function createViewport(wrap, stage, stageW, stageH) {
  const v = { base: 1, zoom: 1, tx: 0, ty: 0, paddedFor: null };
  function apply() {
    const scale = v.base * v.zoom;
    const scaleChanged = scale !== v.paddedFor;
    v.tx = Math.min(0, Math.max(wrap.clientWidth - stageW * scale, v.tx));
    v.ty = Math.min(0, Math.max(wrap.clientHeight - stageH * scale, v.ty));
    stage.style.transform = `translate(${v.tx}px, ${v.ty}px) scale(${scale})`;
    stage.dataset.scale = String(scale);
    stage.classList.toggle('zoomed', v.zoom > 1);
    if (scaleChanged) { // panning only moves the photo; re-size tap areas only when the scale changes
      padHotspots(stage, scale);
      v.paddedFor = scale;
    }
  }
  function fit() {
    const base = wrap.clientWidth / stageW;
    if (base <= 0) return; // not on screen yet
    v.base = base;
    apply();
  }
  const observer = new ResizeObserver(fit);
  observer.observe(wrap);
  fit();
  return {
    zoom: () => v.zoom,
    setZoom(z) {
      const cx = wrap.clientWidth / 2;
      const cy = wrap.clientHeight / 2;
      const ratio = z / v.zoom;
      v.zoom = z;
      v.tx = cx - (cx - v.tx) * ratio;
      v.ty = cy - (cy - v.ty) * ratio;
      apply();
    },
    panBy(dx, dy) { v.tx += dx; v.ty += dy; apply(); },
    dispose: () => observer.disconnect(),
  };
}

/** Only scenes made from someone else's photo or art carry a credit; original illustrations show none. */
function photoCredit(scene) {
  const { credit } = scene;
  if (!credit) return null;
  return h('p', { class: 'photo-credit' }, 'Image: ',
    h('a', { href: credit.source, target: '_blank', rel: 'noopener noreferrer' }, `“${credit.title}”`), ` by ${credit.author}, `,
    h('a', { href: credit.licenseUrl, target: '_blank', rel: 'noopener noreferrer' }, credit.license), credit.changes ? ` (${credit.changes})` : '');
}

// Combo meter segments: one per multiplier above ×1 (×2 … ×MAX_COMBO).
const COMBO_STEPS = Array.from({ length: SCORING.MAX_COMBO - 1 }, (_, i) => i + 2);

/** A labelled readout panel for the top bar (TIME / SCORE). */
function hudPanel(cls, label, icon, value) {
  return h('div', { class: `hud-panel ${cls}` },
    h('span', { class: 'hud-label' }, label),
    h('span', { class: 'hud-readout' }, icon ? h('span', { class: 'hud-icon', 'aria-hidden': 'true' }, icon) : null, value));
}

function buildComboMeter() {
  const segments = COMBO_STEPS.map((n) => h('span', { class: 'seg', dataset: { n: String(n) } }, `×${n}`));
  const drain = h('span', { class: 'meter-drain' });
  const lock = h('span', { class: 'meter-lock' }, 'Slow down!');
  const meter = h('div', { class: 'hud-meter', role: 'img', 'aria-label': 'Combo meter' }, h('span', { class: 'meter-track' }, segments), drain, lock);
  return { meter, segments, drain, lock };
}

function buildHud(env, targets, handlers) {
  const { scene, partner, ctx } = env;
  const showTimer = ctx.settings().showTimer;
  const combo = buildComboMeter();
  const refs = {
    score: h('strong', { class: 'hud-value' }, '0'),
    timer: h('strong', { class: 'hud-value' }, '00:00'),
    count: h('strong', { class: 'count-value' }, `0/${targets.length}`),
    hintCount: h('span', { class: 'hint-count' }),
    hint: null,
    ...combo,
  };
  refs.hint = h('button', { type: 'button', class: 'partner-hint', 'aria-label': `Hint from ${partner.name}`, onclick: handlers.onHint },
    h('span', { class: 'hint-ring' }, portrait(partner, 'md')), h('span', { class: 'hint-label' }, 'Hint'), refs.hintCount);
  const square = (name, onClick, aria, title = aria) => button(icon(name), onClick, 'hud-btn', { 'aria-label': aria, title });
  const actions = h('div', { class: 'hud-actions' },
    square('zoomOut', handlers.onZoomOut, 'Zoom out'),
    square('zoomIn', handlers.onZoomIn, 'Zoom in (drag to look around)', 'Zoom in, then drag to look around'),
    document.fullscreenEnabled ? square('fullscreen', handlers.onFullscreen, 'Full screen') : null,
    square('pause', handlers.onPause, 'Pause'));
  const nameOf = (id) => scene.objects.find((o) => o.id === id).name;
  const items = new Map(targets.map((id) => [id, h('li', { class: 'item' }, h('span', {}, nameOf(id)))]));
  const top = h('header', { class: 'hud-top' },
    showTimer ? hudPanel('hud-time', 'Time', icon('clock'), refs.timer) : hudPanel('hud-time', 'Scene', null, h('strong', { class: 'hud-value small' }, scene.name)),
    combo.meter,
    hudPanel('hud-score', 'Score', null, refs.score),
    actions);
  const bottom = h('footer', { class: 'hud-bottom' },
    h('div', { class: 'hud-count', 'aria-live': 'polite' }, refs.count, h('span', {}, 'items')),
    h('ul', { class: 'hud-items', 'aria-label': 'Objects to find' }, [...items.values()]),
    refs.hint);
  return { top, bottom, refs, items };
}

const pad2 = (n) => String(n).padStart(2, '0');

/** How much of the combo window is left (1 → just found something, 0 → combo over). */
function comboLeft(run, now) {
  if (run.combo < 1 || run.lastFindAt === null) return 0;
  return Math.max(0, 1 - (now - run.lastFindAt) / SCORING.COMBO_WINDOW_MS);
}

function updateHud(hud, session, now) {
  const { run } = session;
  const { refs } = hud;
  const elapsed = session.ready ? Math.floor((now - run.startedAt) / 1000) : 0;
  const left = comboLeft(run, now);
  const shownCombo = left > 0 ? run.combo : 0; // the multiplier only counts while the window is open
  refs.score.textContent = run.score.toLocaleString();
  refs.timer.textContent = `${pad2(Math.floor(elapsed / 60))}:${pad2(elapsed % 60)}`;
  refs.segments.forEach((seg) => seg.classList.toggle('lit', shownCombo >= Number(seg.dataset.n)));
  refs.drain.style.transform = `scaleX(${shownCombo > 1 ? left : 0})`;
  refs.meter.setAttribute('aria-label', shownCombo > 1 ? `Combo ×${shownCombo}` : 'No combo');
  refs.lock.classList.toggle('show', isLocked(run, now));
  refs.count.textContent = `${run.found.length}/${run.targets.length}`;
  refs.hintCount.textContent = String(session.hintsLeft);
  refs.hint.disabled = session.hintsLeft <= 0;
}

function later(session, fn, ms) {
  const id = setTimeout(() => { session.timers.delete(id); fn(); }, ms);
  session.timers.add(id);
}

/** Pointer position in photo pixels (the stage is scaled and may be zoomed/panned). */
function stagePoint(stage, event) {
  const rect = stage.getBoundingClientRect();
  const scale = Number(stage.dataset.scale) || 1;
  return { x: (event.clientX - rect.left) / scale, y: (event.clientY - rect.top) / scale };
}

function floatText(env, { x, y }, text, cls) {
  const el = h('span', { class: cls, style: { left: px(x), top: px(y) } }, text);
  env.stage.append(el);
  later(env.session, () => el.remove(), cls === 'miss' ? MISS_MS : POP_MS);
}

function showNewClue(env, id) {
  const card = h('div', { class: 'new-clue', role: 'status' }, h('div', { class: 'new-clue-title' }, 'New clue!'), clueCard(env.ctx, ['evidence', id]));
  env.root.append(card);
  env.ctx.sfx.play('clue');
  later(env.session, () => card.remove(), CLUE_MS);
}

function markFound(env, id, point, gained, combo) {
  env.objectEls.get(id).forEach((el) => el.classList.add('found'));
  env.hud.items.get(id).classList.add('found');
  env.ctx.sfx.play('find');
  floatText(env, point, combo > 1 ? `+${gained} ×${combo}` : `+${gained}`, 'score-pop');
  if (env.required.includes(id)) showNewClue(env, id);
}

/**
 * Which object a tap hit. Tap areas can overlap (tiny objects get bigger areas on phones), so when several are
 * under the finger, one the player is still looking for wins over the others.
 */
function objectAt(x, y, run) {
  const ids = document.elementsFromPoint(x, y).map((el) => el.closest?.('.hotspot')?.dataset.id).filter(Boolean);
  return ids.find((id) => run.targets.includes(id) && !run.found.includes(id)) ?? ids[0];
}

function handleTap(env, event) {
  const { session, ctx } = env;
  if (!session.ready || session.finished || session.pausedAt) return;
  const now = performance.now();
  const point = stagePoint(env.stage, event);
  const run = session.run;
  const id = objectAt(event.clientX, event.clientY, run);
  if (DEBUG_HOTSPOTS) showToast(`x ${Math.round(point.x)}, y ${Math.round(point.y)}${id ? ` · ${id}` : ''}`);
  if (id && run.found.includes(id)) return; // tapping something already found is not a miss
  if (id && run.targets.includes(id)) {
    const next = applyFind(run, id, now);
    if (next !== run) {
      session.run = next;
      markFound(env, id, point, next.score - run.score, next.combo);
    }
  } else if (!isLocked(run, now)) {
    session.run = applyWrongTap(run, now, { relaxed: ctx.settings().relaxed });
    floatText(env, point, '×', 'miss');
    ctx.sfx.play('miss');
  }
  updateHud(env.hud, session, now);
  if (isComplete(session.run)) finish(env, now);
}

/** Tap = press and release without moving; press and drag pans the zoomed photo. */
function attachPointer(env) {
  const press = { active: false, pointerId: null, x: 0, y: 0, moved: false };
  const reset = () => { press.active = false; press.pointerId = null; };
  env.stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || press.active) return; // one finger at a time: a second finger is ignored
    Object.assign(press, { active: true, pointerId: e.pointerId, x: e.clientX, y: e.clientY, moved: false, lastX: e.clientX, lastY: e.clientY });
    env.stage.setPointerCapture?.(e.pointerId); // keep getting events even if the pointer leaves the photo
  });
  env.stage.addEventListener('pointermove', (e) => {
    if (!press.active || e.pointerId !== press.pointerId) return;
    if (e.buttons === 0 && e.pointerType === 'mouse') { reset(); return; }
    if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > TAP_SLOP_PX) press.moved = true;
    if (press.moved && env.viewport.zoom() > 1) env.viewport.panBy(e.clientX - press.lastX, e.clientY - press.lastY);
    press.lastX = e.clientX;
    press.lastY = e.clientY;
  });
  env.stage.addEventListener('pointerup', (e) => {
    if (e.pointerId !== press.pointerId) return;
    if (press.active && !press.moved) handleTap(env, e);
    reset();
  });
  env.stage.addEventListener('pointercancel', reset);
  env.stage.addEventListener('lostpointercapture', reset);
}

function useHint(env) {
  const { session } = env;
  if (!session.ready || session.finished || session.pausedAt || session.hintsLeft <= 0) return;
  const id = pickHint(session.run, env.ctx.rng);
  if (!id) return;
  session.hintsLeft -= 1;
  env.ctx.sfx.play('hint');
  const els = env.objectEls.get(id);
  els.forEach((el) => el.classList.add('hint'));
  later(session, () => els.forEach((el) => el.classList.remove('hint')), HINT_MS);
  updateHud(env.hud, session, performance.now());
}

function finish(env, now) {
  const { ctx, scene, session, task } = env;
  session.finished = true;
  clearInterval(session.tick);
  const score = finalScore(session.run, now, session.hintsLeft);
  const previousTotal = ctx.getState().sceneTotals[scene.id] ?? 0;
  ctx.dispatch({ type: 'FINISH_SCENE', sceneId: scene.id, score });
  if (env.firstTime) ctx.dispatch({ type: 'COMPLETE_TASK', taskId: task.id });
  const showStory = env.firstTime && task.afterScene?.length;
  const overlay = renderSceneResult(ctx, {
    scene, task: env.firstTime ? task : null, partner: env.partner, run: session.run, score, previousTotal,
    timeBonus: timeBonus(session.run, now), hintBonus: hintBonus(session.hintsLeft),
    onContinue: () => (showStory ? ctx.navigate({ name: 'cutscene', script: 'afterScene', taskId: task.id }) : ctx.toCase('case')),
  });
  later(session, () => { env.root.append(overlay); ctx.sfx.play('star'); }, RESULT_DELAY_MS);
}

/** Stops the clock and shows the pause menu (Resume / Restart / Leave). */
function pauseGame(env) {
  const { session, ctx } = env;
  if (!session.ready || session.finished || session.pausedAt) return;
  session.pausedAt = performance.now();
  const resumeBtn = button(withIcon('play', 'Resume'), () => resumeGame(env), 'primary big');
  session.pauseMenu = h('div', { class: 'pause-overlay', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'pause-title' },
    h('div', { class: 'pause-card paper' },
      h('h2', { id: 'pause-title' }, icon('pause'), h('span', {}, 'Paused')),
      h('p', { class: 'muted' }, 'The clock is stopped. Take your time.'),
      resumeBtn,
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
}

function toggleFullscreen(root) {
  if (document.fullscreenElement) {
    document.exitFullscreen();
    return;
  }
  root.requestFullscreen()
    // Phones may refuse to lock the rotation; the game still works sideways or upright.
    .then(() => window.screen.orientation?.lock?.('landscape').catch(() => {}))
    .catch(() => showToast('Full screen is not available here.'));
}

export function renderSceneScreen(ctx, route) {
  const scene = ctx.scenes[route.sceneId];
  if (!scene) throw new Error(`Unknown scene: ${route.sceneId}`);
  const task = route.taskId ? findTask(ctx.caseData, route.taskId) : null;
  const partner = { id: route.partnerId, ...(ctx.team[route.partnerId] ?? ctx.team.reyes) };
  const firstTime = Boolean(task) && !isTaskDone(ctx.getState().progress, task.id);
  const required = firstTime ? (task.effects?.evidence ?? []).filter((id) => scene.objects.some((o) => o.id === id)) : [];
  const targets = chooseTargets(scene.objects, required, scene.findCount, ctx.rng);
  const session = { run: createRun(targets, performance.now()), ready: false, hintsLeft: partner.hints, finished: false, timers: new Set(), tick: null };
  const env = { ctx, scene, task, partner, firstTime, required, session, route };

  const start = () => {
    if (session.ready) return;
    session.ready = true;
    session.run = createRun(targets, performance.now());
    session.tick = setInterval(() => { if (!session.pausedAt) updateHud(env.hud, session, performance.now()); }, TICK_MS);
    updateHud(env.hud, session, performance.now());
  };
  const onLoad = () => coachTip(ctx, 'scene', 'Find the objects listed at the *bottom* in the scene and tap them. Quick finds in a row give a *combo*. Stuck? Tap *my picture* for a hint! On a phone, use *zoom* and drag to look around.',
    { target: env.hud.refs.hint, onClose: start });
  const onError = () => env.wrap.replaceChildren(h('div', { class: 'stage-error' },
    h('p', {}, `The picture for ${scene.name} could not be loaded.`), button('Back to the case file', () => ctx.toCase(), 'primary')));
  const onHidden = () => { if (document.hidden) pauseGame(env); }; // switching apps or tabs pauses the search

  const { wrap, stage, objectEls } = buildStage(scene, { onLoad, onError });
  Object.assign(env, { wrap, stage, objectEls });
  const root = h('section', { class: 'scene-screen' });
  env.root = root;
  env.viewport = createViewport(wrap, stage, scene.width, scene.height);
  env.hud = buildHud(env, targets, {
    onHint: () => useHint(env),
    onPause: () => pauseGame(env),
    onZoomIn: () => env.viewport.setZoom(ZOOM_LEVELS[Math.min(ZOOM_LEVELS.indexOf(env.viewport.zoom()) + 1, ZOOM_LEVELS.length - 1)]),
    onZoomOut: () => env.viewport.setZoom(ZOOM_LEVELS[Math.max(ZOOM_LEVELS.indexOf(env.viewport.zoom()) - 1, 0)]),
    onFullscreen: () => toggleFullscreen(root),
  });
  root.append(...[h('div', { class: 'rotate-tip' }, icon('restart'), h('span', {}, 'Turn your phone sideways for a bigger scene')), env.hud.top, wrap, env.hud.bottom, photoCredit(scene)].filter(Boolean));
  attachPointer(env);
  updateHud(env.hud, session, performance.now());
  document.addEventListener('visibilitychange', onHidden);
  return {
    node: root,
    dispose: () => {
      document.removeEventListener('visibilitychange', onHidden);
      clearInterval(session.tick);
      env.viewport.dispose();
      session.timers.forEach(clearTimeout);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); // leaving full screen can fail harmlessly
    },
  };
}
