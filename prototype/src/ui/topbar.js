// Top bar: brand, your detective (level, rank, XP bar), lives (on case screens), energy, stars, coins, settings.
import { h, button, withIcon } from './dom.js';
import { icon } from './icons.js';
import { heartsEl, livesOf } from './hearts.js';
import { MAX_ENERGY } from '../logic/reducer.js';
import { xpProgress, rankForLevel } from '../logic/progression.js';

// Screens that belong to an open case: they show the hearts (CONTRACTS.md section 5).
export const CASE_ROUTES = new Set(['tablet', 'board', 'scene', 'partner', 'puzzle', 'deduction', 'interrogate', 'talk', 'lab', 'arrest']);
const memory = { lives: null, observed: false };

/** Publishes the bar's real height as --topbar-h so full-screen layouts can subtract it exactly. */
function observeHeight() {
  const bar = document.getElementById('topbar');
  if (memory.observed || !bar || typeof ResizeObserver === 'undefined') return;
  memory.observed = true;
  new ResizeObserver(() => {
    const visible = getComputedStyle(bar).display !== 'none';
    document.documentElement.style.setProperty('--topbar-h', `${visible ? bar.offsetHeight : 0}px`);
  }).observe(bar);
}

function playerChip(ctx) {
  const state = ctx.getState();
  const me = ctx.speaker('player');
  const xp = xpProgress(state.resources.xp);
  return h('button', {
    type: 'button', class: 'player-chip', title: 'Your detective (tap to edit)', 'aria-label': `Your detective, level ${xp.level}. Edit`,
    onclick: () => ctx.navigate({ name: 'profile', mode: 'edit' }),
  },
  h('span', { class: 'chip-avatar', style: { '--accent': me.color } }, h('img', { src: me.image, alt: '', decoding: 'async' }), h('span', { class: 'chip-level' }, String(xp.level))),
  h('span', { class: 'chip-text' },
    h('strong', {}, state.profile.name ?? 'New detective'),
    h('small', {}, rankForLevel(xp.level)),
    h('span', { class: 'xp-bar', title: `${xp.current}/${xp.needed} XP to the next level` },
      h('span', { class: 'xp-fill', style: { width: `${xp.pct}%` } }))));
}

/** Hearts for case screens; the heart that was just lost shakes once. */
function livesBadge(state, route) {
  const lives = livesOf(state);
  const justLost = memory.lives !== null && lives < memory.lives;
  memory.lives = lives;
  return CASE_ROUTES.has(route) ? heartsEl(lives, { justLost }) : null;
}

export function renderTopBar(ctx) {
  observeHeight();
  const state = ctx.getState();
  const { resources } = state;
  const route = document.body.dataset.route ?? '';
  const cheapestScene = Math.min(...Object.values(ctx.scenes).map((s) => s.energyCost));
  const refill = resources.energy < cheapestScene
    ? button(withIcon('coffee', 'Refill'), () => ctx.dispatch({ type: 'REFILL_ENERGY' }), 'small refill', { title: 'Coffee break: refill your energy' })
    : null;
  return h('div', { class: 'topbar-inner' },
    h('button', { type: 'button', class: 'brand', title: 'Home', 'aria-label': 'Sherlock Holmes: home', onclick: () => ctx.navigate({ name: 'home' }) },
      h('img', { class: 'brand-mark brand-logo', src: 'assets/icon-192.png', alt: '', width: 32, height: 32 }), h('span', { class: 'brand-name' }, 'Sherlock Holmes')),
    playerChip(ctx),
    livesBadge(state, route),
    h('div', { class: 'resources' },
      h('span', { class: 'res res-energy', title: `Energy: a crime scene costs ${cheapestScene}` }, icon('energy', 'Energy'), h('b', {}, `${resources.energy}`), h('small', {}, `/${MAX_ENERGY}`)),
      h('span', { class: 'res res-star', title: 'Stars: earn them in crime scenes, spend them on investigation steps' }, icon('star', 'Stars'), h('b', {}, `${resources.stars}`)),
      h('span', { class: 'res res-coin', title: 'Coins' }, icon('coin', 'Coins'), h('b', {}, resources.coins.toLocaleString())),
      refill,
      h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Settings', title: 'Settings', onclick: () => ctx.navigate({ name: 'settings' }) }, icon('settings'))));
}
