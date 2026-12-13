// Player experience points (XP), levels and police ranks.

/** Total XP needed to reach each level: index 0 = level 1. */
export const LEVEL_XP = Object.freeze([0, 40, 100, 180, 280, 400, 550, 750]);

export const RANKS = Object.freeze([
  'Rookie', 'Officer', 'Senior Officer', 'Sergeant', 'Inspector', 'Lieutenant', 'Captain', 'Chief Inspector',
]);

export const XP_PER_TASK = 10;
export const XP_PER_CHAPTER = 25;
export const XP_FOR_ARREST = 50;
const POINTS_PER_XP = 1000;

/** @param {number} xp @returns {number} 1-based level */
export function levelForXp(xp) {
  const safe = Number.isFinite(xp) ? xp : 0;
  let level = 1;
  LEVEL_XP.forEach((needed, i) => { if (safe >= needed) level = i + 1; });
  return level;
}

/** @returns {{ level: number, current: number, needed: number, pct: number }} progress inside the level */
export function xpProgress(xp) {
  const level = levelForXp(xp);
  if (level >= LEVEL_XP.length) return { level, current: 0, needed: 0, pct: 100 };
  const start = LEVEL_XP[level - 1];
  const needed = LEVEL_XP[level] - start;
  const current = Math.max(0, xp - start);
  return { level, current, needed, pct: Math.round((current / needed) * 100) };
}

/** @param {number} level @returns {string} */
export function rankForLevel(level) {
  return RANKS[Math.min(Math.max(level, 1), RANKS.length) - 1];
}

/** @param {number} score scene points @returns {number} XP earned */
export function xpForScene(score) {
  return Number.isFinite(score) && score > 0 ? Math.floor(score / POINTS_PER_XP) : 0;
}
