// Shapes of the saved game state (version 3): global profile/resources, the ACTIVE case slot at the top level,
// parked case slots, per-case records, play statistics and one-off flags. Every factory returns a fresh object.

export const STATE_VERSION = 3;
export const MAX_ENERGY = 100;
export const MAX_LIVES = 3;
export const FIRST_CASE = 'case01';
export const MAX_SCENE_STATS = 10;

export function freshProgress() {
  return {
    doneTasks: [], evidence: [], traits: [], suspects: [], weapon: null, solved: false, wrongArrests: 0,
    lives: MAX_LIVES, failed: false, deductions: [], mistakes: [], startedAt: null,
  };
}

/** @param {string[]} [tips] partner tips already seen (they carry over between cases) */
export function freshMeta(tips = [], introSeen = false) {
  return { introSeen, epilogueSeen: false, completeSeen: false, tips: [...tips], chaptersSeen: [], chapterRewards: [] };
}

export function freshSlot(tips = [], introSeen = false) {
  return { progress: freshProgress(), sceneTotals: {}, meta: freshMeta(tips, introSeen) };
}

export function freshRecord() {
  return {
    solved: false, bestScore: 0, bestTimeMs: null, firstClearClaimed: false, plays: 0,
    chapterRewards: [], deductionRewards: [], last: null,
  };
}

export function freshStats() {
  return {
    scenes: [], hintsUsed: 0, wrongTaps: 0, deductionsCorrect: 0, deductionsWrong: 0, mistakesBySkill: {}, retries: 0,
  };
}

export function createInitialState(profile = { name: null, avatar: null, color: null }) {
  return {
    version: STATE_VERSION,
    profile,
    resources: { energy: MAX_ENERGY, stars: 0, coins: 0, xp: 0 },
    activeCase: FIRST_CASE,
    ...freshSlot(),
    caseSlots: {},
    records: {},
    stats: freshStats(),
    flags: { tutorialSeen: false },
  };
}

/** The active case's slot as a standalone object. */
export const slotOf = (state) => ({ progress: state.progress, sceneTotals: state.sceneTotals, meta: state.meta });

/** The record of a case (a fresh one when the case was never finished). */
export const recordOf = (state, caseId) => ({ ...freshRecord(), ...(state.records?.[caseId] ?? {}) });

/** Returns a new state with the given case's record patched. */
export function withRecord(state, caseId, patch) {
  return { ...state, records: { ...state.records, [caseId]: { ...recordOf(state, caseId), ...patch } } };
}

export const union = (list, extra = []) => [...list, ...extra.filter((x) => !list.includes(x))];

export const addResources = (resources, gains) => Object.entries(gains)
  .reduce((acc, [key, amount]) => ({ ...acc, [key]: (acc[key] ?? 0) + amount }), resources);
