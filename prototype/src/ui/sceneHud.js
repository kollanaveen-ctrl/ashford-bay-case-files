// Crime-scene HUD: time, combo meter, score, zoom and pause buttons, the scene title (outside the picture), lives,
// the list of objects to find and the partner hint button. Pure building + updating; scene.js owns the game logic.
import { h, button, portrait } from './dom.js';
import { icon } from './icons.js';
import { heartsEl, livesOf } from './hearts.js';
import { SCORING, isLocked } from '../logic/scoring.js';

// Combo meter segments: one per multiplier above x1 (x2 ... xMAX_COMBO).
const COMBO_STEPS = Array.from({ length: SCORING.MAX_COMBO - 1 }, (_, i) => i + 2);
const pad2 = (n) => String(n).padStart(2, '0');

function hudPanel(cls, label, iconNode, value) {
  return h('div', { class: `hud-panel ${cls}` },
    h('span', { class: 'hud-label' }, label),
    h('span', { class: 'hud-readout' }, iconNode ? h('span', { class: 'hud-icon', 'aria-hidden': 'true' }, iconNode) : null, value));
}

function buildComboMeter() {
  const segments = COMBO_STEPS.map((n) => h('span', { class: 'seg', dataset: { n: String(n) } }, `×${n}`));
  const drain = h('span', { class: 'meter-drain' });
  const lock = h('span', { class: 'meter-lock' }, 'Slow down!');
  const meter = h('div', { class: 'hud-meter', role: 'img', 'aria-label': 'Combo meter' }, h('span', { class: 'meter-track' }, segments), drain, lock);
  return { meter, segments, drain, lock };
}

function buildActions(handlers) {
  const square = (name, onClick, label) => button(icon(name), onClick, 'hud-btn', { 'aria-label': label, title: label });
  const zoomOut = square('zoomOut', handlers.onZoomOut, 'Zoom out');
  const zoomIn = square('zoomIn', handlers.onZoomIn, 'Zoom in (then drag or pinch to look around)');
  const fit = square('search', handlers.onFit, 'Show the whole scene');
  const pause = square('pause', handlers.onPause, 'Pause');
  return { node: h('div', { class: 'hud-actions', role: 'toolbar', 'aria-label': 'Scene controls' }, zoomOut, zoomIn, fit, pause), zoomOut, zoomIn, fit };
}

function buildTitle(ctx, scene) {
  return h('div', { class: 'scene-title' },
    h('span', { class: 'scene-title-name' }, scene.name),
    h('span', { class: 'scene-title-tip' }, icon('restart'), h('span', {}, 'Drag to look around, or turn sideways')),
    heartsEl(livesOf(ctx.getState()), { compact: true }));
}

function buildItems(scene, targets) {
  const nameOf = (id) => scene.objects.find((o) => o.id === id).name;
  return new Map(targets.map((id) => [id, h('li', { class: 'item' }, h('span', {}, nameOf(id)))]));
}

/** @returns {{ top, title, bottom, refs, items, actions }} */
export function buildHud(env, targets, handlers) {
  const { scene, partner, ctx } = env;
  const combo = buildComboMeter();
  const refs = {
    score: h('strong', { class: 'hud-value' }, '0'),
    timer: h('strong', { class: 'hud-value' }, '00:00'),
    count: h('strong', { class: 'count-value' }, `0/${targets.length}`),
    hintCount: h('span', { class: 'hint-count' }),
    bubble: h('div', { class: 'hint-bubble', role: 'status', 'aria-live': 'polite', hidden: true }),
    ...combo,
  };
  refs.hint = h('button', { type: 'button', class: 'partner-hint', 'aria-label': `Hint from ${partner.name}`, onclick: handlers.onHint },
    h('span', { class: 'hint-ring' }, portrait(partner, 'md')), h('span', { class: 'hint-label' }, 'Hint'), refs.hintCount);
  const actions = buildActions(handlers);
  const showTimer = ctx.settings().showTimer;
  const top = h('header', { class: 'hud-top' },
    showTimer ? hudPanel('hud-time', 'Time', icon('clock'), refs.timer) : hudPanel('hud-time', 'Search', null, h('strong', { class: 'hud-value small' }, 'No clock')),
    hudPanel('hud-score', 'Score', null, refs.score),
    combo.meter,
    actions.node);
  const items = buildItems(scene, targets);
  const bottom = h('footer', { class: 'hud-bottom' },
    h('div', { class: 'hud-count', 'aria-live': 'polite' }, refs.count, h('span', {}, 'found')),
    h('ul', { class: 'hud-items', 'aria-label': 'Objects to find' }, [...items.values()]),
    refs.bubble,
    refs.hint);
  return { top, title: buildTitle(ctx, scene), bottom, refs, items, actions };
}

/** How much of the combo window is left (1 = just found something, 0 = combo over). */
function comboLeft(run, now) {
  if (run.combo < 1 || run.lastFindAt === null) return 0;
  return Math.max(0, 1 - (now - run.lastFindAt) / SCORING.COMBO_WINDOW_MS);
}

export function updateHud(hud, session, now) {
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

/** Zoom buttons reflect what is possible right now. */
export function updateZoomButtons(hud, zoom, maxZoom) {
  hud.actions.zoomIn.disabled = zoom >= maxZoom - 0.01;
  hud.actions.zoomOut.disabled = zoom <= 1.01;
  hud.actions.fit.disabled = zoom <= 1.01;
}
