// Rowan Vale's push-notification taunts (pure). The model writes one short in-character line that invites the
// player back to a case. It only sees the case title and its public one-line teaser (what the case select screen
// shows), so it cannot spoil anything; the line is still validated like every other AI text, and an authored taunt
// replaces it on any failure.
import { textProblems } from './validate.js';

export const TAUNT_MAX = 140;
export const TAUNT_TITLE = 'Rowan Vale';

export const TAUNT_SYSTEM = [
  'You are Rowan Vale (pronouns: they/them), a rival investigator in the detective game Sherlock Holmes, set in the',
  'fictional harbour town of North Quay. Write ONE short push notification that teases the player, a police officer,',
  'into coming back to the case named in <case>.',
  'Rules:',
  '1. At most 140 characters, one or two short sentences, plain text only (no emoji, markdown, links or quotes).',
  '2. Use only what is in <case>. Never invent evidence, never name a suspect, never say who is guilty or hint at the solution.',
  '3. Sharp, witty and competitive, never rude. You may call the player "Officer".',
  'Return only the required JSON object.',
].join('\n');

export const TAUNT_SCHEMA = Object.freeze({
  type: 'object',
  properties: { line: { type: 'string' } },
  required: ['line'],
  additionalProperties: false,
});

/** The user message: only public facts about the case (its title and teaser). */
export function tauntUserMessage(caseData) {
  return `<case>\nTitle: ${caseData.title}\nTeaser: ${caseData.tagline ?? ''}\n</case>`;
}

/** @returns {{ ok: true, line: string } | { ok: false, errors: string[] }} */
export function validateTaunt(json, caseData) {
  const line = typeof json?.line === 'string' ? json.line.trim().replace(/^["']|["']$/g, '') : '';
  const errors = [];
  if (!line) errors.push('line: is empty');
  if (line.length > TAUNT_MAX) errors.push(`line: longer than ${TAUNT_MAX} characters`);
  // Validate as an unsolved case with nobody met yet: no guilt, no spoilers, no suspect names.
  errors.push(...textProblems(line, 'line', { caseData, progress: { solved: false, suspects: [] } }));
  if (/[\u{1F300}-\u{1FAFF}]/u.test(line)) errors.push('line: contains emoji');
  return errors.length ? { ok: false, errors } : { ok: true, line };
}

/** Authored taunts: used when there is no model, it fails, or its line does not pass validation. */
export function authoredTaunts(caseData) {
  const title = caseData.title;
  return [
    `Still working on ${title}, Officer? I'd hate to solve it before you.`,
    `The harbour's gone quiet. ${title} hasn't solved itself. Shall I?`,
    `Every clue in ${title} is right where you left it, Officer. So am I.`,
    `I've reread the evidence in ${title} twice tonight. Your move, Officer.`,
  ];
}

export function authoredTaunt(caseData, rng = Math.random) {
  const list = authoredTaunts(caseData);
  return list[Math.floor(rng() * list.length) % list.length];
}
