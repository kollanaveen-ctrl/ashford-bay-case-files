// Picks Rowan's deduction challenges (pure, deterministic). The model may only choose from this shortlist,
// and the options and the correct answer always come from the authored game data.
import { factById, isFactVisible } from './kb.js';
import { TIER_LEVEL } from './adaptive.js';

const DEFAULT_SHORTLIST = 3;

function factsReady(caseData, challenge, progress) {
  return (challenge.requiresFacts ?? []).every((id) => {
    const f = factById(caseData, id);
    return f && isFactVisible(f, progress);
  });
}

function rankOf(challenge, index, profile) {
  const weak = profile?.weakSkills ?? [];
  const weakRank = weak.includes(challenge.skillTag) ? weak.indexOf(challenge.skillTag) : weak.length + 1;
  const target = TIER_LEVEL[profile?.tier] ?? TIER_LEVEL.standard;
  return [weakRank, Math.abs(challenge.level - target), index];
}

function compareRanks(a, b) {
  for (let i = 0; i < a.rank.length; i += 1) {
    if (a.rank[i] !== b.rank[i]) return a.rank[i] - b.rank[i];
  }
  return 0;
}

/**
 * Challenges the player can take now, best first: weak skills first, then closest to the tier's level,
 * then authored order. Solved ids are always excluded; `exclude` (e.g. just-failed ids) is dropped only
 * if it would leave nothing to play.
 * @returns {object[]}
 */
export function eligibleChallenges(caseData, taskId, progress = {}, profile = {}, { exclude = [] } = {}) {
  const solved = Array.isArray(progress.deductions) ? progress.deductions : [];
  const pool = (caseData?.challenges ?? [])
    .map((challenge, index) => ({ challenge, index }))
    .filter(({ challenge }) => challenge.taskId === taskId && challenge.caseId === caseData.id
      && !solved.includes(challenge.id) && factsReady(caseData, challenge, progress));
  const withoutExcluded = pool.filter(({ challenge }) => !exclude.includes(challenge.id));
  const chosen = withoutExcluded.length ? withoutExcluded : pool;
  return chosen
    .map((entry) => ({ ...entry, rank: rankOf(entry.challenge, entry.index, profile) }))
    .sort(compareRanks)
    .map(({ challenge }) => challenge);
}

/** The top `size` eligible challenges: what the model may pick from. */
export function shortlist(caseData, taskId, progress, profile, options = {}) {
  return eligibleChallenges(caseData, taskId, progress, profile, options).slice(0, options.size ?? DEFAULT_SHORTLIST);
}

/** The deterministic offline choice. */
export function pickFallback(caseData, taskId, progress, profile, options = {}) {
  return eligibleChallenges(caseData, taskId, progress, profile, options)[0] ?? null;
}
