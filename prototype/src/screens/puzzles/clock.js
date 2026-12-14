// Clock puzzle (Level 2): the office clock runs fast. Step 1: set the dial to the true time of a camera stamp.
// Step 2: put the evening's events in true chronological order. Wrong attempts only give feedback.
import { h, button } from '../../ui/dom.js';
import { svgEl, puzzleShell, createFlow, tapStyle } from './shared.js';
import { createOrderBoard } from './orderBoard.js';
import {
  parseTime, formatTime, stepClock, isClockSet, clockDirection, trueMinutes, correctOrder, isOrderCorrect, wrongSlots, shuffleUnsolved,
} from './logic.js';

const SOURCE_TEXT = { office: 'office clock', harbour: 'harbour time', posted: 'timetable' };
const STEPS = [['-10', -10], ['-1', -1], ['+1', 1], ['+10', 10]];

/** Round analog dial; the hands follow `minutes` (0..1439). */
function dial(minutes) {
  const hourAngle = ((minutes / 60) % 12) * 30;
  const minuteAngle = (minutes % 60) * 6;
  const ticks = Array.from({ length: 12 }, (_, i) => svgEl('line', {
    x1: 100, y1: 12, x2: 100, y2: i % 3 === 0 ? 28 : 21, stroke: '#2b2118', 'stroke-width': i % 3 === 0 ? 4 : 2, transform: `rotate(${i * 30} 100 100)`,
  }));
  return svgEl('svg', { viewBox: '0 0 200 200', role: 'img', 'aria-label': `Clock showing ${formatTime(minutes)}`, style: 'width:min(240px,70vw);height:auto' },
    svgEl('circle', { cx: 100, cy: 100, r: 94, fill: '#f3ead2', stroke: '#8c6a2f', 'stroke-width': 6 }),
    ...ticks,
    svgEl('line', { x1: 100, y1: 100, x2: 100, y2: 56, stroke: '#1c1c1c', 'stroke-width': 7, 'stroke-linecap': 'round', transform: `rotate(${hourAngle} 100 100)` }),
    svgEl('line', { x1: 100, y1: 100, x2: 100, y2: 30, stroke: '#1c1c1c', 'stroke-width': 4, 'stroke-linecap': 'round', transform: `rotate(${minuteAngle} 100 100)` }),
    svgEl('circle', { cx: 100, cy: 100, r: 6, fill: '#b03a2e' }));
}

function eventItem(event, offset, corrected) {
  const at = formatTime(trueMinutes(event, offset));
  if (event.source === 'office' && corrected) return { id: event.id, title: event.label, meta: `${at} harbour time (stamped ${event.stamp} on the office clock)` };
  return { id: event.id, title: event.label, meta: `${at} ${SOURCE_TEXT[event.source]}` };
}

export function renderClockPuzzle(ctx, route, task) {
  const p = task.puzzle;
  const offset = p.clock.offsetMinutes;
  const shell = puzzleShell(ctx, task, p.intro);
  const flow = createFlow(ctx, task, shell);
  const view = { minutes: parseTime(p.clock.shown) };

  function stepOne() {
    const face = h('div', { class: 'clock-face', style: { display: 'grid', justifyItems: 'center' } });
    const readout = h('p', { role: 'status', 'aria-live': 'polite', style: { margin: 0, fontSize: '1.2em' } });
    const feedback = h('p', { class: 'muted', role: 'status', 'aria-live': 'polite', style: { margin: 0 } });
    const draw = () => {
      face.replaceChildren(dial(view.minutes));
      readout.textContent = `${p.clock.caption}: ${p.clock.shown}. Your setting: ${formatTime(view.minutes)}`;
    };
    const controls = h('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' } },
      STEPS.map(([label, delta]) => h('button', {
        type: 'button', 'aria-label': `${delta < 0 ? 'Back' : 'Forward'} ${Math.abs(delta)} minute${Math.abs(delta) === 1 ? '' : 's'}`,
        style: tapStyle({ textAlign: 'center', minWidth: '64px' }), onclick: () => { view.minutes = stepClock(view.minutes, delta); feedback.textContent = ''; draw(); },
      }, `${label} min`)));
    const confirm = button('Set the clock', () => {
      if (isClockSet(view.minutes, p.clock)) { ctx.sfx.play('clue'); stepTwo(); return; }
      ctx.sfx.play('miss');
      feedback.textContent = clockDirection(view.minutes, p.clock) === 'ahead'
        ? 'Still ahead of harbour time. Remember how the office keeps its clock.'
        : 'You have gone back too far. Check the offset on the clock evidence.';
    }, 'primary');
    draw();
    shell.body.replaceChildren(face, readout, controls, confirm, feedback);
  }

  function stepTwo() {
    shell.status.textContent = p.timelineIntro;
    const items = p.events.map((event) => eventItem(event, offset, true));
    const expected = correctOrder(p.events, offset);
    const feedback = h('p', { class: 'muted', role: 'status', 'aria-live': 'polite', style: { margin: 0 } });
    const poolOrder = shuffleUnsolved(items.map((i) => i.id), ctx.rng, (ids) => isOrderCorrect(ids, p.events, offset));
    const board = createOrderBoard({
      items, poolOrder, slotPrefix: 'Moment', sfx: ctx.sfx,
      onFull: (order) => {
        if (isOrderCorrect(order, p.events, offset)) { board.lock(); flow.solve(); return; }
        const wrong = wrongSlots(order, expected);
        board.markWrong(wrong);
        ctx.sfx.play('miss');
        feedback.textContent = `${wrong.length} moment${wrong.length === 1 ? ' is' : 's are'} out of place. Check each time against its clock.`;
      },
    });
    shell.body.replaceChildren(h('p', { class: 'small muted', style: { margin: 0 } }, 'Earliest first. Tap a card, then tap a moment slot. Tap a filled slot to take it back.'), board.node, feedback);
  }

  stepOne();
  return { node: shell.node, dispose: flow.dispose };
}
