// Waveform puzzle (Level 3): rebuild a recording by matching waveform fragments to the ghost shapes on the console
// overview. Fully visual (bars + shape words); sound is never required.
import { h } from '../../ui/dom.js';
import { svgEl, puzzleShell, createFlow, tapStyle, SELECTED_BORDER, WRONG_BORDER } from './shared.js';
import { WAVE_PATTERNS, buildFragments } from './waveformData.js';
import { isWaveformSolved, wrongWaveformSlots, shuffleUnsolved } from './logic.js';

const BAR_W = 7;
const BAR_GAP = 3;

/** 12-bar waveform picture. ghost = faint outline for an empty slot. */
function waveSvg(pattern, ghost = false) {
  const { bars } = WAVE_PATTERNS[pattern];
  const total = bars.length * (BAR_W + BAR_GAP);
  return svgEl('svg', { viewBox: `0 0 ${total} 60`, 'aria-hidden': 'true', style: 'width:100%;height:56px;display:block' },
    ...bars.map((value, i) => {
      const height = Math.max(4, value * 54);
      return svgEl('rect', {
        x: i * (BAR_W + BAR_GAP), y: 30 - height / 2, width: BAR_W, height, rx: 2,
        fill: ghost ? 'none' : '#2fb7a6', stroke: ghost ? 'rgba(255,255,255,0.7)' : 'none', 'stroke-dasharray': ghost ? '3 2' : null,
      });
    }));
}

export function renderWaveformPuzzle(ctx, route, task) {
  const p = task.puzzle;
  const shell = puzzleShell(ctx, task, p.intro);
  const flow = createFlow(ctx, task, shell);
  const fragments = buildFragments(p);
  const byFid = new Map(fragments.map((f) => [f.fid, f]));
  const view = {
    pool: shuffleUnsolved(fragments.map((f) => f.fid), ctx.rng, () => false),
    placed: p.slots.map(() => null), selected: null, wrong: new Set(), locked: false,
  };
  const slotsEl = h('ol', { 'aria-label': 'Recording slots', style: { display: 'grid', gap: '8px', margin: 0, padding: 0, listStyle: 'none' } });
  const poolEl = h('div', { role: 'group', 'aria-label': 'Waveform fragments', style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '8px' } });
  const feedback = h('p', { class: 'muted', role: 'status', 'aria-live': 'polite', style: { margin: 0 } });

  function render() {
    const focusKey = document.activeElement?.dataset?.key;
    slotsEl.replaceChildren(...p.slots.map((slot, i) => {
      const frag = view.placed[i] ? byFid.get(view.placed[i]) : null;
      const label = `Slot ${i + 1}, ${slot.label}. Ghost shape: ${WAVE_PATTERNS[slot.pattern].words}. ${frag ? `Placed fragment ${frag.letter}.` : 'Empty.'}${view.wrong.has(i) ? ' Does not match.' : ''}`;
      return h('li', {}, h('button', {
        type: 'button', 'aria-label': label, dataset: { key: `slot${i}` }, disabled: view.locked, onclick: () => onSlot(i),
        style: tapStyle({ width: '100%', border: view.wrong.has(i) ? WRONG_BORDER : '2px solid rgba(255,255,255,0.28)' }),
      }, h('span', { class: 'small muted', style: { display: 'block' } }, `${i + 1}. ${slot.label}`), frag ? waveSvg(frag.pattern) : waveSvg(slot.pattern, true)));
    }));
    poolEl.replaceChildren(...view.pool.map((fid) => {
      const frag = byFid.get(fid);
      return h('button', {
        type: 'button', 'aria-pressed': view.selected === fid ? 'true' : 'false', dataset: { key: `frag-${fid}` }, disabled: view.locked,
        'aria-label': `Fragment ${frag.letter}: ${WAVE_PATTERNS[frag.pattern].words}`, onclick: () => onFragment(fid),
        style: tapStyle(view.selected === fid ? { border: SELECTED_BORDER } : {}),
      }, h('strong', {}, `Fragment ${frag.letter}`), waveSvg(frag.pattern), h('span', { class: 'small muted' }, WAVE_PATTERNS[frag.pattern].words));
    }));
    if (focusKey) shell.node.querySelector?.(`[data-key="${focusKey}"]`)?.focus?.();
  }

  function onFragment(fid) {
    view.selected = view.selected === fid ? null : fid;
    view.wrong = new Set();
    feedback.textContent = '';
    render();
  }

  function onSlot(i) {
    view.wrong = new Set();
    feedback.textContent = '';
    const current = view.placed[i];
    if (view.selected) {
      view.pool = view.pool.filter((fid) => fid !== view.selected);
      if (current) view.pool = [...view.pool, current];
      view.placed = view.placed.map((fid, k) => (k === i ? view.selected : fid));
      view.selected = null;
      ctx.sfx.play('click');
    } else if (current) {
      view.pool = [...view.pool, current];
      view.placed = view.placed.map((fid, k) => (k === i ? null : fid));
    }
    render();
    if (view.placed.every(Boolean)) check();
  }

  function check() {
    const patterns = view.placed.map((fid) => byFid.get(fid).pattern);
    if (isWaveformSolved(patterns, p.slots)) {
      view.locked = true;
      render();
      flow.solve();
      return;
    }
    const wrong = wrongWaveformSlots(patterns, p.slots);
    view.wrong = new Set(wrong);
    ctx.sfx.play('miss');
    feedback.textContent = `${wrong.length} slot${wrong.length === 1 ? ' does' : 's do'} not match the ghost shape. Compare the bar patterns.`;
    render();
  }

  shell.body.replaceChildren(
    h('p', { class: 'small muted', style: { margin: 0 } }, 'Tap a fragment, then tap the slot whose ghost shape matches it. Two fragments are decoys.'),
    slotsEl, poolEl, feedback);
  render();
  return { node: shell.node, dispose: flow.dispose };
}
