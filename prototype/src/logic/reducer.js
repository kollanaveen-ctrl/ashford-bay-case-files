// The single place where saved game state changes. Every action returns a NEW state object;
// invalid actions return the exact same state so callers can detect "nothing happened".
import { starsForTotal } from './scoring.js';
import { xpForScene } from './progression.js';
import { validatePlayerName } from './text.js';
import { AVATARS, BADGE_COLORS } from '../data/team.js';
import { MAX_ENERGY, STATE_VERSION, createInitialState, addResources } from './state.js';
import { completeTask, answerDeduction, arrest, loseLife } from './taskActions.js';
import {
  CHAPTER_REWARD_COINS, selectCase, retryCheckpoint, restartCase, claimChapter, recordSceneStats, recordHint, seeFlag,
} from './campaignActions.js';

export { MAX_ENERGY, STATE_VERSION, createInitialState, CHAPTER_REWARD_COINS };
const COINS_PER_SCORE = 100; // 1 coin per 100 points
const MASTERY_STARS = 1; // replaying a fully starred scene still pays a star, so stars can never run out
const SEEN_KEYS = { intro: 'introSeen', epilogue: 'epilogueSeen', complete: 'completeSeen' };

function setProfile(state, { name, avatar, color }) {
  const checked = validatePlayerName(name);
  if (!checked.ok || !AVATARS.some((a) => a.id === avatar) || !BADGE_COLORS.includes(color)) return state;
  return { ...state, profile: { name: checked.value, avatar, color } };
}

function startScene(state, scenes, sceneId) {
  const scene = scenes[sceneId];
  if (!scene || state.resources.energy < scene.energyCost) return state;
  return { ...state, resources: { ...state.resources, energy: state.resources.energy - scene.energyCost } };
}

function sceneStars(scene, previous, total) {
  const thresholds = scene.starThresholds;
  const max = thresholds.length;
  const mastered = max > 0 && starsForTotal(previous, thresholds) === max;
  if (mastered) return total - previous >= thresholds[0] ? MASTERY_STARS : 0;
  return starsForTotal(total, thresholds) - starsForTotal(previous, thresholds);
}

function finishScene(state, scenes, sceneId, score) {
  const scene = scenes[sceneId];
  if (!scene || !Number.isFinite(score) || score < 0) return state;
  const previous = state.sceneTotals[sceneId] ?? 0;
  const total = previous + Math.round(score);
  return {
    ...state,
    sceneTotals: { ...state.sceneTotals, [sceneId]: total },
    resources: addResources(state.resources, {
      stars: sceneStars(scene, previous, total), coins: Math.floor(score / COINS_PER_SCORE), xp: xpForScene(score),
    }),
  };
}

function markSeen(state, key) {
  const field = SEEN_KEYS[key];
  if (!field || state.meta[field]) return state;
  return { ...state, meta: { ...state.meta, [field]: true } };
}

function addToMetaList(state, field, value, isValid) {
  if (!isValid || state.meta[field].includes(value)) return state;
  return { ...state, meta: { ...state.meta, [field]: [...state.meta[field], value] } };
}

/** Accepts a registry `{ case01: {...}, ... }` (null entries skipped) or a single case object. */
export function normalizeCases(casesOrSingleCase) {
  if (casesOrSingleCase && Array.isArray(casesOrSingleCase.tasks)) {
    return { [casesOrSingleCase.id ?? 'case01']: casesOrSingleCase };
  }
  return Object.fromEntries(Object.entries(casesOrSingleCase ?? {}).filter(([, c]) => c && Array.isArray(c.tasks)));
}

function caseAction(state, action, caseData, env) {
  switch (action.type) {
    case 'COMPLETE_TASK': return completeTask(state, caseData, action.taskId, env);
    case 'ANSWER_DEDUCTION': return answerDeduction(state, caseData, action, env);
    case 'ARREST': return arrest(state, caseData, action, env);
    case 'CLAIM_CHAPTER': return claimChapter(state, caseData, action.n);
    case 'SEE_CHAPTER': return addToMetaList(state, 'chaptersSeen', action.n, caseData.chapters.some((c) => c.n === action.n));
    default: return state;
  }
}

function globalAction(state, action, env) {
  switch (action.type) {
    case 'SET_PROFILE': return setProfile(state, action);
    case 'START_SCENE': return startScene(state, env.scenes, action.sceneId);
    case 'FINISH_SCENE': return finishScene(state, env.scenes, action.sceneId, action.score);
    case 'MARK_SEEN': return markSeen(state, action.key);
    case 'SEE_TIP': return addToMetaList(state, 'tips', action.tip, typeof action.tip === 'string');
    case 'RESET_TIPS': return { ...state, meta: { ...state.meta, tips: [] } };
    case 'REFILL_ENERGY': return { ...state, resources: { ...state.resources, energy: MAX_ENERGY } };
    case 'SELECT_CASE': return selectCase(state, env, action.caseId);
    case 'LOSE_LIFE': return loseLife(state);
    case 'RETRY_CHECKPOINT': return retryCheckpoint(state);
    case 'RESTART_CASE': return restartCase(state);
    case 'RECORD_SCENE_STATS': return recordSceneStats(state, env.scenes, action);
    case 'RECORD_HINT': return recordHint(state);
    case 'SEE_FLAG': return seeFlag(state, action.flag);
    case 'RESET': return createInitialState(state.profile);
    default: return state;
  }
}

const CASE_ACTIONS = new Set(['COMPLETE_TASK', 'ANSWER_DEDUCTION', 'ARREST', 'CLAIM_CHAPTER', 'SEE_CHAPTER']);

/**
 * @param {object} casesOrSingleCase registry keyed by case id, or one case object (older callers and tests)
 * @param {object} scenes every scene keyed by id
 * @param {{ order?: string[], now?: () => number }} [options] case order for unlocking; clock for case timing
 * @returns {(state: object, action: { type: string }) => object}
 */
export function createReducer(casesOrSingleCase, scenes, options = {}) {
  const cases = normalizeCases(casesOrSingleCase);
  const env = { cases, scenes, order: options.order ?? Object.keys(cases), now: options.now ?? Date.now, unlockAll: Boolean(options.unlockAll) };
  return function reducer(state, action) {
    if (!action || typeof action.type !== 'string') return state;
    if (!CASE_ACTIONS.has(action.type)) return globalAction(state, action, env);
    const caseData = cases[state.activeCase];
    return caseData ? caseAction(state, action, caseData, env) : state;
  };
}
