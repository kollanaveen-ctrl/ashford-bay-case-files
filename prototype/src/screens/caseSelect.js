// Case selection: one card per case in the campaign, with lock state, solved badge and personal bests.
import { h, button, withIcon } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { isCaseUnlocked, formatDuration } from '../logic/campaign.js';
import { caseSceneIds } from '../logic/caseLogic.js';

/** The picture that stands for a case: its first chapter card, else its first crime scene. */
export function caseImage(ctx, caseData) {
  const firstScene = ctx.scenes[caseSceneIds(caseData)[0]];
  return caseData.chapters?.[0]?.image || firstScene?.image || '';
}

function lockedReason(ctx, index) {
  const previousId = ctx.caseOrder[index - 1];
  const previous = ctx.cases[previousId];
  return previous ? `Solve Case #${previous.number}: ${previous.title} to unlock.` : `Solve case ${index} to unlock.`;
}

function inDevelopmentCard(number) {
  return h('article', { class: 'case-card paper locked dev', 'aria-disabled': 'true' },
    h('div', { class: 'case-card-thumb' }, h('span', { class: 'lock-badge' }, icon('lock', 'In development'))),
    h('div', { class: 'case-card-info' },
      h('div', { class: 'case-kicker' }, `Case #${number}`),
      h('strong', {}, 'In development'),
      h('p', { class: 'muted small' }, 'This case is still being written. Check back soon.')));
}

function statsLine(record) {
  if (!record?.solved) return null;
  return h('div', { class: 'case-card-stats small' },
    h('span', { class: 'badge ok' }, withIcon('check', 'Solved')),
    h('span', {}, icon('trophy'), ` Best ${record.bestScore.toLocaleString()}`),
    h('span', {}, icon('clock'), ` ${formatDuration(record.bestTimeMs)}`));
}

function caseCard(ctx, caseId, index) {
  const caseData = ctx.cases[caseId];
  if (!caseData) return inDevelopmentCard(index + 1);
  const state = ctx.getState();
  const unlocked = isCaseUnlocked(ctx.caseOrder, state.records, caseId, { unlockAll: ctx.presenter });
  const record = state.records[caseId];
  const active = state.activeCase === caseId;
  const info = h('div', { class: 'case-card-info' },
    h('div', { class: 'case-kicker' }, `Case #${caseData.number} · ${caseData.difficulty ?? 'Beginner'}`),
    h('strong', {}, caseData.title),
    h('div', { class: 'muted small' }, [caseData.setting, caseData.district].filter(Boolean).join(' · ')),
    caseData.tagline ? h('p', { class: 'small' }, caseData.tagline) : null,
    unlocked ? statsLine(record) : h('p', { class: 'small lock-reason' }, withIcon('lock', lockedReason(ctx, index))),
    active && unlocked ? h('span', { class: 'badge' }, 'Current case') : null);
  const thumb = h('div', { class: 'case-card-thumb', style: { backgroundImage: `url(${caseImage(ctx, caseData)})` } },
    unlocked ? null : h('span', { class: 'lock-badge' }, icon('lock', 'Locked')));
  if (!unlocked) return h('article', { class: 'case-card paper locked', 'aria-disabled': 'true' }, thumb, info);
  return h('button', {
    type: 'button', class: `case-card paper ${active ? 'active' : ''}`, dataset: { case: caseId },
    'aria-label': `Open case ${caseData.number}: ${caseData.title}`,
    onclick: () => { ctx.sfx.play('click'); if (active) ctx.toCase(); else ctx.selectCase(caseId); },
  }, thumb, info);
}

export function renderCaseSelect(ctx) {
  const node = h('section', { class: 'case-select' },
    h('div', { class: 'screen-head' },
      h('h2', {}, icon('case'), h('span', {}, 'Case files')),
      button(withIcon('home', 'Home'), () => ctx.navigate({ name: 'home' }), 'ghost small')),
    ctx.presenter
      ? h('p', { class: 'presenter-note' }, withIcon('play', 'Presenter mode: every case is open. Open the game without ?demo to play normally.'))
      : h('p', { class: 'muted' }, 'Solve each case to unlock the next. Your progress in every case is kept when you switch.'),
    h('div', { class: 'card-grid case-grid' }, ctx.caseOrder.map((id, i) => caseCard(ctx, id, i))));
  return { node };
}
