// Reducer helpers for the campaign: switching cases, retry/restart, chapter rewards, statistics and flags.
// Every function returns a NEW state, or the exact same state when the action is not allowed.
import { isChapterComplete } from './caseLogic.js';
import { isCaseUnlocked } from './campaign.js';
import { XP_PER_CHAPTER } from './progression.js';
import {
  MAX_LIVES, MAX_SCENE_STATS, addResources, freshSlot, recordOf, slotOf, withRecord,
} from './state.js';

export const CHAPTER_REWARD_COINS = 200;
const FLAG_PATTERN = /^[A-Za-z0-9_]{1,40}$/;
const isCount = (n) => Number.isFinite(n) && n >= 0;

/** SELECT_CASE {caseId}: parks the active slot and loads (or starts) the chosen, unlocked case. */
export function selectCase(state, env, caseId) {
  if (caseId === state.activeCase || !env.cases[caseId]) return state;
  if (!isCaseUnlocked(env.order, state.records, caseId, { unlockAll: env.unlockAll })) return state;
  const { [caseId]: parked, ...others } = state.caseSlots;
  const slot = parked ?? freshSlot(state.meta.tips);
  return {
    ...state,
    activeCase: caseId,
    ...slot,
    meta: { ...slot.meta, tips: [...new Set([...slot.meta.tips, ...state.meta.tips])] },
    caseSlots: { ...others, [state.activeCase]: slotOf(state) },
  };
}

/** RETRY_CHECKPOINT: back to full lives with all evidence and finished steps kept. */
export function retryCheckpoint(state) {
  if (!state.progress.failed) return state;
  return {
    ...state,
    progress: { ...state.progress, lives: MAX_LIVES, failed: false },
    stats: { ...state.stats, retries: state.stats.retries + 1 },
  };
}

/** RESTART_CASE: a fresh run of the active case. Records (first clear, chapter and deduction rewards) stay. */
export function restartCase(state) {
  return {
    ...state,
    ...freshSlot(state.meta.tips, state.meta.introSeen),
    stats: { ...state.stats, retries: state.stats.retries + 1 },
  };
}

/** CLAIM_CHAPTER {n}: marks a finished chapter; coins and XP are paid only the first time ever for this case. */
export function claimChapter(state, caseData, n) {
  if (state.meta.chapterRewards.includes(n) || !isChapterComplete(caseData, state.progress, n)) return state;
  const marked = { ...state, meta: { ...state.meta, chapterRewards: [...state.meta.chapterRewards, n] } };
  const record = recordOf(state, state.activeCase);
  if (record.chapterRewards.includes(n)) return marked;
  const paid = { ...marked, resources: addResources(state.resources, { coins: CHAPTER_REWARD_COINS, xp: XP_PER_CHAPTER }) };
  return withRecord(paid, state.activeCase, { chapterRewards: [...record.chapterRewards, n] });
}

/** RECORD_SCENE_STATS {sceneId, ms, wrongTaps, hints}: keeps the last 10 runs and the wrong-tap total. */
export function recordSceneStats(state, scenes, { sceneId, ms, wrongTaps, hints }) {
  if (!scenes[sceneId] || ![ms, wrongTaps, hints].every(isCount)) return state;
  const entry = { sceneId, ms: Math.round(ms), wrongTaps: Math.round(wrongTaps), hints: Math.round(hints) };
  const recent = [...state.stats.scenes, entry].slice(-MAX_SCENE_STATS);
  return { ...state, stats: { ...state.stats, scenes: recent, wrongTaps: state.stats.wrongTaps + entry.wrongTaps } };
}

export function recordHint(state) {
  return { ...state, stats: { ...state.stats, hintsUsed: state.stats.hintsUsed + 1 } };
}

/** SEE_FLAG {flag}: remembers a one-off (e.g. tutorialSeen). */
export function seeFlag(state, flag) {
  if (typeof flag !== 'string' || !FLAG_PATTERN.test(flag) || state.flags[flag] === true) return state;
  return { ...state, flags: { ...state.flags, [flag]: true } };
}
