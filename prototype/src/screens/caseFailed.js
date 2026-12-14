// Case failed (out of lives): what went wrong, what you found, and three ways forward.
import { h, button, withIcon } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { evidencePicture } from '../ui/cards.js';
import { openModal } from '../ui/modal.js';
import { caseScore, mistakeSummary, skillName } from '../logic/campaign.js';
import { ARREST_SKILL_TAG } from '../logic/taskActions.js';

const row = (label, value) => h('div', { class: 'result-row' }, h('span', {}, label), h('strong', {}, value));

function feedbackList(progress) {
  const items = mistakeSummary(progress.mistakes);
  const arrests = progress.wrongArrests
    ? [{ tag: ARREST_SKILL_TAG, name: skillName(ARREST_SKILL_TAG), count: progress.wrongArrests }] : [];
  const all = [...arrests, ...items];
  if (!all.length) return h('p', { class: 'muted' }, 'No reasoning mistakes recorded. Take your time with the next decision.');
  return h('ul', { class: 'feedback-list' }, all.map((m) => h('li', {},
    h('strong', {}, m.name), h('span', { class: 'muted small' }, ` (${m.count} mistake${m.count === 1 ? '' : 's'})`))));
}

function evidenceList(ctx, progress) {
  const items = progress.evidence.map((id) => ctx.caseData.evidence[id]).filter(Boolean);
  if (!items.length) return h('p', { class: 'muted' }, 'No evidence collected yet.');
  return h('div', { class: 'evidence-row' }, items.map((e) => h('div', { class: 'evidence paper' }, evidencePicture(e, 'ev-photo'), h('span', {}, e.name))));
}

function confirmRestart(ctx) {
  openModal({
    title: 'Restart this case?',
    body: [h('p', {}, 'The case starts again from the beginning with three lives. Evidence and steps in this case are cleared. Rewards you already earned are kept, but are not paid again.')],
    actions: [
      { label: 'Cancel', variant: 'ghost' },
      { label: 'Restart case', variant: 'danger', onClick: () => { ctx.dispatch({ type: 'RESTART_CASE' }); ctx.toCase(); } },
    ],
  });
}

export function renderCaseFailed(ctx) {
  const state = ctx.getState();
  const { caseData } = ctx;
  const { progress } = state;
  if (!progress.failed) {
    return { node: h('section', { class: 'story-screen' }, h('p', {}, 'This case is still open.'), button(withIcon('back', 'Case file'), () => ctx.toCase(), 'primary')) };
  }
  const node = h('section', { class: 'case-failed' },
    h('div', { class: 'result-card paper failed-card' },
      h('div', { class: 'stamp failed' }, 'CASE COLD'),
      h('h2', {}, `Case #${caseData.number}: ${caseData.title}`),
      h('p', { class: 'muted' }, 'You ran out of lives. A good detective learns from every wrong turn.'),
      row('Score so far', caseScore(state).toLocaleString()),
      row('Evidence found', `${progress.evidence.length} of ${Object.keys(caseData.evidence).length}`),
      h('h3', {}, withIcon('notes', 'What to work on')),
      feedbackList(progress),
      h('h3', {}, withIcon('evidence', 'Evidence you discovered')),
      evidenceList(ctx, progress),
      h('div', { class: 'modal-actions failed-actions' },
        button(withIcon('restart', 'Retry from checkpoint'), () => { ctx.dispatch({ type: 'RETRY_CHECKPOINT' }); ctx.toCase(); }, 'primary big'),
        button(withIcon('back', 'Restart case'), () => confirmRestart(ctx), 'ghost'),
        button(withIcon('case', 'Case selection'), () => ctx.navigate({ name: 'cases' }), 'ghost')),
      h('p', { class: 'muted small' }, icon('hint'), ' Retry keeps your evidence and finished steps, with three fresh lives.')));
  return { node };
}
