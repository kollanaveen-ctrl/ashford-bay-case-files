// Shows a progressive partner hint in the crime scene (the pure rules live in hints.js):
// step 1 = words in a speech bubble, step 2 = a large region pulses, step 3 = the object glows briefly.
import { boundsOf, hintMessage, regionRect } from './hints.js';
import { stageMarker } from './sceneView.js';

const BUBBLE_MS = 5200;
const REGION_MS = 3600;
const PRECISE_MS = 2200;

/** setTimeout that the scene cancels when it closes. */
export function later(session, fn, ms) {
  const id = setTimeout(() => { session.timers.delete(id); fn(); }, ms);
  session.timers.add(id);
}

function say(env, text) {
  const { bubble } = env.hud.refs;
  const firstName = env.partner.name.replace(/^(Det\.|Dr\.|Captain)\s+/, '').split(' ')[0].replace(/"/g, '');
  bubble.textContent = `${firstName}: ${text}`;
  bubble.hidden = false;
  bubble.classList.remove('pop');
  void bubble.offsetWidth; // restart the entrance animation for a repeated hint
  bubble.classList.add('pop');
  const token = Symbol('bubble');
  env.session.bubbleToken = token;
  later(env.session, () => { if (env.session.bubbleToken === token) bubble.hidden = true; }, BUBBLE_MS);
}

const centreOf = ([x, y, w, hgt], image) => [(x + w / 2) / image.w, (y + hgt / 2) / image.h];

/** @param {{ id: string, step: number }} hint */
export function showHint(env, hint) {
  const { scene, session } = env;
  const image = { w: scene.width, h: scene.height };
  const obj = scene.objects.find((o) => o.id === hint.id);
  if (!obj) return;
  if (hint.step === 1) {
    say(env, hintMessage(obj, image));
    return;
  }
  if (hint.step === 2) {
    const rect = regionRect(obj, image);
    const marker = stageMarker(env.stage, rect, 'hint-region');
    if (env.camera.zoom() > 1.01) env.camera.focus(...centreOf(rect, image));
    say(env, `It's somewhere in the glowing area. Look for the ${obj.name.toLowerCase()}.`);
    later(session, () => marker.remove(), REGION_MS);
    return;
  }
  const els = env.objectEls.get(obj.id) ?? [];
  els.forEach((el) => el.classList.add('hint'));
  if (env.camera.zoom() > 1.01) env.camera.focus(...centreOf(boundsOf(obj), image));
  say(env, `Right there: the ${obj.name.toLowerCase()}!`);
  later(session, () => els.forEach((el) => el.classList.remove('hint')), PRECISE_MS);
}
