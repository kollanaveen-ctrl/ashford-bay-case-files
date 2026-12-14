// Adaptive difficulty from the player's history (pure). The tier picks the challenge level; weak skills pick the topic.

const HIGH_ACCURACY = 0.8;
const LOW_ACCURACY = 0.5;
const FEW_WRONG_TAPS = 2;
const MANY_WRONG_TAPS = 6;
const FEW_HINTS = 0.5;
const MANY_HINTS = 2;
const MANY_RETRIES = 2;
const HINT_LEVEL = { beginner: 2, standard: 1, advanced: 0 };

const num = (v) => (Number.isFinite(v) ? v : 0);
const average = (items, key) => (items.length ? items.reduce((sum, s) => sum + num(s[key]), 0) / items.length : null);

/** Each signal adds +1/+2 (strong play) or -1/-2 (struggling). */
function signals(stats, progress) {
  const scenes = Array.isArray(stats.scenes) ? stats.scenes.slice(-10) : [];
  const right = num(stats.deductionsCorrect);
  const wrong = num(stats.deductionsWrong);
  const answered = right + wrong;
  const accuracy = answered ? right / answered : null;
  const wrongTaps = average(scenes, 'wrongTaps');
  const hints = average(scenes, 'hints');
  const parts = [];
  if (accuracy !== null && answered >= 2 && accuracy >= HIGH_ACCURACY) parts.push(['accuracy', 2]);
  if (accuracy !== null && wrong >= 1 && accuracy < LOW_ACCURACY) parts.push(['accuracy', -2]);
  if (wrongTaps !== null && wrongTaps <= FEW_WRONG_TAPS) parts.push(['wrongTaps', 1]);
  if (wrongTaps !== null && wrongTaps >= MANY_WRONG_TAPS) parts.push(['wrongTaps', -1]);
  if (hints !== null && hints <= FEW_HINTS) parts.push(['hints', 1]);
  if (hints !== null && hints >= MANY_HINTS) parts.push(['hints', -1]);
  if (num(stats.retries) >= MANY_RETRIES) parts.push(['retries', -1]);
  if (Number.isFinite(progress.lives) && progress.lives <= 1) parts.push(['lives', -1]);
  return { parts, accuracy, wrongTaps, hints };
}

/** Skills ranked by how often the player got them wrong (ties: alphabetical, for stable tests). */
export function weakSkillsOf(stats = {}, progress = {}) {
  const fromProgress = (Array.isArray(progress.mistakes) ? progress.mistakes : [])
    .reduce((acc, tag) => ({ ...acc, [tag]: (acc[tag] ?? 0) + 1 }), {});
  const fromStats = stats.mistakesBySkill ?? {};
  const counts = [...new Set([...Object.keys(fromStats), ...Object.keys(fromProgress)])]
    .reduce((acc, tag) => ({ ...acc, [tag]: Math.max(num(fromStats[tag]), num(fromProgress[tag])) }), {});
  return Object.entries(counts)
    .filter(([, n]) => num(n) > 0)
    .sort(([a, x], [b, y]) => y - x || a.localeCompare(b))
    .map(([tag]) => tag);
}

/**
 * @param {object} [stats] state.stats
 * @param {object} [progress] state.progress
 * @returns {{ tier: 'beginner'|'standard'|'advanced', weakSkills: string[], hintLevel: number, score: number, signals: object }}
 */
export function skillProfile(stats = {}, progress = {}) {
  const safeStats = stats ?? {};
  const safeProgress = progress ?? {};
  const { parts, accuracy, wrongTaps, hints } = signals(safeStats, safeProgress);
  const score = parts.reduce((sum, [, v]) => sum + v, 0);
  const tier = score <= -2 ? 'beginner' : score >= 2 ? 'advanced' : 'standard';
  return {
    tier,
    weakSkills: weakSkillsOf(safeStats, safeProgress),
    hintLevel: HINT_LEVEL[tier],
    score,
    signals: { accuracy, wrongTaps, hints, parts: parts.map(([k, v]) => `${k}:${v > 0 ? '+' : ''}${v}`) },
  };
}

export const TIER_LEVEL = Object.freeze({ beginner: 1, standard: 2, advanced: 3 });

/**
 * Partner hints for one crime scene, adapted to the player: a struggling (beginner) player gets spare hints.
 * Spare hints never earn the unused-hint score bonus, so adapting can only help, never inflate a score.
 * @param {number} baseHints the partner's normal hint count
 * @param {{ hintLevel?: number }} [profile] result of skillProfile
 * @returns {{ total: number, bonus: number }}
 */
export function sceneHints(baseHints, profile = {}) {
  const base = Math.max(0, num(baseHints));
  const bonus = Math.max(0, num(profile?.hintLevel) - 1);
  return { total: base + bonus, bonus };
}

/** Unused hints that count toward the score: spare (adaptive) hints are spent first. */
export function scoredHintsLeft(hintsLeft, baseHints) {
  return Math.max(0, Math.min(num(hintsLeft), num(baseHints)));
}
