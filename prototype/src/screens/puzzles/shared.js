// Shared pieces for the clock, waveform and custody puzzles: the screen shell, the solved-evidence card and the
// "complete the task, show the card, play the dialogue, back to the case file" flow.
import { h, button, withIcon } from '../../ui/dom.js';
import { icon } from '../../ui/icons.js';
import { renderDialogue } from '../../ui/dialogue.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const SOLVED_PAUSE_MS = 700;

/** Creates an SVG element (children may be nodes or strings). */
export function svgEl(tag, attrs = {}, ...children) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value !== null && value !== undefined && value !== false) el.setAttribute(key, String(value));
  }
  children.flat().forEach((child) => el.append(child instanceof Node ? child : document.createTextNode(String(child))));
  return el;
}

/** Touch-friendly inline button look shared by chips, slots and links. */
export const tapStyle = (extra = {}) => ({
  minHeight: '48px', minWidth: '48px', padding: '10px 12px', textAlign: 'left', cursor: 'pointer',
  background: 'rgba(255,255,255,0.07)', color: 'inherit', border: '2px solid rgba(255,255,255,0.28)',
  borderRadius: '10px', font: 'inherit', ...extra,
});

export const SELECTED_BORDER = '2px solid #f1c40f';
export const WRONG_BORDER = '2px solid #e74c3c';

/** Screen frame: heading, status line, body area, and a spot below for the dialogue. */
export function puzzleShell(ctx, task, intro) {
  const status = h('p', { class: 'muted puzzle-status', role: 'status', 'aria-live': 'polite' }, intro);
  const body = h('div', { class: 'puzzle-body', style: { display: 'grid', gap: '12px' } });
  const below = h('div', { class: 'puzzle-below' });
  const node = h('section', { class: 'puzzle-screen' },
    h('div', { class: 'screen-head' },
      h('h2', {}, icon('puzzle'), h('span', {}, task.label)),
      button(withIcon('back', 'Case file'), () => ctx.toCase(), 'ghost small')),
    status, body, below);
  return { node, status, body, below };
}

/** The solved puzzle collapsed into one evidence card (thumbnails of what was filed plus the key results). */
export function solvedCard(ctx, task) {
  const filed = (task.effects?.evidence ?? []).map((id) => ctx.caseData.evidence[id]).filter(Boolean);
  return h('section', { class: 'solved-evidence paper', 'aria-label': 'Evidence filed' },
    h('span', { class: 'case-kicker' }, 'Evidence filed'),
    filed.map((e) => h('div', { style: { display: 'flex', gap: '10px', alignItems: 'center' } },
      h('img', { src: e.image, alt: '', style: { width: '72px', height: '48px', objectFit: 'cover', borderRadius: '6px' } }),
      h('span', {}, h('strong', {}, e.name), h('br'), h('span', { class: 'small muted' }, e.about)))),
    h('ul', { class: 'small', style: { margin: '6px 0 0', paddingLeft: '18px' } },
      (task.puzzle.summary ?? []).map((item) => h('li', {}, item))));
}

const withoutShown = (lines, ids) => lines.map((l) => ({ ...l, cards: (l.cards ?? []).filter(([kind, id]) => !(kind === 'evidence' && ids.includes(id))) }));

/** Call flow.solve() once when the puzzle is solved. */
export function createFlow(ctx, task, shell) {
  const view = { done: false, timer: null, dialogue: null };
  function solve() {
    if (view.done) return;
    view.done = true;
    const wasDone = ctx.getState().progress.doneTasks.includes(task.id);
    ctx.dispatch({ type: 'COMPLETE_TASK', taskId: task.id });
    const filed = wasDone || ctx.getState().progress.doneTasks.includes(task.id);
    ctx.sfx.play('clue');
    shell.body.replaceChildren(solvedCard(ctx, task));
    if (!filed) {
      shell.status.replaceChildren(...withIcon('lock', 'Solved! You need more stars to file this evidence.'));
      shell.below.replaceChildren(button(withIcon('back', 'Back to the case file'), () => ctx.toCase(), 'primary'));
      return;
    }
    shell.status.replaceChildren(...withIcon('check', 'Solved! The evidence is in your case file.'));
    view.timer = setTimeout(() => {
      view.dialogue = renderDialogue(ctx, withoutShown(task.dialogue, task.effects?.evidence ?? []), () => ctx.toCase());
      shell.below.replaceChildren(view.dialogue.node);
    }, SOLVED_PAUSE_MS);
  }
  const dispose = () => { clearTimeout(view.timer); view.dialogue?.dispose(); };
  return { solve, dispose, isDone: () => view.done };
}
