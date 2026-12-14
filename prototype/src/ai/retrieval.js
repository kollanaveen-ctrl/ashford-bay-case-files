// Lightweight, explainable lexical retrieval (the "R" in our RAG). Pure and deterministic.
// score = 3 x tag matches + 1 x keyword overlap with the observation + boosts for facts tied to the current task/evidence.
import { visibleFacts } from './kb.js';

const TAG_WEIGHT = 3;
const KEYWORD_WEIGHT = 1;
const SOURCE_BOOST = 1.5;
const TASK_UNLOCK_BOOST = 0.5;
const DEFAULT_LIMIT = 5;
const MAX_LIMIT = 8;

export const STOPWORDS = new Set(('a an and are as at be been but by can could did do does for from had has have he her his how i '
  + 'if in into is it its me my no not of on or our she so that the their them then there they this to was we were what '
  + 'when where which who why will with would you your about any just tell know think did does say said').split(' '));

/** Lower-case word tokens without stopwords. Single letters are kept only for "e" (the note's initial). */
export function tokenize(text) {
  return String(text ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t && !STOPWORDS.has(t) && (t.length > 1 || t === 'e'));
}

const stem = (t) => (t.length > 4 ? t.replace(/(ing|ed|es|s)$/, '') : t);

function scoreFact(fact, queryStems, opts) {
  const tags = new Set((fact.tags ?? []).map((t) => stem(t.toLowerCase())));
  const words = new Set(tokenize(fact.observation).map(stem));
  let tagHits = 0;
  let wordHits = 0;
  queryStems.forEach((q) => {
    if (tags.has(q)) tagHits += 1;
    else if (words.has(q)) wordHits += 1;
  });
  let boost = 0;
  if (opts.focus.includes(fact.source)) boost += SOURCE_BOOST;
  if (opts.taskId && (fact.source === opts.taskId || fact.unlock?.task === opts.taskId)) boost += TASK_UNLOCK_BOOST;
  return { score: tagHits * TAG_WEIGHT + wordHits * KEYWORD_WEIGHT + boost, tagHits, wordHits, boost };
}

/**
 * @param {object} caseData
 * @param {object} progress
 * @param {{ query?: string, speaker?: string, limit?: number, taskId?: string, focus?: string[] }} options
 *   focus = evidence/task ids the player is looking at right now (e.g. presented evidence, challenge sources)
 * @returns {{ fact: object, score: number, tagHits: number, wordHits: number, boost: number }[]}
 */
export function retrieveFacts(caseData, progress, options = {}) {
  const limit = Math.min(Math.max(1, Number(options.limit) || DEFAULT_LIMIT), MAX_LIMIT);
  const opts = { taskId: options.taskId ?? null, focus: Array.isArray(options.focus) ? options.focus : [] };
  const queryStems = [...new Set(tokenize(options.query).map(stem))];
  const candidates = visibleFacts(caseData, progress, options.speaker ?? 'rival');
  return candidates
    .map((fact, index) => ({ fact, index, ...scoreFact(fact, queryStems, opts) }))
    .sort((a, b) => b.score - a.score || b.index - a.index) // ties: most recently unlocked (later in the KB) first
    .slice(0, limit)
    .map(({ index, ...rest }) => rest);
}
