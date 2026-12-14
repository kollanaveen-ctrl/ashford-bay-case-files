// Read-only questions about a case: which tasks are open, chapter progress, arrest rules.

/** @param {{ doneTasks: string[] }} progress @param {string} id */
export function isTaskDone(progress, id) {
  return progress.doneTasks.includes(id);
}

/** Tasks that are not done yet and whose requirements are all done. */
export function availableTasks(caseData, progress) {
  return caseData.tasks.filter(
    (t) => !isTaskDone(progress, t.id) && t.requires.every((r) => isTaskDone(progress, r)),
  );
}

/** @returns {number} the lowest chapter that still has open tasks (or the last chapter) */
export function currentChapter(caseData, progress) {
  const open = caseData.tasks.filter((t) => !isTaskDone(progress, t.id));
  if (open.length === 0) return caseData.chapters[caseData.chapters.length - 1].n;
  return Math.min(...open.map((t) => t.chapter));
}

/** @returns {number} 0-100 */
export function chapterProgress(caseData, progress, chapter) {
  const tasks = caseData.tasks.filter((t) => t.chapter === chapter);
  if (tasks.length === 0) return 0;
  const done = tasks.filter((t) => isTaskDone(progress, t.id)).length;
  return Math.round((done / tasks.length) * 100);
}

/** @param {Record<string, number>} resources @param {Record<string, number>} [cost] */
export function canAfford(resources, cost = {}) {
  return Object.entries(cost ?? {}).every(([key, amount]) => (resources[key] ?? 0) >= amount);
}

/** Killer-profile traits this suspect has that the player already discovered. */
export function knownTraitsOf(caseData, progress, suspectId) {
  const suspect = caseData.suspects[suspectId];
  if (!suspect) return [];
  return suspect.traits.filter((t) => progress.traits.includes(t));
}

/** The arrest needs the key evidence, every culprit trait, and every rival deduction finished. */
export function canArrest(caseData, progress) {
  return progress.weapon === caseData.weaponId
    && caseData.killerTraits.every((t) => progress.traits.includes(t))
    && caseData.tasks.filter((t) => t.type === 'deduction').every((t) => isTaskDone(progress, t.id));
}

/** Evidence ids that may back an accusation (falls back to the key evidence when the case lists none). */
export function supportingEvidence(caseData) {
  return Array.isArray(caseData.arrestEvidence) && caseData.arrestEvidence.length ? caseData.arrestEvidence : [caseData.weaponId];
}

/** True when at least one evidence id is chosen and every chosen id supports the accusation. */
export function isAccusationSupported(caseData, evidenceIds) {
  const allowed = supportingEvidence(caseData);
  return Array.isArray(evidenceIds) && evidenceIds.length > 0 && evidenceIds.every((id) => allowed.includes(id));
}

/** Scene ids used by this case's tasks, in story order. */
export function caseSceneIds(caseData) {
  return [...new Set(caseData.tasks.filter((t) => t.type === 'scene').map((t) => t.sceneId))];
}

export function isKiller(caseData, suspectId) {
  return suspectId === caseData.killerId;
}

export function findTask(caseData, taskId) {
  const task = caseData.tasks.find((t) => t.id === taskId);
  if (!task) throw new Error(`Unknown task: ${taskId}`);
  return task;
}

/** Looks up a dialogue speaker among the main cast and the suspects. */
export function speakerOf(caseData, id) {
  const who = caseData.characters[id] ?? caseData.suspects[id];
  if (!who) throw new Error(`Unknown speaker: ${id}`);
  return who;
}

/** Scenes the player can replay: those whose first investigation is done. */
export function unlockedSceneIds(caseData, progress) {
  return caseData.tasks
    .filter((t) => t.type === 'scene' && isTaskDone(progress, t.id))
    .map((t) => t.sceneId);
}

export function isChapterComplete(caseData, progress, chapter) {
  const tasks = caseData.tasks.filter((t) => t.chapter === chapter);
  return tasks.length > 0 && tasks.every((t) => isTaskDone(progress, t.id));
}

/** The task the player should do next (the first open one), or null when the case is finished. */
export function nextStep(caseData, progress) {
  return availableTasks(caseData, progress)[0] ?? null;
}

/** Case notes: one line per finished task, in the order the player finished them. */
export function journal(caseData, progress) {
  return progress.doneTasks
    .map((id) => caseData.tasks.find((t) => t.id === id))
    .filter(Boolean)
    .map((t) => ({ taskId: t.id, chapter: t.chapter, text: t.journal }));
}

/**
 * The next story moment to show before the case file, or null when the player is free to play.
 * Order: create detective -> briefing -> case failed -> wrap up finished chapters -> open the current chapter
 * -> case complete summary (once) -> epilogue.
 * @returns {{ kind: 'profile'|'intro'|'failed'|'chapterEnd'|'chapterOpen'|'complete'|'epilogue', n?: number } | null}
 */
export function nextStoryBeat(caseData, state) {
  const { profile, progress, meta } = state;
  if (!profile.name) return { kind: 'profile' };
  if (!meta.introSeen) return { kind: 'intro' };
  if (progress.failed) return { kind: 'failed' };
  const unclaimed = caseData.chapters.find((c) => isChapterComplete(caseData, progress, c.n) && !meta.chapterRewards.includes(c.n));
  if (unclaimed) return { kind: 'chapterEnd', n: unclaimed.n };
  const current = currentChapter(caseData, progress);
  if (!isChapterComplete(caseData, progress, current) && !meta.chaptersSeen.includes(current)) return { kind: 'chapterOpen', n: current };
  if (progress.solved && !meta.completeSeen) return { kind: 'complete' };
  if (progress.solved && !meta.epilogueSeen) return { kind: 'epilogue' };
  return null;
}

/** Team members the player has met who can join a crime-scene search (they give hints). */
export function partnersUnlocked(team, progress) {
  return Object.entries(team)
    .filter(([, m]) => m.hints && (m.unlockTask === null || isTaskDone(progress, m.unlockTask)))
    .map(([id, m]) => ({ id, ...m }));
}
