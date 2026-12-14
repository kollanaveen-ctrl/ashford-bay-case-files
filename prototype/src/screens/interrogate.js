// STUB (AI workstream replaces this). See docs/CONTRACTS.md.
import { h, button } from '../ui/dom.js';

export function renderInterrogateScreen(ctx) {
  return { node: h('div', { class: 'panel' }, h('p', {}, 'Coming soon.'), button('Back', () => ctx.toCase(), 'primary')) };
}
