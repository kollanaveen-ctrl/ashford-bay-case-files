// "Piece Together" examine mini-game: click two pieces to swap them until the note is whole.
import { h, button, withIcon } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { createPuzzle, swapTiles, isSolved } from '../logic/puzzle.js';
import { findTask } from '../logic/caseLogic.js';
import { renderDialogue } from '../ui/dialogue.js';

const TILE = 180;
const SOLVED_PAUSE_MS = 900;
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

export function renderPuzzleScreen(ctx, route) {
  const task = findTask(ctx.caseData, route.taskId);
  const { cols, rows, lines } = task.puzzle;
  const url = drawNote(lines, cols * TILE, rows * TILE);
  const view = { order: createPuzzle(cols * rows, ctx.rng), selected: null, solved: false, timer: null, dialogue: null };

  const grid = h('div', { class: 'puzzle-grid', style: { gridTemplateColumns: `repeat(${cols}, 1fr)`, width: `min(${cols * TILE}px, 100%)` } });
  const status = h('p', { class: 'muted puzzle-status' }, 'Tap a piece, then tap another piece to swap them.');
  const below = h('div', { class: 'puzzle-below' });

  // Tiles are created once and updated in place, so keyboard focus is never lost.
  const tiles = view.order.map((_, pos) => h('button', {
    type: 'button', class: 'tile', 'aria-label': `Piece in slot ${pos + 1}`, onclick: () => onTile(pos),
  }));
  grid.append(...tiles);

  function renderTiles() {
    tiles.forEach((tile, pos) => {
      Object.assign(tile.style, tileStyle(url, view.order[pos], cols, rows));
      tile.classList.toggle('selected', pos === view.selected);
      tile.classList.toggle('solved', view.solved);
      tile.setAttribute('aria-pressed', pos === view.selected ? 'true' : 'false');
    });
  }

  function onTile(pos) {
    if (view.solved) return;
    if (view.selected === null) view.selected = pos;
    else if (view.selected === pos) view.selected = null;
    else {
      view.order = swapTiles(view.order, view.selected, pos);
      view.selected = null;
    }
    renderTiles();
    if (isSolved(view.order)) onSolved();
  }

  function onSolved() {
    view.solved = true;
    renderTiles();
    status.replaceChildren(...withIcon('check', 'The note is restored!'));
    view.timer = setTimeout(() => {
      view.dialogue = renderDialogue(ctx, task.dialogue, () => {
        ctx.dispatch({ type: 'COMPLETE_TASK', taskId: task.id });
        ctx.toCase();
      });
      below.replaceChildren(view.dialogue.node);
    }, SOLVED_PAUSE_MS);
  }

  renderTiles();
  const node = h('section', { class: 'puzzle-screen' },
    h('div', { class: 'screen-head' }, h('h2', {}, icon('puzzle'), h('span', {}, task.label)), button(withIcon('back', 'Case file'), () => ctx.toCase(), 'ghost small')),
    status, grid, below);
  return {
    node,
    dispose: () => {
      clearTimeout(view.timer);
      view.dialogue?.dispose();
    },
  };
}
