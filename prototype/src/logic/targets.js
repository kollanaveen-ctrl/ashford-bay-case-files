// Picks which scene objects the player must find, and which one a hint points at.

/**
 * Fisher-Yates shuffle on a copy.
 * @template T
 * @param {readonly T[]} items
 * @param {() => number} rng returns a number in [0, 1)
 * @returns {T[]}
 */
export function shuffle(items, rng) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * @param {{ id: string }[]} objects all findable objects in the scene
 * @param {string[]} requiredIds story items that must be in the list (e.g. key evidence)
 * @param {number} count how many items to find
 * @param {() => number} rng
 * @returns {string[]}
 */
export function chooseTargets(objects, requiredIds, count, rng) {
  const ids = objects.map((o) => o.id);
  const missing = requiredIds.filter((id) => !ids.includes(id));
  if (missing.length > 0) throw new Error(`Required target(s) not in scene: ${missing.join(', ')}`);
  if (count > ids.length) throw new Error(`Scene only has ${ids.length} objects, asked for ${count}`);
  const pool = shuffle(ids.filter((id) => !requiredIds.includes(id)), rng);
  const extra = pool.slice(0, Math.max(0, count - requiredIds.length));
  return shuffle([...requiredIds, ...extra], rng);
}

/**
 * @param {{ targets: string[], found: string[] }} run
 * @param {() => number} rng
 * @returns {string|null}
 */
export function pickHint(run, rng) {
  const left = run.targets.filter((id) => !run.found.includes(id));
  return left.length > 0 ? left[Math.floor(rng() * left.length)] : null;
}
