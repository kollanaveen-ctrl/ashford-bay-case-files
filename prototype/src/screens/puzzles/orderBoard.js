// Tap-to-place ordering board used by the clock timeline and the custody chain. No dragging: tap a card in the
// pool to select it, then tap a numbered slot to place it. Tap a filled slot to send its card back to the pool.
import { h } from '../../ui/dom.js';
import { tapStyle, SELECTED_BORDER, WRONG_BORDER } from './shared.js';

/**
 * @param {{ items: {id:string,title:string,meta?:string,detail?:string}[], poolOrder: string[], slotPrefix: string,
 *   onFull: (order: string[]) => void, sfx?: object }} options
 */
export function createOrderBoard({ items, poolOrder, slotPrefix, onFull, sfx }) {
  const byId = new Map(items.map((item) => [item.id, item]));
  const view = { pool: [...poolOrder], slots: items.map(() => null), selected: null, wrong: new Set(), locked: false };
  const poolEl = h('div', { class: 'order-pool', role: 'group', 'aria-label': 'Cards to place', style: { display: 'grid', gap: '8px' } });
  const slotsEl = h('ol', { class: 'order-slots', 'aria-label': 'Your order', style: { display: 'grid', gap: '8px', margin: 0, padding: 0, listStyle: 'none' } });
  const node = h('div', { class: 'order-board', style: { display: 'grid', gap: '14px' } }, slotsEl, poolEl);

  const cardText = (item) => [
    h('strong', {}, item.title),
    item.meta ? h('span', { class: 'small muted', style: { display: 'block' } }, item.meta) : null,
    item.detail ? h('span', { class: 'small muted', style: { display: 'block' } }, item.detail) : null,
  ];

  function render() {
    const focusKey = document.activeElement?.dataset?.key;
    slotsEl.replaceChildren(...view.slots.map((id, i) => {
      const item = id ? byId.get(id) : null;
      const label = `${slotPrefix} ${i + 1}: ${item ? item.title : 'empty'}${view.wrong.has(i) ? ', out of place' : ''}`;
      const btn = h('button', {
        type: 'button', 'aria-label': label, 'aria-invalid': view.wrong.has(i) ? 'true' : null, disabled: view.locked,
        dataset: { key: `slot${i}` }, onclick: () => onSlot(i),
        style: tapStyle({ width: '100%', border: view.wrong.has(i) ? WRONG_BORDER : '2px solid rgba(255,255,255,0.28)' }),
      }, item ? [h('span', { class: 'small muted', style: { display: 'block' } }, `${slotPrefix} ${i + 1}`), cardText(item)] : h('span', { class: 'muted' }, `${slotPrefix} ${i + 1}: tap to place`));
      return h('li', {}, btn);
    }));
    poolEl.replaceChildren(...view.pool.map((id) => h('button', {
      type: 'button', 'aria-pressed': view.selected === id ? 'true' : 'false', disabled: view.locked,
      dataset: { key: `card-${id}` }, onclick: () => onCard(id),
      style: tapStyle(view.selected === id ? { border: SELECTED_BORDER } : {}),
    }, cardText(byId.get(id)))));
    if (focusKey) node.querySelector?.(`[data-key="${focusKey}"]`)?.focus?.();
  }

  function onCard(id) {
    view.selected = view.selected === id ? null : id;
    view.wrong = new Set();
    render();
  }

  function onSlot(i) {
    if (view.locked) return;
    view.wrong = new Set();
    const placed = view.slots[i];
    if (view.selected) {
      const next = [...view.slots];
      next[i] = view.selected;
      view.pool = view.pool.filter((id) => id !== view.selected);
      if (placed) view.pool = [...view.pool, placed];
      view.slots = next;
      view.selected = null;
      sfx?.play('click');
    } else if (placed) {
      view.pool = [...view.pool, placed];
      view.slots = view.slots.map((id, k) => (k === i ? null : id));
    }
    render();
    if (view.slots.every(Boolean)) onFull([...view.slots]);
  }

  render();
  return {
    node,
    getOrder: () => [...view.slots],
    markWrong(indexes) { view.wrong = new Set(indexes); render(); },
    lock() { view.locked = true; render(); },
  };
}
