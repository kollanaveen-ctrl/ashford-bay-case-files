// Hidden-object scoring: finds, combos, wrong-tap penalties, spam lock, time bonus, stars.
// Every function is pure: it returns a new run object and never changes the one passed in.

export const SCORING = Object.freeze({
  BASE_POINTS: 500,
  MAX_COMBO: 5,
  COMBO_WINDOW_MS: 3000,
  WRONG_TAP_PENALTY: 200,
  SPAM_TAPS: 4,
  SPAM_WINDOW_MS: 2000,
  SPAM_LOCK_MS: 3000,
  PAR_SECONDS: 90,
  TIME_BONUS_PER_SECOND: 80,
  HINT_BONUS_POINTS: 1000, // per hint you did not use
});

/**
 * @typedef {object} Run
 * @property {string[]} targets
 * @property {string[]} found
 * @property {number} score
 * @property {number} combo
 * @property {number|null} lastFindAt
 * @property {number[]} wrongTapTimes
 * @property {number} lockedUntil
 * @property {number} startedAt
 */

/** @param {string[]} targetIds @param {number} now @returns {Run} */
export function createRun(targetIds, now) {
  return {
    targets: [...targetIds],
    found: [],
    score: 0,
    combo: 0,
    lastFindAt: null,
    wrongTapTimes: [],
    lockedUntil: 0,
    startedAt: now,
  };
}

/** @param {Run} run @param {number} now @returns {boolean} */
export function isLocked(run, now) {
  return now < run.lockedUntil;
}

/** @param {Run} run @param {string} id @param {number} now @returns {Run} */
export function applyFind(run, id, now) {
  if (isLocked(run, now) || !run.targets.includes(id) || run.found.includes(id)) return run;
  const inWindow = run.lastFindAt !== null && now - run.lastFindAt <= SCORING.COMBO_WINDOW_MS;
  const combo = inWindow ? Math.min(run.combo + 1, SCORING.MAX_COMBO) : 1;
  return {
    ...run,
    found: [...run.found, id],
    combo,
    score: run.score + SCORING.BASE_POINTS * combo,
    lastFindAt: now,
  };
}

/**
 * @param {Run} run @param {number} now
 * @param {{ relaxed?: boolean }} [options] relaxed: no penalty and no lock (only the combo resets)
 * @returns {Run}
 */
export function applyWrongTap(run, now, options = {}) {
  if (isLocked(run, now)) return run;
  if (options.relaxed) return run.combo === 0 ? run : { ...run, combo: 0 };
  const recent = [...run.wrongTapTimes.filter((t) => now - t <= SCORING.SPAM_WINDOW_MS), now];
  const spamming = recent.length >= SCORING.SPAM_TAPS;
  return {
    ...run,
    score: Math.max(0, run.score - SCORING.WRONG_TAP_PENALTY),
    combo: 0,
    wrongTapTimes: spamming ? [] : recent,
    lockedUntil: spamming ? now + SCORING.SPAM_LOCK_MS : run.lockedUntil,
  };
}

/** @param {Run} run @returns {boolean} */
export function isComplete(run) {
  return run.targets.every((id) => run.found.includes(id));
}

/** @param {Run} run @param {number} now @returns {number} */
export function timeBonus(run, now) {
  const elapsedSeconds = Math.floor((now - run.startedAt) / 1000);
  return Math.max(0, SCORING.PAR_SECONDS - elapsedSeconds) * SCORING.TIME_BONUS_PER_SECOND;
}

/** Bonus for hints you did not need. @param {number} hintsLeft @returns {number} */
export function hintBonus(hintsLeft) {
  return Number.isFinite(hintsLeft) && hintsLeft > 0 ? hintsLeft * SCORING.HINT_BONUS_POINTS : 0;
}

/** @param {Run} run @param {number} now @param {number} [hintsLeft] @returns {number} */
export function finalScore(run, now, hintsLeft = 0) {
  return run.score + timeBonus(run, now) + hintBonus(hintsLeft);
}

/** @param {number} total @param {number[]} thresholds @returns {number} */
export function starsForTotal(total, thresholds) {
  return thresholds.filter((t) => total >= t).length;
}
