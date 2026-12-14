// Turns raw pointer events into game gestures, without touching the DOM (so it can be unit tested).
// One finger: press + release without moving = tap; moving more than `slop` px = pan (never a tap).
// Two fingers: pinch (zoom about the midpoint, plus pan). Once a second finger has touched, nothing in that
// gesture can become a tap, so pinching or a stray second finger never collects an object. Cancel resets.

export const TAP_SLOP_PX = 8;

const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const midpoint = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

export function createGestureTracker({ slop = TAP_SLOP_PX } = {}) {
  const pointers = new Map();
  const state = { moved: false, multi: false, pinch: null };

  const reset = () => { pointers.clear(); Object.assign(state, { moved: false, multi: false, pinch: null }); };
  const firstTwo = () => [...pointers.values()].slice(0, 2);
  const startPinch = () => {
    const [a, b] = firstTwo();
    state.pinch = { dist: Math.max(1, distance(a, b)), mid: midpoint(a, b) };
  };

  function down(id, x, y) {
    if (pointers.size >= 2) return [];
    pointers.set(id, { x, y, startX: x, startY: y });
    if (pointers.size === 2) {
      state.multi = true;
      startPinch();
    }
    return [];
  }

  function pinchStep() {
    const [a, b] = firstTwo();
    const dist = Math.max(1, distance(a, b));
    const mid = midpoint(a, b);
    const event = { type: 'pinch', factor: dist / state.pinch.dist, x: mid.x, y: mid.y, dx: mid.x - state.pinch.mid.x, dy: mid.y - state.pinch.mid.y };
    state.pinch = { dist, mid };
    return [event];
  }

  function move(id, x, y) {
    const p = pointers.get(id);
    if (!p) return [];
    const prev = { x: p.x, y: p.y };
    pointers.set(id, { ...p, x, y });
    if (pointers.size >= 2 && state.pinch) return pinchStep();
    if (!state.moved && Math.hypot(x - p.startX, y - p.startY) > slop) state.moved = true;
    return state.moved ? [{ type: 'pan', dx: x - prev.x, dy: y - prev.y }] : [];
  }

  function up(id, x, y) {
    if (!pointers.has(id)) return [];
    pointers.delete(id);
    if (pointers.size === 1) { // one finger lifted from a pinch: the other may keep dragging, but never taps
      state.pinch = null;
      state.moved = true;
      const [rest] = [...pointers.entries()];
      pointers.set(rest[0], { ...rest[1], startX: rest[1].x, startY: rest[1].y });
      return [];
    }
    const tap = !state.moved && !state.multi;
    reset();
    return tap ? [{ type: 'tap', x, y }] : [{ type: 'end' }];
  }

  function cancel() {
    const active = pointers.size > 0;
    reset();
    return active ? [{ type: 'cancel' }] : [];
  }

  return { down, move, up, cancel, isGesturing: () => state.moved || state.multi, pointerCount: () => pointers.size };
}
