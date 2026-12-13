// The single place where saved game state changes. Every action returns a NEW state object;
// invalid actions return the exact same state so callers can detect "nothing happened".
import { availableTasks, canAfford, canArrest, isKiller, isChapterComplete } from './caseLogic.js';
import { starsForTotal } from './scoring.js';
import { xpForScene, XP_PER_TASK, XP_PER_CHAPTER, XP_FOR_ARREST } from './progression.js';
import { validatePlayerName } from './text.js';
import { AVATARS, BADGE_COLORS } from '../data/team.js';

export const MAX_ENERGY = 100;
export const STATE_VERSION = 2;
const COINS_PER_SCORE = 100; // 1 coin per 100 points
const ARREST_REWARD_COINS = 500;
export const CHAPTER_REWARD_COINS = 200;
const WRONG_ARREST_STAR_PENALTY = 1;
const SEEN_KEYS = { intro: 'introSeen', epilogue: 'epilogueSeen' };

export function createInitialState(profile = { name: null, avatar: null, color: null }) {
  return {
    version: STATE_VERSION,
    profile,
    resources: { energy: MAX_ENERGY, stars: 0, coins: 0, xp: 0 },
    progress: {
      doneTasks: [], evidence: [], traits: [], suspects: [], weapon: null, solved: false, wrongArrests: 0,
    },
    sceneTotals: {},
    meta: { introSeen: false, epilogueSeen: false, tips: [], chaptersSeen: [], chapterRewards: [] },
  };
}

const union = (list, extra = []) => [...list, ...extra.filter((x) => !list.includes(x))];
const addResources = (resources, gains) => Object.entries(gains)
  .reduce((acc, [key, amount]) => ({ ...acc, [key]: (acc[key] ?? 0) + amount }), resources);

function applyEffects(progress, task) {
  const effects = task.effects ?? {};
  return {
    ...progress,
    doneTasks: union(progress.doneTasks, [task.id]),
    evidence: union(progress.evidence, effects.evidence),
    suspects: union(progress.suspects, effects.suspects),
    traits: union(progress.traits, effects.traits),
    weapon: effects.weapon ?? progress.weapon,
  };
}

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

function finishScene(state, scenes, sceneId, score) {
  const scene = scenes[sceneId];
  if (!scene || !Number.isFinite(score) || score < 0) return state;
  const previous = state.sceneTotals[sceneId] ?? 0;
  const total = previous + Math.round(score);
  const newStars = starsForTotal(total, scene.starThresholds) - starsForTotal(previous, scene.starThresholds);
  return {
    ...state,
    sceneTotals: { ...state.sceneTotals, [sceneId]: total },
    resources: addResources(state.resources, {
      stars: newStars, coins: Math.floor(score / COINS_PER_SCORE), xp: xpForScene(score),
    }),
  };
}

function isAvailable(caseData, progress, taskId) {
  return availableTasks(caseData, progress).some((t) => t.id === taskId);
}

function completeTask(state, caseData, taskId) {
  const task = caseData.tasks.find((t) => t.id === taskId);
  if (!task || task.type === 'arrest' || !isAvailable(caseData, state.progress, taskId)) return state;
  const cost = task.cost ?? {};
  if (!canAfford(state.resources, cost)) return state;
  const paid = Object.entries(cost).reduce((acc, [key, amount]) => ({ ...acc, [key]: acc[key] - amount }), state.resources);
  return { ...state, resources: addResources(paid, { xp: XP_PER_TASK }), progress: applyEffects(state.progress, task) };
}

function arrest(state, caseData, suspectId) {
  const { progress, resources } = state;
  const arrestTask = caseData.tasks.find((t) => t.type === 'arrest');
  if (progress.solved || !arrestTask || !isAvailable(caseData, progress, arrestTask.id)) return state;
  if (!progress.suspects.includes(suspectId) || !canArrest(caseData, progress)) return state;
  if (isKiller(caseData, suspectId)) {
    return {
      ...state,
      resources: addResources(resources, { coins: ARREST_REWARD_COINS, xp: XP_FOR_ARREST }),
      progress: { ...applyEffects(progress, arrestTask), solved: true },
    };
  }
  return {
    ...state,
    resources: { ...resources, stars: Math.max(0, resources.stars - WRONG_ARREST_STAR_PENALTY) },
    progress: { ...progress, wrongArrests: progress.wrongArrests + 1 },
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

function claimChapter(state, caseData, n) {
  if (state.meta.chapterRewards.includes(n) || !isChapterComplete(caseData, state.progress, n)) return state;
  const claimed = addToMetaList(state, 'chapterRewards', n, true);
  return { ...claimed, resources: addResources(state.resources, { coins: CHAPTER_REWARD_COINS, xp: XP_PER_CHAPTER }) };
}

/** @returns {(state: object, action: { type: string }) => object} */
export function createReducer(caseData, scenes) {
  const isChapter = (n) => caseData.chapters.some((c) => c.n === n);
  return function reducer(state, action) {
    switch (action.type) {
      case 'SET_PROFILE': return setProfile(state, action);
      case 'START_SCENE': return startScene(state, scenes, action.sceneId);
      case 'FINISH_SCENE': return finishScene(state, scenes, action.sceneId, action.score);
      case 'COMPLETE_TASK': return completeTask(state, caseData, action.taskId);
      case 'ARREST': return arrest(state, caseData, action.suspectId);
      case 'MARK_SEEN': return markSeen(state, action.key);
      case 'SEE_TIP': return addToMetaList(state, 'tips', action.tip, typeof action.tip === 'string');
      case 'RESET_TIPS': return { ...state, meta: { ...state.meta, tips: [] } };
      case 'SEE_CHAPTER': return addToMetaList(state, 'chaptersSeen', action.n, isChapter(action.n));
      case 'CLAIM_CHAPTER': return claimChapter(state, caseData, action.n);
      case 'REFILL_ENERGY': return { ...state, resources: { ...state.resources, energy: MAX_ENERGY } };
      case 'RESET': return createInitialState(state.profile);
      default: return state;
    }
  };
}
