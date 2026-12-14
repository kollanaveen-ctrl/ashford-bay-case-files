// Pure solve-check logic for the clock, waveform and custody puzzles (no DOM, easy to unit-test).

const DAY_MINUTES = 1440;
const mod = (n) => ((n % DAY_MINUTES) + DAY_MINUTES) % DAY_MINUTES;

/** "23:48" -> 1428 */
export function parseTime(text) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(String(text ?? ''));
  if (!match) throw new Error(`Bad time: ${text}`);
  return Number(match[1]) * 60 + Number(match[2]);
}

/** 1428 -> "23:48" (wraps around midnight) */
export function formatTime(minutes) {
  const m = mod(minutes);
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

/** Moves a clock setting by delta minutes, wrapping at midnight. */
export const stepClock = (minutes, delta) => mod(minutes + delta);

/** The true harbour time the stamp on the fast clock stands for. */
export const trueClockMinutes = (clock) => mod(parseTime(clock.shown) - clock.offsetMinutes);

/** True when the player's setting equals the corrected time. */
export const isClockSet = (setMinutes, clock) => mod(setMinutes) === trueClockMinutes(clock);

/** Signed hint: 'ahead' (setting still too late), 'behind' (gone back too far) or 'ok'. */
export function clockDirection(setMinutes, clock) {
  const diff = mod(setMinutes - trueClockMinutes(clock));
  if (diff === 0) return 'ok';
  return diff < DAY_MINUTES / 2 ? 'ahead' : 'behind';
}

/** Harbour time of a timeline event. Events read off the fast office clock lose the offset. */
export const trueMinutes = (event, offsetMinutes) => (event.source === 'office'
  ? mod(parseTime(event.stamp) - offsetMinutes)
  : parseTime(event.stamp));

/** Event ids in true chronological order. */
export function correctOrder(events, offsetMinutes) {
  return events
    .map((event, index) => ({ id: event.id, at: trueMinutes(event, offsetMinutes), index }))
    .sort((a, b) => a.at - b.at || a.index - b.index)
    .map((entry) => entry.id);
}

/** @param {(string|null)[]} order the player's order, one id per slot */
export function isOrderCorrect(order, events, offsetMinutes) {
  const expected = correctOrder(events, offsetMinutes);
  return order.length === expected.length && order.every((id, i) => id === expected[i]);
}

/** Slot indexes that hold the wrong event (empty slots count as wrong). */
export function wrongSlots(order, expected) {
  return expected.flatMap((id, i) => (order[i] === id ? [] : [i]));
}

/** Waveform: placed = pattern id per slot (null when empty). Identical patterns are interchangeable. */
export function isWaveformSolved(placedPatterns, slots) {
  return placedPatterns.length === slots.length && slots.every((slot, i) => placedPatterns[i] === slot.pattern);
}

export function wrongWaveformSlots(placedPatterns, slots) {
  return slots.flatMap((slot, i) => (placedPatterns[i] === slot.pattern ? [] : [i]));
}

/** Custody: ids in rank order. */
export const custodyOrder = (items) => [...items].sort((a, b) => a.rank - b.rank).map((item) => item.id);

export function isCustodyOrdered(order, items) {
  const expected = custodyOrder(items);
  return order.length === expected.length && order.every((id, i) => id === expected[i]);
}

export const gapKey = (fromId, toId) => `${fromId}>${toId}`;

/** Consecutive links of an ordered chain as {key, from, to}. */
export const custodyLinks = (order) => order.slice(1).map((to, i) => ({ key: gapKey(order[i], to), from: order[i], to }));

/** Minutes between two records, or null when either has no written time. */
export function linkMinutes(from, to) {
  if (!from.time || !to.time) return null;
  return parseTime(to.time) - parseTime(from.time);
}

/** The selected links must be exactly the links without a second signature. */
export function isGapSelectionCorrect(selectedKeys, gaps) {
  const wanted = new Set(gaps.map(([a, b]) => gapKey(a, b)));
  const picked = new Set(selectedKeys);
  return wanted.size === picked.size && [...wanted].every((key) => picked.has(key));
}

/** {right, wrong, missing} counts for friendly feedback that does not reveal the answer. */
export function gapSelectionScore(selectedKeys, gaps) {
  const wanted = new Set(gaps.map(([a, b]) => gapKey(a, b)));
  const right = selectedKeys.filter((k) => wanted.has(k)).length;
  return { right, wrong: selectedKeys.length - right, missing: wanted.size - right };
}

/** Fisher-Yates shuffle that never returns an already-solved arrangement (when more than one arrangement exists). */
export function shuffleUnsolved(list, rng, isSolved) {
  const out = [...list];
  for (let attempt = 0; attempt < 12; attempt += 1) {
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rng() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    if (out.length < 2 || !isSolved(out)) return out;
  }
  return out.reverse();
}
