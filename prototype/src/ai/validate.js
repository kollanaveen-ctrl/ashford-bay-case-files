// Strict checks on everything a model returns (pure). Anything that fails is replaced by authored content.
// The model never decides correctness, lives, score or unlocks; these checks keep its words inside the case file.
import { SKILL_TAGS, culpritNames, hiddenSuspectNames } from './kb.js';

export const LIMITS = Object.freeze({
  rivalLine: 260, question: 200, reply: 320, replySentences: 3, explainLine: 260, explainSentences: 2, sourceIds: 5,
});

const EMOTIONS = ['neutral', 'calm', 'annoyed', 'nervous', 'defensive', 'sad', 'surprised', 'angry'];
const URL_RE = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|io|ai|dev)\b)/i;
const MARKUP_RE = /[<>`*#]|\]\(|__|\{\{|\}\}/;
const GUILT_RE = [
  /\b(the\s+)?(killer|murderer|culprit)\s+(is|was)\b/i,
  /\bguilty\b/i,
  /\bconfess(ed|es|ion)?\b/i,
  /\bi\s+(killed|murdered|hit|struck)\b/i,
  /\bi\s+did\s+it\b/i,
  /\b(he|she|they)\s+(killed|murdered)\s+(tom|him)\b/i,
];

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/** Counts sentences ending in . ! or ? (a trailing fragment counts too). */
export function sentenceCount(text) {
  return String(text).split(/[.!?]+(?:\s+|$)/).map((s) => s.trim()).filter(Boolean).length;
}

/** Problems with player-visible text: links, markup, spoilers, names of suspects not met yet. */
export function textProblems(text, field, { caseData, progress = {} } = {}) {
  const errors = [];
  if (URL_RE.test(text)) errors.push(`${field}: contains a link`);
  if (MARKUP_RE.test(text)) errors.push(`${field}: contains markup`);
  if (!caseData || progress.solved) return errors;
  if (GUILT_RE.some((re) => re.test(text))) errors.push(`${field}: claims guilt before the case is solved`);
  const culprit = culpritNames(caseData).map(escapeRe).join('|');
  if (culprit && new RegExp(`\\b(${culprit})\\b[^.!?]{0,40}\\b(killed|murdered|did it|is the killer|attacked)\\b`, 'i').test(text)) {
    errors.push(`${field}: names the culprit`);
  }
  hiddenSuspectNames(caseData, progress).forEach((name) => {
    if (new RegExp(`\\b${escapeRe(name)}\\b`, 'i').test(text)) errors.push(`${field}: mentions an undiscovered suspect`);
  });
  (caseData.spoilerTerms ?? []).forEach((term) => {
    if (new RegExp(`\\b${escapeRe(term)}\\b`, 'i').test(text)) errors.push(`${field}: mentions a spoiler`);
  });
  return errors;
}

function checkString(json, field, max, ctx, { required = true, maxSentences = null } = {}) {
  const value = json[field];
  if (typeof value !== 'string') return required ? [`${field}: must be a string`] : [];
  const text = value.trim();
  if (required && !text) return [`${field}: is empty`];
  const errors = [];
  if (text.length > max) errors.push(`${field}: longer than ${max} characters`);
  if (maxSentences && sentenceCount(text) > maxSentences) errors.push(`${field}: more than ${maxSentences} sentences`);
  return [...errors, ...textProblems(text, field, ctx)];
}

function checkIds(json, allowed) {
  if (!Array.isArray(json.sourceIds)) return ['sourceIds: must be an array'];
  if (json.sourceIds.length > LIMITS.sourceIds) return ['sourceIds: too many'];
  const unknown = json.sourceIds.filter((id) => typeof id !== 'string' || !allowed.includes(id));
  return unknown.length ? [`sourceIds: not retrieved (${unknown.slice(0, 3).join(', ')})`] : [];
}

const result = (errors, value) => (errors.length ? { ok: false, value: null, errors } : { ok: true, value, errors: [] });

/**
 * @param {unknown} json parsed model output
 * @param {{ eligibleIds: string[], retrievedIds: string[], caseData?: object, progress?: object }} allowed
 */
export function validateRivalOutput(json, { eligibleIds = [], retrievedIds = [], caseData, progress } = {}) {
  if (!isPlainObject(json)) return result(['output: not an object']);
  const ctx = { caseData, progress };
  const errors = [];
  if (!['challenge', 'need_evidence'].includes(json.status)) errors.push('status: invalid');
  if (json.status === 'challenge' && !eligibleIds.includes(json.challengeId)) errors.push('challengeId: not in the shortlist');
  if (json.status === 'need_evidence' && eligibleIds.length) errors.push('status: need_evidence while challenges are available');
  if (json.skillTag !== undefined && json.skillTag !== null && !SKILL_TAGS.includes(json.skillTag)) errors.push('skillTag: unknown');
  errors.push(...checkString(json, 'rivalLine', LIMITS.rivalLine, ctx));
  errors.push(...checkString(json, 'question', LIMITS.question, ctx, { required: json.status === 'challenge' }));
  errors.push(...checkIds(json, retrievedIds));
  return result(errors, {
    status: json.status, challengeId: json.challengeId ?? null, rivalLine: String(json.rivalLine ?? '').trim(),
    question: String(json.question ?? '').trim(), sourceIds: json.sourceIds, skillTag: json.skillTag ?? null,
  });
}

/** Rowan's in-character reaction after the player answers. */
export function validateExplainOutput(json, { retrievedIds = [], caseData, progress } = {}) {
  if (!isPlainObject(json)) return result(['output: not an object']);
  const errors = [
    ...checkString(json, 'line', LIMITS.explainLine, { caseData, progress }, { maxSentences: LIMITS.explainSentences }),
    ...checkIds(json, retrievedIds),
  ];
  return result(errors, { line: String(json.line ?? '').trim(), sourceIds: json.sourceIds });
}

/** A suspect's reply: short, in character, never a confession before the case is solved. */
export function validateSuspectOutput(json, { retrievedIds = [], caseData, progress } = {}) {
  if (!isPlainObject(json)) return result(['output: not an object']);
  const errors = [
    ...checkString(json, 'reply', LIMITS.reply, { caseData, progress }, { maxSentences: LIMITS.replySentences }),
    ...checkIds(json, retrievedIds),
  ];
  if (json.emotion !== undefined && !EMOTIONS.includes(json.emotion)) errors.push('emotion: unknown');
  return result(errors, { reply: String(json.reply ?? '').trim(), sourceIds: json.sourceIds, emotion: json.emotion ?? 'neutral' });
}

export const SUSPECT_EMOTIONS = EMOTIONS;
