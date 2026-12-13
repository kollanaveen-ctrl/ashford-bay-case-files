// Partner tips: Reyes explains a screen the first time you see it (once per tip, if tips are on).
import { h, button, portrait, richText, withIcon } from './dom.js';

/**
 * @param {object} ctx
 * @param {string} tipId remembered in the save so each tip shows once
 * @param {string} text tip text ({player} and *highlights* allowed)
 * @param {{ target?: Element|null, onClose?: () => void }} [options] target gets a pulsing outline
 * @returns {boolean} true when the tip is shown (onClose runs after "Got it"), false when skipped (onClose runs now)
 */
export function coachTip(ctx, tipId, text, { target = null, onClose } = {}) {
  if (!ctx.settings().coachTips || ctx.getState().meta.tips.includes(tipId)) {
    onClose?.();
    return false;
  }
  const reyes = ctx.caseData.characters.reyes;
  target?.classList.add('coach-target');
  let overlay = null;
  const close = () => {
    overlay?.remove();
    target?.classList.remove('coach-target');
    ctx.dispatch({ type: 'SEE_TIP', tip: tipId });
    onClose?.();
  };
  const gotIt = button(withIcon('check', 'Got it'), close, 'primary');
  overlay = h('div', { class: 'coach', role: 'dialog', 'aria-label': 'Tip from your partner' },
    h('div', { class: 'coach-card paper' },
      portrait(reyes, 'md'),
      h('div', { class: 'coach-body' },
        h('strong', {}, reyes.name),
        h('p', {}, ...richText(ctx.fill(text))),
        gotIt)));
  (document.getElementById('modals') ?? document.body).append(overlay);
  gotIt.focus();
  return true;
}
