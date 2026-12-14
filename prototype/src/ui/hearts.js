// Lives as three hearts (shared by the top bar and the crime-scene HUD). Lost hearts stay visible but hollow,
// and the heart that was just lost plays a short shake + flash (a still state with reduced motion).
import { h } from './dom.js';

export const MAX_LIVES = 3;
const HEART_PATH = 'M12 21s-7.5-4.6-9.6-9.2C.9 8.3 3 4.5 6.6 4.5c2.1 0 3.6 1.2 4.4 2.6.8-1.4 2.3-2.6 4.4-2.6 3.6 0 5.7 3.8 4.2 7.3C19.5 16.4 12 21 12 21z';
const SVG_NS = 'http://www.w3.org/2000/svg';

/** Lives from the save, defaulting to a full set for saves made before lives existed. */
export function livesOf(state) {
  const lives = state?.progress?.lives;
  return Number.isInteger(lives) ? Math.max(0, Math.min(MAX_LIVES, lives)) : MAX_LIVES;
}

function heartIcon() {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', HEART_PATH);
  svg.append(path);
  return svg;
}

/**
 * @param {number} lives remaining (0..3)
 * @param {{ justLost?: boolean, compact?: boolean }} [options] justLost animates the heart at index `lives`
 */
export function heartsEl(lives, { justLost = false, compact = false } = {}) {
  const hearts = Array.from({ length: MAX_LIVES }, (_, i) => h('span', {
    class: `heart ${i >= lives ? 'lost' : ''} ${justLost && i === lives ? 'just-lost' : ''}`,
  }, heartIcon()));
  return h('span', {
    class: `hearts ${compact ? 'compact' : ''} ${justLost ? 'shake' : ''}`,
    role: 'img', 'aria-label': `Lives: ${lives} of ${MAX_LIVES}`, title: 'Lives: a wrong accusation or deduction costs one',
  }, hearts);
}
