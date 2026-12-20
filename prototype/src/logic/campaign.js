// Read-only questions about the campaign: which cases are unlocked, case scores, ratings, skill names.
import { MAX_LIVES } from './state.js';

export const DEDUCTION_SCORE = 1000; // case-score points per rival challenge answered correctly
export const MAX_CASE_STARS = 5;

/** Friendly names for the reasoning skills a rival challenge trains. */
export const SKILL_NAMES = Object.freeze({
  observation_vs_inference: 'Telling what you saw from what you guessed',
  timeline: 'Putting events in the right order',
  access_vs_action: 'Having the chance is not the same as doing it',
  correlation: 'Two things together do not prove one caused the other',
  contradiction: 'Spotting statements that cannot both be true',
  chain_of_evidence: 'Linking each clue to the next',
  accusation: 'Backing an accusation with the right evidence',
});

/** @param {string} tag @returns {string} */
export const skillName = (tag) => SKILL_NAMES[tag] ?? 'Careful reasoning';

/**
 * A case is unlocked when it is the first in the order, or the case before it is solved.
 * Presenter mode (unlockAll) opens every case in the order.
 * @param {string[]} order @param {object} records @param {string} caseId
 * @param {{ unlockAll?: boolean }} [options]
 */
export function isCaseUnlocked(order, records, caseId, { unlockAll = false } = {}) {
  const i = order.indexOf(caseId);
  if (i < 0) return false;
  if (i === 0 || unlockAll) return true;
  return Boolean(records?.[order[i - 1]]?.solved);
}

/** The case after this one in the order, or null. */
export function nextCaseId(order, caseId) {
  const i = order.indexOf(caseId);
  return i >= 0 && i < order.length - 1 ? order[i + 1] : null;
}

/** Score of the active case: crime-scene totals plus rival deductions. */
export function caseScore(state) {
  const scenes = Object.values(state.sceneTotals ?? {}).reduce((a, b) => a + b, 0);
  return scenes + (state.progress?.deductions?.length ?? 0) * DEDUCTION_SCORE;
}

/** @returns {{ correct: number, wrong: number, pct: number|null }} rival-challenge accuracy for this case run */
export function deductionAccuracy(progress) {
  const correct = progress.deductions?.length ?? 0;
  const wrong = progress.mistakes?.length ?? 0;
  const total = correct + wrong;
  return { correct, wrong, pct: total ? Math.round((correct / total) * 100) : null };
}

/** 1-5 stars for a solved case: fewer wrong arrests and reasoning mistakes earn more stars. */
export function caseStars(progress) {
  const penalties = (progress.wrongArrests ?? 0) + (progress.mistakes?.length ?? 0);
  return Math.max(1, MAX_CASE_STARS - penalties);
}

/** Reasoning mistakes grouped by skill, most frequent first: [{ tag, name, count }]. */
export function mistakeSummary(mistakes = []) {
  const counts = mistakes.reduce((acc, tag) => ({ ...acc, [tag]: (acc[tag] ?? 0) + 1 }), {});
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([tag, count]) => ({ tag, name: skillName(tag), count }));
}

/** @param {number|null} ms @returns {string} e.g. "12:05" or "1:02:09" */
export function formatDuration(ms) {
  if (!Number.isFinite(ms) || ms < 0) return '—';
  const total = Math.floor(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}

export const livesLeft = (progress) => (Number.isInteger(progress?.lives) ? progress.lives : MAX_LIVES);
