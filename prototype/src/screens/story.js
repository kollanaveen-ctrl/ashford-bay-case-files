// Story steps built on the dialogue box: interrogations, lab analyses, and the verdict.
import { h, button, portrait, withIcon } from '../ui/dom.js';
import { renderDialogue } from '../ui/dialogue.js';
import { evidencePicture } from '../ui/cards.js';
import { icon } from '../ui/icons.js';
import { findTask } from '../logic/caseLogic.js';

const LAB_MS = 3000;

function completeAndReturn(ctx, task) {
  ctx.dispatch({ type: 'COMPLETE_TASK', taskId: task.id });
  ctx.toCase();
}

const head = (ctx, iconName, title) => h('div', { class: 'screen-head' },
  h('h2', {}, icon(iconName), h('span', {}, title)), button(withIcon('back', 'Case file'), () => ctx.toCase(), 'ghost small'));

/** Interrogation: a scripted conversation with a suspect. */
export function renderTalkScreen(ctx, route) {
  const task = findTask(ctx.caseData, route.taskId);
  const dialogue = renderDialogue(ctx, task.dialogue, () => completeAndReturn(ctx, task));
  return { node: h('section', { class: 'story-screen interrogation' }, head(ctx, 'talk', task.label), dialogue.node), dispose: dialogue.dispose };
}

/** Lab: the expert asks you to wait while the bar fills, then explains the result. */
export function renderLabScreen(ctx, route) {
  const task = findTask(ctx.caseData, route.taskId);
  const expert = ctx.team[task.expert] ?? ctx.team.anand;
  const evidence = ctx.caseData.evidence[task.evidenceId];
  const fill = h('div', { class: 'fill lab-fill', style: { transitionDuration: `${LAB_MS}ms` } });
  const bubble = h('div', { class: 'speech' }, `Give me a moment, Officer ${ctx.getState().profile.name ?? ''}. Science doesn't rush.`);
  const status = h('p', { class: 'muted lab-status' }, `Analysing: ${evidence.name}`);
  const below = h('div', {});
  const scan = h('div', { class: 'lab-evidence scanning' }, evidencePicture(evidence, 'lab-photo'), h('span', { class: 'scan-line' }));
  const view = { dialogue: null, timers: [] };
  view.timers.push(setTimeout(() => { fill.style.width = '100%'; }, 50));
  view.timers.push(setTimeout(() => {
    status.replaceChildren(...withIcon('check', 'Results are in!'));
    status.classList.add('done');
    scan.classList.remove('scanning');
    bubble.textContent = 'Done. Here is what I found.';
    ctx.sfx.play('clue');
    view.dialogue = renderDialogue(ctx, task.dialogue, () => completeAndReturn(ctx, task));
    below.replaceChildren(view.dialogue.node);
  }, LAB_MS + 100));
  const node = h('section', { class: 'story-screen lab' }, head(ctx, 'lab', task.label),
    h('div', { class: 'lab-bench paper' },
      h('div', { class: 'lab-expert' }, bubble, portrait(expert, 'lg'), h('strong', {}, expert.name)),
      scan,
      h('div', { class: 'lab-progress' }, status, h('div', { class: 'bar' }, fill))),
    below);
  return { node, dispose: () => { view.timers.forEach(clearTimeout); view.dialogue?.dispose(); } };
}

function renderSummary(ctx) {
  const state = ctx.getState();
  const killer = ctx.caseData.suspects[ctx.caseData.killerId];
  const totalScore = Object.values(state.sceneTotals).reduce((a, b) => a + b, 0);
  const row = (label, value) => h('div', { class: 'result-row' }, h('span', {}, label), h('strong', {}, value));
  return h('div', { class: 'result-card paper verdict-card' },
    h('div', { class: 'stamp guilty' }, 'GUILTY'),
    portrait(killer, 'xl', 'alt'),
    h('h2', {}, `${killer.name}: 20 years`),
    row('Total crime-scene score', totalScore.toLocaleString()),
    row('Wrong arrests', String(state.progress.wrongArrests)),
    row('Coins', state.resources.coins.toLocaleString()),
    button([h('span', {}, 'Continue'), icon('next')], () => ctx.toCase(), 'primary big'));
}

/** Confession and sentence, then the case summary. */
export function renderVerdictScreen(ctx) {
  if (!ctx.getState().progress.solved) {
    return { node: h('section', { class: 'story-screen' }, h('p', {}, 'This case is not solved yet.'), button(withIcon('back', 'Case file'), () => ctx.toCase(), 'ghost')) };
  }
  const holder = h('div', {});
  const dialogue = renderDialogue(ctx, ctx.caseData.confession, () => holder.replaceChildren(renderSummary(ctx)));
  holder.append(dialogue.node);
  return {
    node: h('section', { class: 'story-screen verdict' }, h('h2', { class: 'center verdict-title' }, icon('verdict'), h('span', {}, 'The Verdict')), holder),
    dispose: dialogue.dispose,
  };
}
