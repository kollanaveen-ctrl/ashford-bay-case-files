// Custody puzzle (Level 4): put the seals, photographs and handover records in order, then tap the links of the
// chain that have no second signature. Wrong attempts only give feedback.
import { h, button } from '../../ui/dom.js';
import { puzzleShell, createFlow, tapStyle, SELECTED_BORDER } from './shared.js';
import { createOrderBoard } from './orderBoard.js';
import { isCustodyOrdered, custodyOrder, wrongSlots, custodyLinks, linkMinutes, isGapSelectionCorrect, gapSelectionScore, shuffleUnsolved } from './logic.js';

const KIND_TEXT = { seal: 'Seal', photo: 'Photograph', record: 'Handover record' };

const itemCard = (item) => ({
  id: item.id,
  title: item.label,
  meta: `${KIND_TEXT[item.kind] ?? 'Record'} - ${item.time ? item.time : 'no time written'}`,
  detail: item.note,
});

export function renderCustodyPuzzle(ctx, route, task) {
  const p = task.puzzle;
  const shell = puzzleShell(ctx, task, p.intro);
  const flow = createFlow(ctx, task, shell);
  const byId = new Map(p.items.map((item) => [item.id, item]));

  function stepOne() {
    const expected = custodyOrder(p.items);
    const feedback = h('p', { class: 'muted', role: 'status', 'aria-live': 'polite', style: { margin: 0 } });
    const poolOrder = shuffleUnsolved(p.items.map((i) => i.id), ctx.rng, (ids) => isCustodyOrdered(ids, p.items));
    const board = createOrderBoard({
      items: p.items.map(itemCard), poolOrder, slotPrefix: 'Link', sfx: ctx.sfx,
      onFull: (order) => {
        if (isCustodyOrdered(order, p.items)) { board.lock(); ctx.sfx.play('clue'); stepTwo(order); return; }
        const wrong = wrongSlots(order, expected);
        board.markWrong(wrong);
        ctx.sfx.play('miss');
        feedback.textContent = `${wrong.length} record${wrong.length === 1 ? ' is' : 's are'} out of place. Use the times and the notes on records with no time.`;
      },
    });
    shell.body.replaceChildren(h('p', { class: 'small muted', style: { margin: 0 } }, 'Earliest first. Tap a card, then tap a slot. Tap a filled slot to take it back.'), board.node, feedback);
  }

  function stepTwo(order) {
    shell.status.textContent = p.gapsIntro;
    const selected = new Set();
    const feedback = h('p', { class: 'muted', role: 'status', 'aria-live': 'polite', style: { margin: 0 } });
    const list = h('ol', { 'aria-label': 'Chain of custody', style: { display: 'grid', gap: '6px', margin: 0, padding: 0, listStyle: 'none' } });
    const links = custodyLinks(order);

    function render() {
      const rows = order.flatMap((id, i) => {
        const item = byId.get(id);
        const card = h('li', { style: { padding: '8px 12px', borderLeft: '4px solid #2fb7a6', background: 'rgba(255,255,255,0.05)', borderRadius: '6px' } },
          h('strong', {}, `${i + 1}. ${item.label}`), h('span', { class: 'small muted', style: { display: 'block' } }, `${item.time ?? 'no time written'} - ${item.holder}`));
        const link = links[i];
        if (!link) return [card];
        const mins = linkMinutes(item, byId.get(link.to));
        const text = `Link ${i + 1} to ${i + 2}${mins === null ? '' : `: ${mins} min`}`;
        const on = selected.has(link.key);
        const toggle = h('li', {}, h('button', {
          type: 'button', 'aria-pressed': on ? 'true' : 'false', 'aria-label': `${text}. ${on ? 'Marked as no second signature' : 'Tap to mark as no second signature'}`,
          dataset: { key: link.key }, onclick: () => { on ? selected.delete(link.key) : selected.add(link.key); feedback.textContent = ''; render(); },
          style: tapStyle({ width: '100%', textAlign: 'center', ...(on ? { border: SELECTED_BORDER, background: 'rgba(241,196,15,0.18)' } : {}) }),
        }, on ? `${text} - no second signature` : `${text} - tap if no second signature`));
        return [card, toggle];
      });
      const focusKey = document.activeElement?.dataset?.key;
      list.replaceChildren(...rows);
      if (focusKey) list.querySelector?.(`[data-key="${focusKey}"]`)?.focus?.();
    }

    const confirm = button('Check these links', () => {
      const keys = [...selected];
      if (isGapSelectionCorrect(keys, p.gaps)) { flow.solve(); return; }
      const score = gapSelectionScore(keys, p.gaps);
      ctx.sfx.play('miss');
      feedback.textContent = keys.length === 0 ? 'Mark at least one link first.'
        : `${score.right} of your picks ${score.right === 1 ? 'is' : 'are'} right. ${score.wrong > 0 ? 'Some links you marked had someone else with the case. ' : ''}${score.missing > 0 ? 'Some links with nobody else present are still unmarked.' : ''}`.trim();
    }, 'primary');
    render();
    shell.body.replaceChildren(list, confirm, feedback);
  }

  stepOne();
  return { node: shell.node, dispose: flow.dispose };
}
