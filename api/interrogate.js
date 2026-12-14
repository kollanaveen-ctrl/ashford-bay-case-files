// POST /api/interrogate: a suspect answers a free question, reacts to presented evidence, or to a challenged
// inconsistency. Preset questions are answered from authored text without calling the model.
import { createAiHandler, questionHash } from './_lib/handler.js';
import { parseSuspectInput } from './_lib/input.js';
import { prepareSuspect, finalizeSuspect } from '../prototype/src/ai/pipeline.js';
import { suspectSystem, suspectUserMessage, SUSPECT_SCHEMA } from '../prototype/src/ai/prompts.js';

export const suspectSpec = {
  route: 'interrogate',
  skipReason: 'authored_preset',
  parse: parseSuspectInput,
  prepare: (input) => prepareSuspect(input.caseData, input),
  needsModel: (prep) => prep.needsModel,
  prompt: (prep) => ({
    system: suspectSystem(prep.suspect),
    user: suspectUserMessage({
      facts: prep.facts, presented: prep.presented,
      authoredReaction: prep.authored.kind === 'question' ? null : prep.authored.reply,
      question: prep.contradiction ? prep.contradiction.line : prep.question || null,
    }),
    schema: SUSPECT_SCHEMA,
    schemaName: 'suspect_reply',
  }),
  finalize: finalizeSuspect,
  cacheKey: (prep, input) => [
    input.caseData.id, prep.suspectId, input.evidenceId ?? '-', input.challenge ? 'c' : '-',
    prep.retrievedIds.join(','), input.progress.solved ? 's' : '-', questionHash(input.question),
  ].join('|'),
};

export default createAiHandler(suspectSpec);
