// Deterministic authored results: used when there is no network, no credentials, or the model output fails checks.
import { tokenize } from './retrieval.js';
import { unlockedPresets } from './kb.js';

const RIVAL_LINES = {
  observation_vs_inference: 'Before you get comfortable, Officer: what did you actually see, and what are you only assuming?',
  correlation: 'Two things match. Very tidy. Now tell me what that match is really worth.',
  chain_of_evidence: 'A case is a chain, Officer. Show me you can spot the missing link.',
  timeline: 'Times and places, Officer. Put them in order before you leap.',
  access_vs_action: 'Being able to do something is not the same as doing it. Prove you know the difference.',
  contradiction: 'Someone\'s story does not fit the evidence. Can you see where?',
};
const RETRY_LINE = 'Not quite. Let\'s come at the same idea from another angle.';
const DEFAULT_LINE = 'Let\'s test that reasoning of yours, Officer.';
export const NEED_EVIDENCE_LINE = 'There is not enough on the table yet. Collect more evidence, then come back to me.';
const DEFLECTION = 'I have told you what I know, Officer. Ask me something about that night.';
const MIN_OVERLAP = 1;

/** Rowan's authored line for a challenge (a different opener after a mistake). */
export function offlineRivalLine(challenge, { afterMistake = false } = {}) {
  if (!challenge) return NEED_EVIDENCE_LINE;
  if (afterMistake) return RETRY_LINE;
  return RIVAL_LINES[challenge.skillTag] ?? DEFAULT_LINE;
}

/** The authored challenge payload (status, ids, lines). */
export function offlineRival(challenge, retrievedIds = [], { afterMistake = false } = {}) {
  if (!challenge) {
    return { status: 'need_evidence', challengeId: null, rivalLine: NEED_EVIDENCE_LINE, question: '', sourceIds: [], skillTag: null };
  }
  return {
    status: 'challenge',
    challengeId: challenge.id,
    rivalLine: offlineRivalLine(challenge, { afterMistake }),
    question: challenge.prompt,
    sourceIds: challenge.sourceIds.filter((id) => retrievedIds.includes(id)),
    skillTag: challenge.skillTag,
  };
}

/** Rowan's authored reaction after an answer. */
export function offlineExplain(challenge, option) {
  return { line: option.why, sourceIds: [...challenge.sourceIds] };
}

/** Best-matching unlocked preset for a free-text question, or null. */
export function matchPreset(profile, progress, question) {
  const words = new Set(tokenize(question));
  if (!words.size) return null;
  const scored = unlockedPresets(profile, progress)
    .map((p, index) => ({ p, index, overlap: tokenize(`${p.q} ${p.answer}`).filter((t) => words.has(t)).length }))
    .filter((s) => s.overlap >= MIN_OVERLAP)
    .sort((a, b) => b.overlap - a.overlap || a.index - b.index);
  return scored[0]?.p ?? null;
}

/**
 * The authored suspect line for a request.
 * @returns {{ reply: string, emotion: string, kind: 'preset'|'evidence'|'contradiction'|'question' }}
 */
export function offlineSuspect(profile, progress, { preset, evidenceId, contradiction, question }) {
  if (contradiction) return { reply: contradiction.reply, emotion: 'defensive', kind: 'contradiction' };
  if (preset) return { reply: preset.answer, emotion: 'neutral', kind: 'preset' };
  if (evidenceId) {
    const reaction = profile?.evidenceReactions?.[evidenceId];
    return { reply: reaction ?? 'Never seen that before, Officer. It means nothing to me.', emotion: reaction ? 'nervous' : 'neutral', kind: 'evidence' };
  }
  const match = matchPreset(profile, progress, question);
  return { reply: match ? match.answer : (profile?.deflection ?? DEFLECTION), emotion: 'neutral', kind: 'question' };
}
