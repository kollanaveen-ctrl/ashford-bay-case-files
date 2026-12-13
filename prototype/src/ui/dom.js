// Small DOM helpers. All text goes through textContent / text nodes, never innerHTML,
// so no string from game data can inject markup.
import { icon } from './icons.js';

/**
 * Creates an element.
 * props: class, text, style (object; "--x" keys become CSS variables), dataset, onXxx listeners,
 * anything else becomes an attribute (false/null/undefined are skipped).
 */
export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props ?? {})) {
    if (value === null || value === undefined || value === false) continue;
    if (key === 'class') el.className = value;
    else if (key === 'text') el.textContent = value;
    else if (key === 'style') applyStyle(el, value);
    else if (key === 'dataset') Object.assign(el.dataset, value);
    else if (key.startsWith('on') && typeof value === 'function') el.addEventListener(key.slice(2).toLowerCase(), value);
    else el.setAttribute(key, value === true ? '' : String(value));
  }
  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false) continue;
    el.append(child instanceof Node ? child : String(child));
  }
  return el;
}

function applyStyle(el, style) {
  for (const [key, value] of Object.entries(style)) {
    if (key.startsWith('--')) el.style.setProperty(key, String(value));
    else el.style[key] = value;
  }
}

export const px = (n) => `${n}px`;

/** Turns "see the *boat hook*" into text with the starred part highlighted. */
export function richText(text) {
  return text
    .split(/(\*[^*]+\*)/g)
    .filter(Boolean)
    .map((part) => (part.length > 2 && part.startsWith('*') && part.endsWith('*')
      ? h('span', { class: 'hl' }, part.slice(1, -1))
      : document.createTextNode(part)));
}

/**
 * A framed character portrait (painted art from assets/characters).
 * mood 'alt' shows the character's second expression when they have one (alert, proud, guilty, worried...).
 */
export function portrait(who, size = 'md', mood = 'base') {
  const src = (mood === 'alt' && who.imageAlt) || who.image;
  return h('div', { class: `portrait ${size}`, style: { '--accent': who.color ?? '#34495e' } },
    src ? h('img', { src, alt: '', draggable: 'false', decoding: 'async' }) : icon('user'));
}

/** Icon + text, for buttons and chips: button(withIcon('play', 'Start'), ...). */
export const withIcon = (name, text) => [icon(name), h('span', {}, text)];

const TOAST_MS = 2800;
const TOAST_FADE_MS = 400;

/** Shows a short message at the bottom of the screen. */
export function showToast(message) {
  const host = document.getElementById('toasts');
  if (!host) return;
  const toast = h('div', { class: 'toast', role: 'status' }, message);
  host.append(toast);
  setTimeout(() => toast.classList.add('out'), TOAST_MS);
  setTimeout(() => toast.remove(), TOAST_MS + TOAST_FADE_MS);
}

/** A button with consistent styling. */
export function button(label, onClick, variant = 'primary', extra = {}) {
  return h('button', { type: 'button', class: `btn ${variant}`, onclick: onClick, ...extra }, label);
}
