// Pointer, wheel and keyboard input for the crime-scene viewport. Gestures come from gestures.js (pure);
// this file only wires DOM events to the camera and reports clean taps (never during a drag or pinch).
import { createGestureTracker } from './gestures.js';

const WHEEL_ZOOM_SPEED = 0.0015;
const KEY_PAN_PX = 60;

function handleKey(e, camera) {
  const pans = { ArrowLeft: [KEY_PAN_PX, 0], ArrowRight: [-KEY_PAN_PX, 0], ArrowUp: [0, KEY_PAN_PX], ArrowDown: [0, -KEY_PAN_PX] };
  if (e.key === '+' || e.key === '=') camera.step(1);
  else if (e.key === '-' || e.key === '_') camera.step(-1);
  else if (e.key === '0') camera.fit();
  else if (pans[e.key]) camera.pan(...pans[e.key]);
  else return;
  e.preventDefault();
}

/**
 * @param {HTMLElement} wrap the viewport (has touch-action: none)
 * @param {object} camera from createCameraView
 * @param {{ onTap: (tap: { clientX: number, clientY: number, time: number }) => void }} handlers
 * @returns {() => void} detach
 */
export function attachSceneInput(wrap, camera, { onTap }) {
  const tracker = createGestureTracker();
  const run = (events) => events.forEach((ev) => {
    if (ev.type === 'pan') camera.pan(ev.dx, ev.dy);
    else if (ev.type === 'pinch') camera.pinch({ ...ev, ...camera.toView(ev.x, ev.y) });
    else if (ev.type === 'tap') onTap({ clientX: ev.x, clientY: ev.y, time: performance.now() });
  });
  const listeners = {
    pointerdown: (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      try {
        wrap.setPointerCapture?.(e.pointerId); // keep the gesture even if the finger slides off the picture
      } catch {
        /* pointer already gone (or synthetic): the gesture still works without capture */
      }
      run(tracker.down(e.pointerId, e.clientX, e.clientY));
    },
    pointermove: (e) => {
      run(tracker.move(e.pointerId, e.clientX, e.clientY));
      wrap.classList.toggle('gesturing', tracker.isGesturing());
    },
    pointerup: (e) => {
      run(tracker.up(e.pointerId, e.clientX, e.clientY));
      if (tracker.pointerCount() === 0) wrap.classList.remove('gesturing');
    },
    pointercancel: () => { tracker.cancel(); wrap.classList.remove('gesturing'); },
    wheel: (e) => {
      e.preventDefault();
      camera.zoomTo(camera.zoom() * Math.exp(-e.deltaY * WHEEL_ZOOM_SPEED), camera.toView(e.clientX, e.clientY), false);
    },
    keydown: (e) => handleKey(e, camera),
    contextmenu: (e) => e.preventDefault(), // long press must not open the image menu
  };
  Object.entries(listeners).forEach(([type, fn]) => wrap.addEventListener(type, fn, type === 'wheel' ? { passive: false } : undefined));
  return () => Object.entries(listeners).forEach(([type, fn]) => wrap.removeEventListener(type, fn));
}
