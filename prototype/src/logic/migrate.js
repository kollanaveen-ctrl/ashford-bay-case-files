// Upgrades older saves to the current format so players keep their progress: v1 -> v2 -> v3.
import {
  FIRST_CASE, MAX_LIVES, freshRecord, freshStats, union,
} from './state.js';
import { caseScore } from './campaign.js';

/** Chapters the player already entered / finished, worked out from the tasks they have done. */
function playedChapters(caseData, doneTasks) {
  if (!caseData || !Array.isArray(doneTasks)) return { seen: [], finished: [] };
  const tasksOf = (n) => caseData.tasks.filter((t) => t.chapter === n);
  const seen = caseData.chapters.filter((c) => tasksOf(c.n).some((t) => doneTasks.includes(t.id))).map((c) => c.n);
  const finished = caseData.chapters.filter((c) => tasksOf(c.n).every((t) => doneTasks.includes(t.id))).map((c) => c.n);
  return { seen, finished };
}

function v1ToV2(data, caseData) {
  // They have already played: skip the intro, and the chapter cards and rewards for chapters they have passed.
  const { seen, finished } = playedChapters(caseData, data.progress?.doneTasks);
  return {
    ...data,
    version: 2,
    profile: { name: null, avatar: null, color: null },
    resources: { ...data.resources, xp: 0 },
    meta: { introSeen: true, epilogueSeen: Boolean(data.progress?.solved), tips: [], chaptersSeen: seen, chapterRewards: finished },
  };
}

/** A solved case counts every step as done, including steps added to the case after it was solved. */
function solvedDoneTasks(progress, caseData) {
  if (!progress?.solved || !caseData || !Array.isArray(progress.doneTasks)) return progress?.doneTasks;
  return union(progress.doneTasks, caseData.tasks.map((t) => t.id));
}

function v2ToV3(data, caseData) {
  const solved = data.progress?.solved === true;
  const chapterRewards = Array.isArray(data.meta?.chapterRewards) ? data.meta.chapterRewards : [];
  const progress = {
    ...data.progress,
    doneTasks: solvedDoneTasks(data.progress, caseData),
    lives: MAX_LIVES, failed: false, deductions: [], mistakes: [], startedAt: null,
  };
  const record = {
    ...freshRecord(),
    solved, firstClearClaimed: solved, plays: solved ? 1 : 0,
    bestScore: solved ? caseScore({ sceneTotals: data.sceneTotals, progress }) : 0,
    chapterRewards: [...chapterRewards],
  };
  return {
    ...data,
    version: 3,
    activeCase: FIRST_CASE,
    progress,
    meta: { ...data.meta, completeSeen: solved },
    caseSlots: {},
    records: { [FIRST_CASE]: record },
    stats: freshStats(),
    flags: { tutorialSeen: Boolean(data.meta?.introSeen) },
  };
}

/**
 * @param {unknown} data parsed save
 * @param {object} [firstCase] case 1 data (older saves were always case 1)
 * @returns {unknown} the save in the current format (or unchanged when it is not an old save)
 */
export function migrateState(data, firstCase) {
  if (!data || typeof data !== 'object') return data;
  const v2 = data.version === 1 ? v1ToV2(data, firstCase) : data;
  return v2.version === 2 ? v2ToV3(v2, firstCase) : v2;
}
