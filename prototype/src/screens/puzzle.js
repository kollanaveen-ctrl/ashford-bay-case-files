// "Piece Together" examine mini-game: tap two pieces to swap them until the note is whole. Other puzzle kinds
// (clock, waveform, custody...) are delegated to screens/puzzles/index.js. Once solved, the note collapses into a
// compact evidence card (tap for both faces, labelled) so the dialogue fits on one screen.
import { h, button, withIcon } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { openModal } from '../ui/modal.js';
import { createPuzzle, swapTiles, isSolved } from '../logic/puzzle.js';
import { findTask } from '../logic/caseLogic.js';
import { renderDialogue } from '../ui/dialogue.js';
import { PUZZLES } from './puzzles/index.js';

const TILE = 180;
const SOLVED_PAUSE_MS = 700;
const FONT_SIZE = 32;
const LINE_HEIGHT = 56;

/** Draws the note on a canvas and returns it as an image URL. */
function drawNote(lines, width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const g = canvas.getContext('2d');
  const paper = g.createLinearGradient(0, 0, width, height);
  paper.addColorStop(0, '#f6ecd2');
  paper.addColorStop(1, '#e3d3ad');
  g.fillStyle = paper;
  g.fillRect(0, 0, width, height);
  g.strokeStyle = 'rgba(70, 110, 160, 0.25)';
  for (let y = 70; y < height; y += LINE_HEIGHT) {
    g.beginPath(); g.moveTo(20, y + 10); g.lineTo(width - 20, y + 10); g.stroke();
  }
  g.fillStyle = 'rgba(120, 72, 30, 0.18)'; // coffee ring stain
  g.beginPath(); g.arc(width * 0.8, height * 0.75, 46, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#2b2118';
  g.font = `${FONT_SIZE}px "Special Elite", "Courier New", monospace`;
  lines.forEach((text, i) => g.fillText(text, 40, 70 + i * LINE_HEIGHT));
  return canvas.toDataURL('image/png');
}

/** Background for one piece, in percentages so the grid can shrink to fit any screen. */
function tileStyle(url, piece, cols, rows) {
  const col = piece % cols;
  const row = Math.floor(piece / cols);
  return {
    backgroundImage: `url(${url})`,
    backgroundSize: `${cols * 100}% ${rows * 100}%`,
    backgroundPosition: `${cols > 1 ? (col / (cols - 1)) * 100 : 0}% ${rows > 1 ? (row / (rows - 1)) * 100 : 0}%`,
  };
}

/** Friendly panel when a case asks for a puzzle kind that is not built yet. */
function missingKindPanel(ctx, kind) {
  return {
    node: h('section', { class: 'puzzle-screen' },
      h('div', { class: 'puzzle-card' },
        h('div', { class: 'puzzle-card-head' }, h('h2', {}, icon('puzzle'), h('span', {}, 'Puzzle unavailable'))),
        h('p', {}, `This step needs the "${kind}" puzzle, which is not available in this version yet. Your progress is safe.`),
        h('div', { class: 'puzzle-card-foot' }, button(withIcon('back', 'Back to the case file'), () => ctx.toCase(), 'primary')))),
  };
}

/** The two faces of the note for the preview: the front as found, and the back the player restored. */
function showBothFaces(ctx, task, backUrl) {
  const frontId = Object.keys(ctx.caseData.evidence).find((id) => !ctx.caseData.evidence[id].restored && ctx.caseData.evidence[id].image === ctx.caseData.evidence[task.effects?.evidence?.[0]]?.image);
  const front = frontId ? ctx.caseData.evidence[frontId] : null;
  const face = (label, src, caption, cls) => h('figure', { class: `note-face ${cls}` },
    h('figcaption', { class: 'note-face-label' }, label), h('img', { src, alt: `${label}: ${caption}`, decoding: 'async' }), h('p', { class: 'small' }, caption));
  openModal({
    title: 'The note, both sides',
    className: 'note-faces-modal',
    body: [h('div', { class: 'note-faces' },
      front ? face('Front (as found)', front.image, front.about ?? front.name, 'front') : null,
      face('Back (restored by you)', backUrl, task.puzzle.lines.join(' ').replace(/\s+/g, ' ').trim(), 'back'))],
    actions: [{ label: 'Close' }],
  });
}

function solvedCard(ctx, task, url) {
  const evidence = ctx.caseData.evidence[task.effects?.evidence?.[0]];
  return h('button', { type: 'button', class: 'solved-evidence paper', onclick: () => showBothFaces(ctx, task, url), 'aria-label': 'Restored note. Show both sides' },
    h('span', { class: 'solved-evidence-thumb' }, h('img', { src: url, alt: '' })),
    h('span', { class: 'solved-evidence-text' },
      h('span', { class: 'case-kicker' }, 'Evidence restored'),
      h('strong', {}, evidence?.name ?? 'Restored note'),
      h('span', { class: 'small muted' }, withIcon('search', 'Tap to compare front and back'))));
}

/** The dialogue without picture cards of the evidence we just showed (the old duplicate thumbnail). */
const withoutShown = (lines, ids) => lines.map((line) => ({ ...line, cards: (line.cards ?? []).filter(([kind, id]) => !(kind === 'evidence' && ids.includes(id))) }));

function renderNotePuzzle(ctx, task) {
  const { cols, rows, lines } = task.puzzle;
  const url = drawNote(lines, cols * TILE, rows * TILE);
  const view = { order: createPuzzle(cols * rows, ctx.rng), selected: null, solved: false, timer: null, dialogue: null };
  const grid = h('div', { class: 'puzzle-grid', style: { gridTemplateColumns: `repeat(${cols}, 1fr)`, '--cols': String(cols), '--rows': String(rows) } });
  const status = h('p', { class: 'muted puzzle-status', 'aria-live': 'polite' }, 'Tap a piece, then tap another piece to swap them.');
  const below = h('div', { class: 'puzzle-below' });
  const tiles = view.order.map((_, pos) => h('button', { type: 'button', class: 'tile', 'aria-label': `Piece in slot ${pos + 1}`, onclick: () => onTile(pos) }));
  grid.append(...tiles);
  const node = h('section', { class: 'puzzle-screen' },
    h('div', { class: 'screen-head' }, h('h2', {}, icon('puzzle'), h('span', {}, task.label)), button(withIcon('back', 'Case file'), () => ctx.toCase(), 'ghost small')),
    status, grid, below);

  function renderTiles() {
    tiles.forEach((tile, pos) => {
      Object.assign(tile.style, tileStyle(url, view.order[pos], cols, rows));
      tile.classList.toggle('selected', pos === view.selected);
      tile.setAttribute('aria-pressed', pos === view.selected ? 'true' : 'false');
    });
  }
  function onTile(pos) {
    if (view.solved) return;
    if (view.selected === null) view.selected = pos;
    else if (view.selected === pos) view.selected = null;
    else { view.order = swapTiles(view.order, view.selected, pos); view.selected = null; ctx.sfx.play('click'); }
    renderTiles();
    if (isSolved(view.order)) onSolved();
  }
  function onSolved() {
    view.solved = true;
    grid.classList.add('solved');
    tiles.forEach((t) => { t.disabled = true; });
    status.replaceChildren(...withIcon('check', 'The note is restored!'));
    ctx.sfx.play('clue');
    view.timer = setTimeout(() => {
      node.classList.add('solved');
      grid.replaceWith(solvedCard(ctx, task, url));
      view.dialogue = renderDialogue(ctx, withoutShown(task.dialogue, task.effects?.evidence ?? []), () => {
        ctx.dispatch({ type: 'COMPLETE_TASK', taskId: task.id });
        ctx.toCase();
      });
      below.replaceChildren(view.dialogue.node);
    }, SOLVED_PAUSE_MS);
  }
  renderTiles();
  return { node, dispose: () => { clearTimeout(view.timer); view.dialogue?.dispose(); } };
}

export function renderPuzzleScreen(ctx, route) {
  const task = findTask(ctx.caseData, route.taskId);
  const kind = task.puzzle?.kind;
  if (kind && kind !== 'note') {
    const render = PUZZLES[kind];
    return typeof render === 'function' ? render(ctx, route, task) : missingKindPanel(ctx, kind);
  }
  return renderNotePuzzle(ctx, task);
}
