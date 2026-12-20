// Progressive partner hints, pure (no DOM). Hint 1 = words (the object's name and a coarse region of the picture),
// hint 2 = a large region pulses, hint 3 = the object itself glows briefly. Text only uses the object's own data and
// where it sits in the picture: nothing is invented.

export const HINT_STEPS = 3;
const THIRD = 1 / 3;

const PHRASES = {
  'top-left': 'up in the top-left corner',
  'top-centre': 'along the top, near the middle',
  'top-right': 'up in the top-right corner',
  'middle-left': 'along the left side',
  'middle-centre': 'near the middle of the scene',
  'middle-right': 'along the right side',
  'bottom-left': 'low down on the left',
  'bottom-centre': 'low down, near the middle',
  'bottom-right': 'low down on the right',
};

const TOUCH_GAP_PX = 12;

/** True when every area overlaps or touches the next one: the parts of ONE thing (e.g. a diagonal bar). */
export function areasJoined(areas) {
  const touch = ([ax, ay, aw, ah], [bx, by, bw, bh]) => ax <= bx + bw + TOUCH_GAP_PX && bx <= ax + aw + TOUCH_GAP_PX
    && ay <= by + bh + TOUCH_GAP_PX && by <= ay + ah + TOUCH_GAP_PX;
  return areas.length > 1 && areas.slice(1).every((area, i) => touch(areas[i], area));
}

/** Bounding box [x, y, w, h] of all of an object's areas (picture px). */
export function boundsOf(obj) {
  const xs = obj.areas.flatMap(([x, , w]) => [x, x + w]);
  const ys = obj.areas.flatMap(([, y, , h]) => [y, y + h]);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return [x, y, Math.max(...xs) - x, Math.max(...ys) - y];
}

const band = (n) => (n < THIRD ? 0 : n < 2 * THIRD ? 1 : 2);

/** Which ninth of the picture the object's centre is in. */
export function regionOf(obj, image) {
  const [x, y, w, h] = boundsOf(obj);
  const col = band((x + w / 2) / image.w);
  const row = band((y + h / 2) / image.h);
  return { col: ['left', 'centre', 'right'][col], row: ['top', 'middle', 'bottom'][row], colIndex: col, rowIndex: row };
}

/** Hint 1: e.g. "Try up in the top-left corner. You're after the paper note." */
export function hintMessage(obj, image) {
  const { row, col } = regionOf(obj, image);
  return `Try ${PHRASES[`${row}-${col}`]}. You're after the ${obj.name.toLowerCase()}.`;
}

/** Hint 2: the ninth of the picture holding the object, grown to include the whole object. */
export function regionRect(obj, image) {
  const { colIndex, rowIndex } = regionOf(obj, image);
  const cell = [colIndex * image.w * THIRD, rowIndex * image.h * THIRD, image.w * THIRD, image.h * THIRD];
  const [bx, by, bw, bh] = boundsOf(obj);
  const x = Math.min(cell[0], bx);
  const y = Math.min(cell[1], by);
  return [x, y, Math.max(cell[0] + cell[2], bx + bw) - x, Math.max(cell[1] + cell[3], by + bh) - y];
}

/**
 * The next hint state. Pressing Hint again deepens the hint for the same object (1 → 2 → 3); once that object is
 * found or fully shown, the next press starts on a new object.
 * @param {{ id: string|null, step: number }} current
 * @param {{ targets: string[], found: string[] }} run
 * @param {() => number} rng
 * @returns {{ id: string, step: number }|null}
 */
export function nextHint(current, run, rng) {
  const left = run.targets.filter((id) => !run.found.includes(id));
  if (left.length === 0) return null;
  if (current?.id && left.includes(current.id) && current.step < HINT_STEPS) return { id: current.id, step: current.step + 1 };
  return { id: left[Math.floor(rng() * left.length)], step: 1 };
}
