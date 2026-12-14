// Evidence-tab toolbar for reward tools: Timeline (earned in case 2) and Compare (earned in case 3).
// Tools are earned once and then work in every case, including replays of earlier ones.
import { h, button } from '../ui/dom.js';
import { openModal } from '../ui/modal.js';
import { unlockedTools, timelineEntries, compareEvidence } from '../logic/tools.js';

const pad = (n) => String(Math.floor(n)).padStart(2, '0');
const clock = (minutes) => `${pad(minutes / 60)}:${pad(minutes % 60)}`;

function openTimeline(ctx) {
  const entries = timelineEntries(ctx.caseData, ctx.getState().progress);
  openModal({
    title: 'Timeline comparison',
    className: 'tool-modal',
    body: [entries.length
      ? h('ol', { class: 'timeline-list' }, entries.map((e) => h('li', {}, h('strong', {}, clock(e.minutes)), h('span', {}, ` ${e.text}`))))
      : h('p', { class: 'muted' }, 'No time-stamped clues uncovered in this case yet.')],
    actions: [{ label: 'Close' }],
  });
}

function compareSide(side) {
  return h('div', { class: 'compare-side paper' }, h('strong', {}, side.evidence.name), h('p', { class: 'small' }, side.evidence.about),
    side.facts.length ? h('ul', { class: 'small' }, side.facts.map((f) => h('li', {}, f.observation))) : null);
}

function showComparison(ctx, a, b) {
  const result = compareEvidence(ctx.caseData, ctx.getState().progress, a, b);
  if (!result) return;
  const shared = result.sharedTags.length ? `Both touch on: ${result.sharedTags.join(', ')}.` : 'No overlap in what these two show.';
  openModal({
    title: 'Evidence comparison',
    className: 'tool-modal',
    body: [h('div', { class: 'compare-grid' }, compareSide(result.left), compareSide(result.right)), h('p', { class: 'muted' }, shared)],
    actions: [{ label: 'Close' }],
  });
}

function openCompare(ctx) {
  const ids = ctx.getState().progress.evidence;
  const picked = [];
  let close = () => {};
  const chips = ids.map((id) => h('button', {
    type: 'button', class: 'chip', 'aria-pressed': 'false',
    onclick: (e) => {
      if (picked.includes(id)) return;
      picked.push(id);
      e.currentTarget.setAttribute('aria-pressed', 'true');
      e.currentTarget.classList.add('selected');
      if (picked.length === 2) { close(); showComparison(ctx, picked[0], picked[1]); }
    },
  }, ctx.caseData.evidence[id].name));
  close = openModal({
    title: 'Compare two clues',
    className: 'tool-modal',
    body: [h('p', { class: 'muted' }, 'Pick two pieces of evidence.'), h('div', { class: 'chip-row' }, chips)],
    actions: [{ label: 'Cancel', variant: 'ghost' }],
  });
}

/** Toolbar shown above the evidence grid, or null when no tool is earned yet. */
export function evidenceToolbar(ctx) {
  const tools = unlockedTools(ctx.cases ?? {}, ctx.getState().records);
  const items = [
    tools.includes('timeline') ? button('Timeline', () => openTimeline(ctx), 'ghost small') : null,
    tools.includes('compare') && ctx.getState().progress.evidence.length > 1 ? button('Compare', () => openCompare(ctx), 'ghost small') : null,
  ].filter(Boolean);
  return items.length ? h('div', { class: 'evidence-tools', role: 'toolbar', 'aria-label': 'Detective tools' }, items) : null;
}
