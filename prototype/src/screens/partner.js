// "Choose a partner" before each crime-scene search. One premium card for the chosen partner, real choices only
// when more partners are unlocked, ONE teaser for the next partner (with its unlock condition), and a sticky
// safe-area action bar (Back / Play) that never covers the content.
import { h, button, portrait, showToast, withIcon } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { coachTip } from '../ui/coach.js';
import { partnersUnlocked, findTask } from '../logic/caseLogic.js';
import { HINT_STEPS } from '../ui/hints.js';
import { lockLandscape } from '../ui/orientation.js';

function unlockCondition(ctx, member) {
  if (!member.unlockTask) return 'Joins later in the story.';
  try {
    return `Unlocks after: ${findTask(ctx.caseData, member.unlockTask).label}.`;
  } catch {
    return 'Meet them in a later case.'; // their unlock step belongs to another case
  }
}

function heroCard(partner) {
  return h('article', { class: 'partner-hero paper', 'aria-live': 'polite' },
    h('div', { class: 'partner-hero-art', style: { '--accent': partner.color ?? '#b07a3c' } },
      partner.image ? h('img', { src: partner.image, alt: '', decoding: 'async', draggable: 'false' }) : icon('user')),
    h('div', { class: 'partner-hero-text' },
      h('div', { class: 'case-kicker' }, 'Your partner for this search'),
      h('h3', { class: 'partner-hero-name' }, partner.name),
      h('div', { class: 'muted small' }, partner.role),
      h('p', { class: 'partner-ability' }, icon('hint'),
        h('span', {}, `Each hint gets clearer: first where to look, then the area, then the exact spot (${HINT_STEPS} steps).`)),
      h('div', { class: 'partner-hints', role: 'img', 'aria-label': `${partner.hints} hints available` },
        Array.from({ length: partner.hints }, () => h('span', { class: 'hint-pip' }, icon('hint'))),
        h('strong', {}, `${partner.hints} hints`)),
      h('p', { class: 'muted small' }, 'Hints you do not use earn bonus points.')));
}

function choiceRow(partners, view, onPick) {
  if (partners.length < 2) return null;
  const most = Math.max(...partners.map((p) => p.hints));
  const cards = partners.map((p) => h('button', {
    type: 'button', class: 'partner-choice', 'aria-pressed': String(p.id === view.chosen.id), 'aria-label': `${p.name}, ${p.hints} hints`,
    onclick: () => onPick(p),
  }, portrait(p, 'md'), h('span', { class: 'partner-choice-name' }, p.name.replace(/^(Det\.|Dr\.)\s+/, '')),
  h('span', { class: `badge ${p.hints === most ? 'ok' : ''}` }, withIcon('hint', `${p.hints}`))));
  return { node: h('div', { class: 'partner-choices', role: 'group', 'aria-label': 'Choose a partner' }, cards), cards };
}

function teaser(ctx, partners) {
  const next = Object.entries(ctx.team).map(([id, m]) => ({ id, ...m }))
    .find((m) => m.hints && !partners.some((p) => p.id === m.id));
  if (!next) return null;
  return h('aside', { class: 'partner-teaser' },
    h('div', { class: 'portrait sm silhouette' }, icon('lock')),
    h('div', {},
      h('strong', {}, `Next partner: ${next.role}`),
      h('div', { class: 'small' }, `${next.hints} hints · ${unlockCondition(ctx, next)}`)));
}

function play(ctx, route, scene, view) {
  if (view.started) return; // a double tap must not spend energy twice
  if (ctx.getState().resources.energy < scene.energyCost) {
    showToast('Not enough energy. Tap Refill at the top for a coffee break.');
    return;
  }
  view.started = true;
  lockLandscape(); // Android: full screen + landscape lock (browsers need a tap for it; a no-op elsewhere)
  ctx.dispatch({ type: 'START_SCENE', sceneId: scene.id });
  ctx.setLastPartner(view.chosen.id);
  ctx.navigate({ name: 'scene', sceneId: scene.id, taskId: route.taskId ?? null, partnerId: view.chosen.id });
}

export function renderPartnerSelect(ctx, route) {
  const scene = ctx.scenes[route.sceneId];
  if (!scene) throw new Error(`Unknown scene: ${route.sceneId}`);
  const partners = partnersUnlocked(ctx.team, ctx.getState().progress);
  if (partners.length === 0) throw new Error('No partner is available for this search');
  const view = { chosen: partners.find((p) => p.id === ctx.lastPartner()) ?? partners[partners.length - 1], started: false };
  const heroSlot = h('div', { class: 'partner-hero-slot' }, heroCard(view.chosen));
  const choices = choiceRow(partners, view, (p) => {
    view.chosen = p;
    ctx.sfx.play('click');
    choices.cards.forEach((c, i) => c.setAttribute('aria-pressed', String(partners[i].id === p.id)));
    heroSlot.replaceChildren(heroCard(p));
  });
  const energy = ctx.getState().resources.energy;
  const playBtn = button([...withIcon('play', 'Play'), h('span', { class: 'cost cost-energy', 'aria-label': `costs ${scene.energyCost} energy` }, icon('energy'), String(scene.energyCost))],
    () => play(ctx, route, scene, view), 'primary big');
  const node = h('section', { class: 'partner-screen has-sticky-actions' },
    h('div', { class: 'partner-banner', style: { backgroundImage: `url(${scene.image})` } },
      h('div', { class: 'case-header-shade' }),
      h('div', { class: 'partner-banner-text' }, h('div', { class: 'case-kicker' }, 'Crime scene'), h('h2', {}, scene.name),
        h('div', { class: 'partner-cost small' }, icon('energy'), h('span', {}, `Search costs ${scene.energyCost} energy · you have ${energy}`)))),
    choices?.node ?? null,
    heroSlot,
    teaser(ctx, partners),
    h('div', { class: 'sticky-actions' }, button(withIcon('back', 'Back'), () => ctx.toCase(), 'ghost'), playBtn));
  const timer = setTimeout(() => coachTip(ctx, 'partner', 'Pick a *partner* for this search. During the search, tap their picture for a *hint*: each tap makes it clearer.', { target: playBtn }), 250);
  return { node, dispose: () => clearTimeout(timer) };
}
