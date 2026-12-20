// Case complete: who did it and why, the evidence, score, accuracy, time, stars, rewards and what next.
import { h, button, portrait, withIcon } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { evidencePicture } from '../ui/cards.js';
import { openModal } from '../ui/modal.js';
import {
  caseScore, caseStars, deductionAccuracy, formatDuration, isCaseUnlocked, nextCaseId, MAX_CASE_STARS,
} from '../logic/campaign.js';
import { supportingEvidence } from '../logic/caseLogic.js';

const CONFESSION_LINES = 2;
const row = (label, value, cls = '') => h('div', { class: `result-row ${cls}` }, h('span', {}, label), h('strong', {}, value));

function explanation(ctx) {
  const { caseData } = ctx;
  if (caseData.solutionSummary) return [h('p', {}, caseData.solutionSummary)];
  return (caseData.confession ?? []).slice(-CONFESSION_LINES - 1, -1)
    .map((l) => h('p', {}, ctx.fill(l.text).replace(/\*/g, '')));
}

function starRow(stars) {
  return h('div', { class: 'big-stars', role: 'img', 'aria-label': `${stars} of ${MAX_CASE_STARS} stars` },
    Array.from({ length: MAX_CASE_STARS }, (_, i) => h('span', { class: `big-star ${i < stars ? 'on' : ''}` }, icon('star'))));
}

function keyEvidence(ctx) {
  const { caseData } = ctx;
  const found = ctx.getState().progress.evidence;
  const items = supportingEvidence(caseData).filter((id) => found.includes(id)).map((id) => caseData.evidence[id]).filter(Boolean);
  return h('div', { class: 'evidence-row' }, items.map((e) => h('div', { class: 'evidence paper' }, evidencePicture(e, 'ev-photo'), h('span', {}, e.name))));
}

function confirmReplay(ctx) {
  openModal({
    title: 'Replay this case?',
    body: [h('p', {}, 'You will play the case again from the start. Your record and personal best are kept. First-clear rewards are not paid again.')],
    actions: [
      { label: 'Cancel', variant: 'ghost' },
      { label: 'Replay', variant: 'danger', onClick: () => { ctx.dispatch({ type: 'RESTART_CASE' }); ctx.toCase(); } },
    ],
  });
}

function nextButtons(ctx) {
  const state = ctx.getState();
  const next = nextCaseId(ctx.caseOrder, ctx.caseData.id);
  const nextOpen = next && ctx.cases[next] && isCaseUnlocked(ctx.caseOrder, state.records, next, { unlockAll: ctx.presenter });
  return h('div', { class: 'modal-actions complete-actions' },
    button([h('span', {}, 'Continue'), icon('next')], () => ctx.toCase(), 'primary big'),
    nextOpen ? button(withIcon('next', `Next case: ${ctx.cases[next].title}`), () => ctx.selectCase(next), 'primary') : null,
    button(withIcon('restart', 'Replay'), () => confirmReplay(ctx), 'ghost'),
    button(withIcon('case', 'Case selection'), () => ctx.navigate({ name: 'cases' }), 'ghost'));
}

function resultRows(state, record) {
  const { progress } = state;
  const last = record.last ?? {};
  const accuracy = deductionAccuracy(progress);
  return [
    row('Case score', caseScore(state).toLocaleString(), 'total'),
    row('Deduction accuracy', accuracy.pct === null ? '—' : `${accuracy.pct}% (${accuracy.correct}/${accuracy.correct + accuracy.wrong})`),
    row('Wrong accusations', String(progress.wrongArrests)),
    row('Time', formatDuration(last.timeMs ?? null)),
    row('Coins gained', `+${(last.coins ?? 0).toLocaleString()}`),
    row('XP gained', `+${last.xp ?? 0}`),
    row('Personal best', `${record.bestScore.toLocaleString()}${last.newBest ? ' (new!)' : ''}`),
    row('Best time', formatDuration(record.bestTimeMs)),
  ];
}

export function renderCaseComplete(ctx) {
  const state = ctx.getState();
  const { caseData } = ctx;
  if (!state.progress.solved) {
    return { node: h('section', { class: 'story-screen' }, h('p', {}, 'This case is not solved yet.'), button(withIcon('back', 'Case file'), () => ctx.toCase(), 'primary')) };
  }
  ctx.dispatch({ type: 'MARK_SEEN', key: 'complete' });
  const record = state.records[caseData.id] ?? { bestScore: 0, bestTimeMs: null };
  const culprit = caseData.suspects[caseData.killerId];
  const node = h('section', { class: 'case-complete' },
    h('div', { class: 'result-card paper complete-card' },
      h('div', { class: 'stamp solved' }, 'CASE CLOSED'),
      h('h2', {}, `Case #${caseData.number}: ${caseData.title}`),
      starRow(caseStars(state.progress)),
      h('div', { class: 'culprit' }, portrait(culprit, 'lg', 'alt'), h('div', {}, h('strong', {}, culprit.name), ...explanation(ctx))),
      h('h3', {}, withIcon('evidence', 'The evidence that proved it')),
      keyEvidence(ctx),
      ...resultRows(state, record),
      nextButtons(ctx)));
  return { node };
}
