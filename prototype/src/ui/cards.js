// "Clue cards": small polaroid pictures of evidence, people, traits and places shown during dialogue.
import { h } from './dom.js';
import { icon } from './icons.js';

const card = (picture, label, kind, extra = '') => h('figure', { class: `clue-card ${kind} ${extra}` }, picture, h('figcaption', {}, label));
const photo = (src) => h('img', { src, alt: '', loading: 'lazy', decoding: 'async' });
const glyph = (name) => h('span', { class: 'clue-icon' }, icon(name));

/** A picture for a piece of evidence (painted crop from the crime scene). */
export function evidencePicture(e, cls = 'ev-photo') {
  return h('span', { class: `${cls} ${e.restored ? 'restored' : ''}` }, photo(e.image));
}

/** @param {object} ctx @param {[string, string]} ref [kind, id] */
export function clueCard(ctx, [kind, id]) {
  const { caseData, scenes } = ctx;
  if (kind === 'evidence') {
    const e = caseData.evidence[id];
    return card(evidencePicture(e, 'clue-photo'), e.name, kind, e.restored ? 'restored' : '');
  }
  if (kind === 'suspect') {
    const s = caseData.suspects[id];
    return card(photo(s.image), s.name, kind);
  }
  if (kind === 'trait') {
    const t = caseData.traits[id];
    return card(glyph(t.icon), t.label, kind);
  }
  if (kind === 'scene') {
    const sc = scenes[id];
    return card(photo(sc.image), sc.name, kind);
  }
  if (kind === 'victim') {
    const v = caseData.victim;
    return card(photo(v.image), `${v.name} (victim)`, kind);
  }
  throw new Error(`Unknown clue card kind: ${kind}`);
}

/** A trait as a labelled chip: icon + text. */
export function traitChip(trait, cls = 'chip') {
  return h('span', { class: cls }, icon(trait.icon), h('span', {}, trait.label));
}

/** Just the trait icon, with the label as a tooltip and for screen readers. */
export const traitIcon = (trait) => h('span', { class: 'trait-icon', title: trait.label }, icon(trait.icon, trait.label));
