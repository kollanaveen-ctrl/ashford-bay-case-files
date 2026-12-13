// Top bar: your detective (level, rank, XP bar), energy, stars, coins, and the settings button.
import { h, button, withIcon } from './dom.js';
import { icon } from './icons.js';
import { MAX_ENERGY } from '../logic/reducer.js';
import { xpProgress, rankForLevel } from '../logic/progression.js';

function playerChip(ctx) {
  const state = ctx.getState();
  const me = ctx.speaker('player');
  const xp = xpProgress(state.resources.xp);
  return h('button', {
    type: 'button', class: 'player-chip', title: 'Your detective (tap to edit)',
    onclick: () => ctx.navigate({ name: 'profile', mode: 'edit' }),
  },
  h('span', { class: 'chip-avatar', style: { '--accent': me.color } }, h('img', { src: me.image, alt: '', decoding: 'async' }), h('span', { class: 'chip-level' }, String(xp.level))),
  h('span', { class: 'chip-text' },
    h('strong', {}, state.profile.name ?? 'New detective'),
    h('small', {}, rankForLevel(xp.level)),
    h('span', { class: 'xp-bar', title: `${xp.current}/${xp.needed} XP to the next level` },
      h('span', { class: 'xp-fill', style: { width: `${xp.pct}%` } }))));
}

export function renderTopBar(ctx) {
  const { resources } = ctx.getState();
  const cheapestScene = Math.min(...Object.values(ctx.scenes).map((s) => s.energyCost));
  const refill = resources.energy < cheapestScene
    ? button(withIcon('coffee', 'Refill'), () => ctx.dispatch({ type: 'REFILL_ENERGY' }), 'small refill', { title: 'Coffee break: refill your energy' })
    : null;
  return h('div', { class: 'topbar-inner' },
    h('button', { type: 'button', class: 'brand', title: 'Home', 'aria-label': 'Home', onclick: () => ctx.navigate({ name: 'home' }) },
      h('span', { class: 'brand-mark' }, icon('anchor')), h('span', { class: 'brand-name' }, 'Ashford Bay')),
    playerChip(ctx),
    h('div', { class: 'resources' },
      h('span', { class: 'res res-energy', title: `Energy: a crime scene costs ${cheapestScene}` }, icon('energy', 'Energy'), h('b', {}, `${resources.energy}`), h('small', {}, `/${MAX_ENERGY}`)),
      h('span', { class: 'res res-star', title: 'Stars: earn them in crime scenes, spend them on investigation steps' }, icon('star', 'Stars'), h('b', {}, `${resources.stars}`)),
      h('span', { class: 'res res-coin', title: 'Coins' }, icon('coin', 'Coins'), h('b', {}, resources.coins.toLocaleString())),
      refill,
      h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Settings', title: 'Settings', onclick: () => ctx.navigate({ name: 'settings' }) }, icon('settings'))));
}
