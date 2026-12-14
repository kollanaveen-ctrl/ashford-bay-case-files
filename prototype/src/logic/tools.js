// Detective tools unlocked as case rewards (case.reward.unlock), and the pure data they show.
// timeline: every time-stamped fact the player has uncovered in the active case, in clock order.
// compare:  two pieces of collected evidence side by side, with the facts each one supports.
import { isFactVisible } from '../ai/kb.js';

const TIME_RE = /\b([01]?\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?\b/;

/** Tool ids the player has earned by solving cases. */
export function unlockedTools(cases, records = {}) {
  return Object.values(cases)
    .filter((c) => c?.reward?.unlock && records[c.id]?.solved)
    .map((c) => c.reward.unlock);
}

/** Minutes (seconds as a fraction) since midnight for the first time written in the text, or null. */
export function timeOf(text) {
  const m = TIME_RE.exec(String(text ?? ''));
  if (!m) return null;
  return Number(m[1]) * 60 + Number(m[2]) + (m[3] ? Number(m[3]) / 60 : 0);
}

/** Uncovered, time-stamped facts of the case, earliest first. */
export function timelineEntries(caseData, progress) {
  return (caseData.kb ?? [])
    .filter((f) => isFactVisible(f, progress))
    .map((f) => ({ id: f.id, minutes: timeOf(f.observation), text: f.observation, source: f.source }))
    .filter((e) => e.minutes !== null)
    .sort((a, b) => a.minutes - b.minutes || a.id.localeCompare(b.id));
}

/** Facts tied to one evidence id that the player has uncovered. */
export function factsForEvidence(caseData, progress, evidenceId) {
  return (caseData.kb ?? []).filter((f) => f.source === evidenceId && isFactVisible(f, progress));
}

/** Side-by-side comparison of two collected evidence ids; null if either is not collected or they are the same. */
export function compareEvidence(caseData, progress, a, b) {
  if (a === b || ![a, b].every((id) => progress.evidence.includes(id) && caseData.evidence[id])) return null;
  const side = (id) => ({ id, evidence: caseData.evidence[id], facts: factsForEvidence(caseData, progress, id) });
  const tagsOf = (s) => new Set(s.facts.flatMap((f) => f.tags ?? []));
  const left = side(a);
  const right = side(b);
  const rightTags = tagsOf(right);
  return { left, right, sharedTags: [...tagsOf(left)].filter((t) => rightTags.has(t)) };
}
