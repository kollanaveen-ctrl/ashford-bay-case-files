// "Choose a partner" before each crime-scene search. Each partner gives a number of hints.
import { h, button, portrait, showToast, withIcon } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { coachTip } from '../ui/coach.js';
import { partnersUnlocked } from '../logic/caseLogic.js';

export function renderPartnerSelect(ctx, route) {
  const scene = ctx.scenes[route.sceneId];
  if (!scene) throw new Error(`Unknown scene: ${route.sceneId}`);
  const partners = partnersUnlocked(ctx.team, ctx.getState().progress);
  const lockedCount = Object.values(ctx.team).filter((m) => m.hints).length - partners.length;
  const view = { chosen: partners.find((p) => p.id === ctx.lastPartner()) ?? partners[partners.length - 1] };

  const cards = partners.map((p) => h('button', {
    type: 'button', class: 'partner-card paper', 'aria-pressed': String(p.id === view.chosen.id),
    onclick: () => {
      view.chosen = p;
      ctx.sfx.play('click');
      cards.forEach((c, i) => c.setAttribute('aria-pressed', String(partners[i].id === p.id)));
    },
  }, portrait(p, 'lg'), h('strong', {}, p.name), h('span', { class: 'muted small' }, p.role), h('span', { class: 'badge ok' }, withIcon('hint', `${p.hints} hints`))));
  const locked = Array.from({ length: lockedCount }, () => h('div', { class: 'partner-card paper locked' },
    h('div', { class: 'portrait lg silhouette' }, icon('unknown')), h('strong', {}, 'Not met yet'), h('span', { class: 'muted small' }, 'Meet them in the story')));

  function play() {
    if (view.started) return; // a double tap must not spend energy twice
    if (ctx.getState().resources.energy < scene.energyCost) {
      showToast('Not enough energy. Tap Refill at the top for a coffee break.');
      return;
    }
    view.started = true;
    ctx.dispatch({ type: 'START_SCENE', sceneId: scene.id });
    ctx.setLastPartner(view.chosen.id);
    ctx.navigate({ name: 'scene', sceneId: scene.id, taskId: route.taskId ?? null, partnerId: view.chosen.id });
  }

  const playBtn = button([...withIcon('play', 'Play'), h('span', { class: 'cost cost-energy' }, icon('energy'), String(scene.energyCost))], play, 'primary big');
  const node = h('section', { class: 'partner-screen' },
    h('div', { class: 'partner-banner', style: { backgroundImage: `url(${scene.image})` } },
      h('div', { class: 'case-header-shade' }), h('div', { class: 'partner-banner-text' }, h('div', { class: 'case-kicker' }, 'Crime scene'), h('h2', {}, scene.name))),
    h('h2', { class: 'center' }, 'Choose a partner'),
    h('p', { class: 'muted center' }, 'Your partner gives you hints during the search. Hints you do not use earn bonus points.'),
    h('div', { class: 'partner-row' }, cards, locked),
    h('div', { class: 'partner-actions' }, button(withIcon('back', 'Back'), () => ctx.toCase(), 'ghost'), playBtn));
  const timer = setTimeout(() => coachTip(ctx, 'partner', 'Pick a *partner* for this search. During the search, tap their picture (bottom right) for a *hint*.', { target: playBtn }), 250);
  return { node, dispose: () => clearTimeout(timer) };
}
