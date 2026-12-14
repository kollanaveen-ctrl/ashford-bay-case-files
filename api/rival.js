// POST /api/rival: Rowan Vale picks a deduction challenge (mode 'challenge') or reacts to an answer (mode 'explain').
// The server re-derives the shortlist and the retrieved facts from its own case data; the model may only choose
// a challenge id from the shortlist and write Rowan's line. Options and the correct answer come from game data.
import { createAiHandler, questionHash } from './_lib/handler.js';
import { parseRivalInput } from './_lib/input.js';
import { prepareRival, finalizeRival, prepareExplain, finalizeExplain } from '../prototype/src/ai/pipeline.js';
import {
  ROWAN_SYSTEM, ROWAN_EXPLAIN_SYSTEM, RIVAL_SCHEMA, EXPLAIN_SCHEMA, rivalUserMessage, explainUserMessage,
} from '../prototype/src/ai/prompts.js';

function prepare(input) {
  if (input.mode === 'explain') return prepareExplain(input.caseData, input);
  return prepareRival(input.caseData, input);
}

function prompt(prep, input) {
  if (prep.kind === 'explain') {
    return { system: ROWAN_EXPLAIN_SYSTEM, user: explainUserMessage(prep), schema: EXPLAIN_SCHEMA, schemaName: 'rowan_reaction' };
  }
  return {
    system: ROWAN_SYSTEM,
    user: rivalUserMessage({ caseData: prep.caseData, facts: prep.facts, shortlist: prep.shortlist, profile: prep.profile, question: input.question }),
    schema: RIVAL_SCHEMA,
    schemaName: 'rowan_challenge',
  };
}

function cacheKey(prep, input) {
  if (prep.kind === 'explain') return ['explain', input.caseData.id, prep.challenge.id, prep.option.id, prep.retrievedIds.join(',')].join('|');
  return [
    input.caseData.id, input.taskId, prep.shortlist.map((c) => c.id).join(','), prep.retrievedIds.join(','),
    prep.profile.tier, prep.profile.weakSkills.join(','), prep.afterMistake ? 'retry' : 'first', questionHash(input.question),
  ].join('|');
}

export const rivalSpec = {
  route: 'rival',
  skipReason: 'no_eligible_challenge',
  parse: parseRivalInput,
  prepare,
  needsModel: (prep) => prep.kind === 'explain' || prep.shortlist.length > 0,
  prompt,
  finalize: (prep, json) => (prep.kind === 'explain' ? finalizeExplain(prep, json) : finalizeRival(prep, json)),
  cacheKey,
};

export default createAiHandler(rivalSpec);
