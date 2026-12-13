// Pop-up window used for confirmations, rewards and details.
import { h, button } from './dom.js';
import { icon } from './icons.js';

/**
 * @param {{ title?: string, body?: Node[], actions?: { label: string, variant?: string, onClick?: () => void }[],
 *   dismissible?: boolean, className?: string }} options
 * @returns {() => void} close function
 */
export function openModal({ title, body = [], actions = [], dismissible = true, className = '' }) {
  const host = document.getElementById('modals') ?? document.body;
  let overlay = null;
  const onKey = (e) => { if (e.key === 'Escape' && dismissible) close(); };
  function close() {
    overlay?.remove();
    document.removeEventListener('keydown', onKey);
  }
  const buttons = actions.map((a) => button(a.label, () => { close(); a.onClick?.(); }, a.variant ?? 'primary'));
  const card = h('div', { class: `modal-card paper ${className}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': title ?? 'Message' },
    dismissible ? h('button', { type: 'button', class: 'modal-x', 'aria-label': 'Close', onclick: close }, icon('close')) : null,
    title ? h('h2', { class: 'modal-title' }, title) : null,
    ...body,
    buttons.length ? h('div', { class: 'modal-actions' }, buttons) : null);
  overlay = h('div', { class: 'modal-overlay', onclick: (e) => { if (e.target === overlay && dismissible) close(); } }, card);
  host.append(overlay);
  document.addEventListener('keydown', onKey);
  // Risky choices (delete, restart, arrest) start with focus on the safe button, so a stray Enter does nothing harmful.
  const risky = actions.some((a) => a.variant === 'danger');
  (risky ? buttons[0] : buttons[buttons.length - 1] ?? card).focus?.();
  return close;
}
