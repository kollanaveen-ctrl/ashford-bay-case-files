// Knowledge-base helpers shared by the browser and the server (pure, no DOM).
// A fact is visible to the AI only when the player has unlocked it, and spoiler facts stay hidden until the case is solved.

export const SKILL_TAGS = Object.freeze([
  'observation_vs_inference', 'timeline', 'access_vs_action', 'correlation', 'contradiction', 'chain_of_evidence',
]);

export const RIVAL_ID = 'rival';

const list = (value) => (Array.isArray(value) ? value : []);

/** True when the fact's unlock condition is met by this progress. */
export function isFactUnlocked(fact, progress = {}) {
  const unlock = fact.unlock;
  if (!unlock) return true;
  if (unlock.task) return list(progress.doneTasks).includes(unlock.task);
  if (unlock.evidence) return list(progress.evidence).includes(unlock.evidence);
  return false;
}

/** True when a fact may be shown to a model right now (unlocked, and not a spoiler unless solved). */
export function isFactVisible(fact, progress = {}) {
  if (fact.spoiler && !progress.solved) return false;
  return isFactUnlocked(fact, progress);
}

/** Facts of this case the speaker may voice, in knowledge-base order. */
export function visibleFacts(caseData, progress, speaker = RIVAL_ID) {
  return list(caseData?.kb).filter((f) => f.caseId === caseData.id
    && isFactVisible(f, progress)
    && (!speaker || list(f.characterIds).includes(speaker)));
}

export function factById(caseData, id) {
  return list(caseData?.kb).find((f) => f.id === id) ?? null;
}

/** Evidence objects behind these facts (fact.source that is an evidence id), without duplicates. */
export function evidenceForFacts(caseData, factIds) {
  const seen = new Set();
  return list(factIds)
    .map((id) => factById(caseData, id))
    .filter((f) => f && caseData.evidence?.[f.source] && !seen.has(f.source) && seen.add(f.source))
    .map((f) => ({ id: f.source, ...caseData.evidence[f.source] }));
}

export function findChallenge(caseData, challengeId) {
  return list(caseData?.challenges).find((c) => c.id === challengeId) ?? null;
}

/** Full, first and last names of suspects the player has NOT met yet (they must never be mentioned). */
export function hiddenSuspectNames(caseData, progress = {}) {
  const met = list(progress.suspects);
  return Object.entries(caseData?.suspects ?? {})
    .filter(([id]) => !met.includes(id))
    .flatMap(([, s]) => [s.name, ...String(s.name).split(/\s+/)])
    .filter((n) => n && n.length > 2);
}

/** Names of the culprit (full, first, last). */
export function culpritNames(caseData) {
  const killer = caseData?.suspects?.[caseData.killerId];
  if (!killer) return [];
  return [killer.name, ...String(killer.name).split(/\s+/)].filter((n) => n.length > 2);
}

/** Preset questions of a suspect profile that the player has unlocked. */
export function unlockedPresets(profile, progress = {}) {
  return list(profile?.presets).filter((p) => !p.unlock
    || (p.unlock.task && list(progress.doneTasks).includes(p.unlock.task))
    || (p.unlock.evidence && list(progress.evidence).includes(p.unlock.evidence)));
}
