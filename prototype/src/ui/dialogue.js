// Story dialogue, visual-novel style: two portraits (the speaker lights up, the other is dimmed), typewriter text,
// clue cards that pop up beside the line, and emote bursts ("Let's go!").
// Tap / Enter / Space: first finishes the typing, then goes to the next line.
import { gameBlocked } from './orientation.js';
import { h, button, withIcon } from './dom.js';
import { clueCard } from './cards.js';
import { icon } from './icons.js';
import { textDelayMs } from '../logic/settings.js';

const EMOTES = { go: "Let's go!", good: 'Good job!', alert: '!', think: '?' };
const AUTO_ADVANCE_BASE_MS = 1400;
const AUTO_ADVANCE_PER_CHAR_MS = 30;

/** Splits "a *b* c" into [{ text: 'a ', hl: false }, { text: 'b', hl: true }, { text: ' c', hl: false }]. */
function segmentsOf(text) {
  return text.split(/(\*[^*]+\*)/g).filter(Boolean).map((part) => (part.length > 2 && part.startsWith('*') && part.endsWith('*')
    ? { text: part.slice(1, -1), hl: true }
    : { text: part, hl: false }));
}

/** Which expression the speaker shows: explicit mood, or their alert face on an "!" line. */
const moodOf = (line) => line.mood ?? (line.emote === 'alert' ? 'alt' : 'base');

/** A large painted bust for the dialogue stage; the bottom fades into the dialogue box. */
function bust(who, mood, entering) {
  const src = (mood === 'alt' && who.imageAlt) || who.image;
  return h('div', { class: `bust ${entering ? 'enter' : ''}`, style: { '--accent': who.color ?? '#34495e' } },
    src ? h('img', { src, alt: who.name ?? '', draggable: 'false', decoding: 'async' }) : icon('user'));
}

function firstOnSide(ctx, lines, side) {
  const found = lines.find((l) => ctx.speaker(l.speaker).side === side);
  return found ? found.speaker : null;
}

/**
 * @param {object} ctx game context (speaker(), fill(), settings(), sfx)
 * @param {{ speaker: string, text: string, cards?: [string, string][], emote?: string }[]} lines
 * @param {() => void} onDone called once after the last line (or Skip)
 * @returns {{ node: HTMLElement, dispose: () => void }}
 */
export function renderDialogue(ctx, lines, onDone) {
  if (lines.length === 0) throw new Error('Dialogue has no lines');
  const view = {
    index: 0, finished: false, typing: null, auto: null, fillAll: null,
    left: firstOnSide(ctx, lines, 'left'), right: firstOnSide(ctx, lines, 'right'),
  };

  const leftSlot = h('div', { class: 'dlg-side left' });
  const rightSlot = h('div', { class: 'dlg-side right' });
  const cardsRow = h('div', { class: 'dlg-cards', 'aria-live': 'polite' });
  const name = h('div', { class: 'dlg-name', 'aria-live': 'polite' });
  const text = h('p', { class: 'dlg-text', 'aria-live': 'polite' });
  const scroller = h('div', { class: 'dlg-scroll' }, text); // long lines scroll inside the box; Next/Skip never move
  const nextLabel = h('span', {}, 'Next');
  const next = button([nextLabel, icon('next')], () => advance(), 'primary dlg-next');
  const skip = button(withIcon('skip', 'Skip'), () => finish(), 'ghost small');
  const box = h('div', { class: 'dlg-box paper', onclick: (e) => { if (!e.target.closest('button')) advance(); } },
    name, scroller, h('div', { class: 'dlg-actions' }, h('span', { class: 'dlg-hint muted small' }, 'Tap to continue'), skip, next));
  const node = h('div', { class: 'dialogue' }, h('div', { class: 'dlg-stage' }, leftSlot, cardsRow, rightSlot), box);

  function sideView(slot, speakerId, activeId, emote, mood) {
    if (!speakerId) {
      slot.replaceChildren();
      delete slot.dataset.who;
      return;
    }
    const isActive = speakerId === activeId;
    const entering = slot.dataset.who !== speakerId; // a new character steps in: play the entrance once
    slot.dataset.who = speakerId;
    const bubble = isActive && emote ? [h('div', { class: `emote emote-${emote}` }, EMOTES[emote] ?? '')] : [];
    slot.replaceChildren(...bubble, bust(ctx.speaker(speakerId), isActive ? mood : 'base', entering));
    slot.classList.toggle('active', isActive);
  }

  function typeOut(segments) {
    clearInterval(view.typing);
    view.typing = null;
    const nodes = segments.map((s) => (s.hl ? h('span', { class: 'hl' }) : document.createTextNode('')));
    text.replaceChildren(...nodes);
    view.fillAll = () => segments.forEach((s, i) => { nodes[i].textContent = s.text; });
    const delay = ctx.settings().reduceMotion ? 0 : textDelayMs(ctx.settings().textSpeed);
    if (delay === 0) return;
    let seg = 0;
    let pos = 0;
    view.typing = setInterval(() => {
      if (seg >= segments.length) { completeTyping(); return; }
      pos += 1;
      nodes[seg].textContent = segments[seg].text.slice(0, pos);
      if (pos >= segments[seg].text.length) { seg += 1; pos = 0; }
    }, delay);
  }

  function completeTyping() {
    clearInterval(view.typing);
    view.typing = null;
    view.fillAll?.();
    if (ctx.settings().autoAdvance) {
      clearTimeout(view.auto);
      // Auto-advance waits while the rotate screen is up, so no line is skipped unseen.
      const autoAdvance = () => { if (gameBlocked()) view.auto = setTimeout(autoAdvance, AUTO_ADVANCE_BASE_MS); else advance(); };
      view.auto = setTimeout(autoAdvance, AUTO_ADVANCE_BASE_MS + text.textContent.length * AUTO_ADVANCE_PER_CHAR_MS);
    }
  }

  function show() {
    const line = lines[view.index];
    const who = ctx.speaker(line.speaker);
    if (who.side === 'left') view.left = line.speaker; else view.right = line.speaker;
    const mood = moodOf(line);
    sideView(leftSlot, view.left, line.speaker, line.emote, mood);
    sideView(rightSlot, view.right, line.speaker, line.emote, mood);
    name.textContent = who.name;
    name.style.background = who.color;
    name.classList.toggle('right', who.side !== 'left');
    cardsRow.replaceChildren(...(line.cards ?? []).map((ref) => clueCard(ctx, ref)));
    scroller.scrollTop = 0;
    nextLabel.textContent = view.index === lines.length - 1 ? 'Continue' : 'Next';
    typeOut(segmentsOf(ctx.fill(line.text)));
    if (!view.typing) completeTyping();
  }

  function advance() {
    if (view.finished) return;
    clearTimeout(view.auto);
    if (view.typing) {
      completeTyping();
      return;
    }
    ctx.sfx.play('click');
    if (view.index < lines.length - 1) {
      view.index += 1;
      show();
    } else {
      finish();
    }
  }

  function finish() {
    if (view.finished) return;
    view.finished = true;
    clearInterval(view.typing);
    clearTimeout(view.auto);
    onDone();
  }

  const onKey = (e) => {
    // e.target not connected = the key press started on the previous screen (e.g. Enter in the name box).
    if (view.finished || e.repeat || (e.target instanceof Node && !e.target.isConnected)) return;
    if ((e.key === 'Enter' || e.key === ' ') && !(e.target instanceof HTMLButtonElement)) {
      e.preventDefault();
      advance();
    }
  };
  show(); // render first: if a line is broken we throw before any listener is attached
  document.addEventListener('keydown', onKey);
  return {
    node,
    dispose: () => {
      clearInterval(view.typing);
      clearTimeout(view.auto);
      document.removeEventListener('keydown', onKey);
    },
  };
}
