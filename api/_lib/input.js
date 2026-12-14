// Strict validation of request bodies. Every id must exist in the server's own copy of the case data,
// so a client cannot inject facts, evidence or challenges that are not in the game.
import { CASES } from '../../prototype/src/data/cases.js';
import { SKILL_TAGS } from '../../prototype/src/ai/kb.js';

export const MAX_QUESTION = 160;
const MAX_LIST = 64;
const MAX_SCENES = 10;
const MAX_COUNT = 10_000;

// eslint-disable-next-line no-control-regex
const CONTROL_RE = /[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f]/g;

/** Removes control/invisible characters and angle brackets, collapses whitespace. */
export function cleanText(text) {
  return String(text ?? '').replace(CONTROL_RE, ' ').replace(/[<>]/g, ' ').replace(/\s+/g, ' ').trim();
}

const count = (v) => (Number.isFinite(v) ? Math.min(Math.max(Math.round(v), 0), MAX_COUNT) : 0);

function idList(value, allowed, field, errors) {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > MAX_LIST) { errors.push(`${field}: must be a short array`); return []; }
  const bad = value.filter((id) => typeof id !== 'string' || !allowed.has(id));
  if (bad.length) errors.push(`${field}: unknown ids`);
  return [...new Set(value.filter((id) => typeof id === 'string' && allowed.has(id)))];
}

function readProgress(raw, caseData, errors) {
  const p = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  if (raw !== undefined && p !== raw) errors.push('progress: must be an object');
  return {
    doneTasks: idList(p.doneTasks, new Set(caseData.tasks.map((t) => t.id)), 'progress.doneTasks', errors),
    evidence: idList(p.evidence, new Set(Object.keys(caseData.evidence ?? {})), 'progress.evidence', errors),
    suspects: idList(p.suspects, new Set(Object.keys(caseData.suspects ?? {})), 'progress.suspects', errors),
    deductions: idList(p.deductions, new Set((caseData.challenges ?? []).map((c) => c.id)), 'progress.deductions', errors),
    mistakes: Array.isArray(p.mistakes) ? p.mistakes.filter((t) => SKILL_TAGS.includes(t)).slice(0, MAX_LIST) : [],
    solved: p.solved === true,
    lives: Number.isFinite(p.lives) ? Math.min(Math.max(Math.round(p.lives), 0), 3) : 3,
  };
}

function readStats(raw) {
  const s = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const bySkill = s.mistakesBySkill && typeof s.mistakesBySkill === 'object' ? s.mistakesBySkill : {};
  return {
    scenes: (Array.isArray(s.scenes) ? s.scenes.slice(-MAX_SCENES) : [])
      .map((x) => ({ wrongTaps: count(x?.wrongTaps), hints: count(x?.hints) })),
    hintsUsed: count(s.hintsUsed), wrongTaps: count(s.wrongTaps),
    deductionsCorrect: count(s.deductionsCorrect), deductionsWrong: count(s.deductionsWrong),
    mistakesBySkill: Object.fromEntries(SKILL_TAGS.filter((t) => bySkill[t] !== undefined).map((t) => [t, count(bySkill[t])])),
    retries: count(s.retries),
  };
}

function readQuestion(raw, errors) {
  if (raw === undefined || raw === null) return '';
  if (typeof raw !== 'string') { errors.push('question: must be a string'); return ''; }
  const text = cleanText(raw);
  if (text.length > MAX_QUESTION) errors.push(`question: longer than ${MAX_QUESTION} characters`);
  return text.slice(0, MAX_QUESTION);
}

const done = (errors, value) => (errors.length ? { ok: false, errors } : { ok: true, value });

function caseOf(body, errors) {
  const caseData = typeof body.caseId === 'string' ? CASES[body.caseId] : null;
  if (!caseData) errors.push('caseId: unknown');
  return caseData;
}

/** Body of POST /api/rival (mode 'challenge' by default, or 'explain'). */
export function parseRivalInput(body) {
  const errors = [];
  const caseData = caseOf(body, errors);
  if (!caseData) return done(errors);
  const task = caseData.tasks.find((t) => t.id === body.taskId);
  if (!task || task.type !== 'deduction') errors.push('taskId: not a deduction task of this case');
  const mode = body.mode === undefined ? 'challenge' : body.mode;
  if (!['challenge', 'explain'].includes(mode)) errors.push('mode: unknown');
  const challengeIds = new Set((caseData.challenges ?? []).filter((c) => c.taskId === body.taskId).map((c) => c.id));
  const value = {
    caseData, mode, taskId: body.taskId,
    progress: readProgress(body.progress, caseData, errors),
    stats: readStats(body.stats),
    exclude: idList(body.exclude, challengeIds, 'exclude', errors),
    question: readQuestion(body.question, errors),
    debug: body.debug === true,
  };
  if (mode === 'explain') {
    if (!challengeIds.has(body.challengeId)) errors.push('challengeId: unknown');
    if (typeof body.optionId !== 'string' || body.optionId.length > 8) errors.push('optionId: invalid');
    Object.assign(value, { challengeId: body.challengeId, optionId: body.optionId });
  }
  return done(errors, value);
}

/** Body of POST /api/interrogate. */
export function parseSuspectInput(body) {
  const errors = [];
  const caseData = caseOf(body, errors);
  if (!caseData) return done(errors);
  const progress = readProgress(body.progress, caseData, errors);
  if (!caseData.interrogation?.[body.suspectId]) errors.push('suspectId: unknown');
  else if (!progress.suspects.includes(body.suspectId)) errors.push('suspectId: not discovered yet');
  if (body.evidenceId !== undefined && body.evidenceId !== null && !progress.evidence.includes(body.evidenceId)) {
    errors.push('evidenceId: not collected');
  }
  if (body.presetId !== undefined && body.presetId !== null && typeof body.presetId !== 'string') errors.push('presetId: invalid');
  return done(errors, {
    caseData, progress, suspectId: body.suspectId,
    presetId: body.presetId ?? null, evidenceId: body.evidenceId ?? null,
    question: readQuestion(body.question, errors), challenge: body.challenge === true, debug: body.debug === true,
  });
}
