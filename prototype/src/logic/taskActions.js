// Reducer helpers for case steps: completing tasks, rival deductions, lives, and the accusation.
// Every function returns a NEW state, or the exact same state when the action is not allowed.
import { availableTasks, canAfford, canArrest, isKiller, isAccusationSupported } from './caseLogic.js';
import { XP_PER_TASK, XP_FOR_ARREST } from './progression.js';
import { addResources, recordOf, union, withRecord } from './state.js';
import { caseScore } from './campaign.js';

export const ARREST_REWARD_COINS = 500;
export const DEDUCTION_REWARD_COINS = 150;
export const DEDUCTION_REWARD_XP = 40;
export const ARREST_SKILL_TAG = 'accusation';

const isAvailable = (caseData, progress, taskId) => availableTasks(caseData, progress).some((t) => t.id === taskId);

/** Progress may move only while the case is open and not failed. */
const isPlayable = (progress) => !progress.failed && !progress.solved;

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

/** Pays the task's cost, applies its effects, and gives task XP (only until the case's first clear). */
function finishTask(state, task, env) {
  const cost = task.cost ?? {};
  const paid = Object.entries(cost).reduce((acc, [key, amount]) => ({ ...acc, [key]: acc[key] - amount }), state.resources);
  const firstRun = !recordOf(state, state.activeCase).firstClearClaimed;
  const progress = applyEffects(state.progress, task);
  return {
    ...state,
    resources: firstRun ? addResources(paid, { xp: XP_PER_TASK }) : paid,
    progress: { ...progress, startedAt: progress.startedAt ?? env.now() },
  };
}

export function completeTask(state, caseData, taskId, env) {
  const task = caseData.tasks.find((t) => t.id === taskId);
  if (!task || task.type === 'arrest' || task.type === 'deduction') return state;
  if (!isPlayable(state.progress) || !isAvailable(caseData, state.progress, taskId)) return state;
  if (!canAfford(state.resources, task.cost ?? {})) return state;
  return finishTask(state, task, env);
}

/** Takes one life; at zero the case is failed. */
export function loseLife(state) {
  const { progress } = state;
  if (!isPlayable(progress) || progress.lives <= 0) return state;
  const lives = progress.lives - 1;
  return { ...state, progress: { ...progress, lives, failed: lives === 0 } };
}

function recordMistake(state, tag) {
  const skill = typeof tag === 'string' && tag ? tag : 'unknown';
  const { stats } = state;
  const next = loseLife(state);
  return {
    ...next,
    progress: { ...next.progress, mistakes: [...next.progress.mistakes, skill] },
    stats: { ...stats, mistakesBySkill: { ...stats.mistakesBySkill, [skill]: (stats.mistakesBySkill[skill] ?? 0) + 1 } },
  };
}

function rewardDeduction(state, challengeId) {
  const record = recordOf(state, state.activeCase);
  if (record.deductionRewards.includes(challengeId)) return state;
  const paid = { ...state, resources: addResources(state.resources, { coins: DEDUCTION_REWARD_COINS, xp: DEDUCTION_REWARD_XP }) };
  return withRecord(paid, state.activeCase, { deductionRewards: [...record.deductionRewards, challengeId] });
}

function solvedForTask(caseData, progress, taskId) {
  const ids = new Set((caseData.challenges ?? []).filter((c) => c.taskId === taskId).map((c) => c.id));
  return progress.deductions.filter((id) => ids.has(id)).length;
}

function answerCorrect(state, caseData, task, challenge, env) {
  const progress = { ...state.progress, deductions: [...state.progress.deductions, challenge.id] };
  const stats = { ...state.stats, deductionsCorrect: state.stats.deductionsCorrect + 1 };
  const next = rewardDeduction({ ...state, progress, stats }, challenge.id);
  return solvedForTask(caseData, progress, task.id) >= (task.required ?? 1) ? finishTask(next, task, env) : next;
}

/** ANSWER_DEDUCTION {taskId, challengeId, correct, skillTag}: the model never decides `correct`, the UI does. */
export function answerDeduction(state, caseData, action, env) {
  const task = caseData.tasks.find((t) => t.id === action.taskId);
  const challenge = (caseData.challenges ?? []).find((c) => c.id === action.challengeId && c.taskId === action.taskId);
  if (!task || task.type !== 'deduction' || !challenge || typeof action.correct !== 'boolean') return state;
  if (!isPlayable(state.progress) || !isAvailable(caseData, state.progress, task.id)) return state;
  if (state.progress.deductions.includes(challenge.id) || !canAfford(state.resources, task.cost ?? {})) return state;
  if (action.correct) return answerCorrect(state, caseData, task, challenge, env);
  const wrong = recordMistake(state, challenge.skillTag ?? action.skillTag);
  return { ...wrong, stats: { ...wrong.stats, deductionsWrong: wrong.stats.deductionsWrong + 1 } };
}

function solveCase(state, caseData, arrestTask, env) {
  const now = env.now();
  const progress = { ...applyEffects(state.progress, arrestTask), solved: true };
  const record = recordOf(state, state.activeCase);
  const score = caseScore({ ...state, progress });
  const timeMs = Number.isFinite(progress.startedAt) ? Math.max(0, now - progress.startedAt) : null;
  const gains = record.firstClearClaimed ? { coins: 0, xp: 0 } : { coins: ARREST_REWARD_COINS, xp: XP_FOR_ARREST };
  const bestTimeMs = timeMs === null ? record.bestTimeMs : Math.min(timeMs, record.bestTimeMs ?? timeMs);
  const solved = { ...state, progress, resources: addResources(state.resources, gains) };
  return withRecord(solved, state.activeCase, {
    solved: true, firstClearClaimed: true, plays: record.plays + 1,
    bestScore: Math.max(record.bestScore, score), bestTimeMs,
    last: { score, timeMs, coins: gains.coins, xp: gains.xp, newBest: score > record.bestScore },
  });
}

/** ARREST {suspectId, evidenceIds}: right suspect AND supporting evidence solves it; anything else costs a life. */
export function arrest(state, caseData, action, env) {
  const { progress } = state;
  const arrestTask = caseData.tasks.find((t) => t.type === 'arrest');
  const { suspectId, evidenceIds } = action;
  if (!arrestTask || !isPlayable(progress) || !isAvailable(caseData, progress, arrestTask.id)) return state;
  if (!progress.suspects.includes(suspectId) || !canArrest(caseData, progress)) return state;
  if (!Array.isArray(evidenceIds) || !evidenceIds.every((id) => progress.evidence.includes(id))) return state;
  if (isKiller(caseData, suspectId) && isAccusationSupported(caseData, evidenceIds)) return solveCase(state, caseData, arrestTask, env);
  const wrong = loseLife(state);
  return { ...wrong, progress: { ...wrong.progress, wrongArrests: progress.wrongArrests + 1 } };
}
