// STUB (AI workstream replaces this). See docs/CONTRACTS.md.
import { h, button } from '../ui/dom.js';

export function renderAiDebug(ctx) {
  return { node: h('div', { class: 'panel' }, h('p', {}, 'Coming soon.'), button('Back', () => ctx.toCase(), 'primary')) };
}
