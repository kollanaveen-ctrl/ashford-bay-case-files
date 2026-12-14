// The shared AI pipeline (pure). Both the browser (offline mode) and the server (live mode) run the same steps:
//   prepare (adaptive profile + challenge shortlist + retrieval)  ->  model (server only)  ->  finalize (validate or fall back).
import { skillProfile } from './adaptive.js';
import { shortlist as shortlistOf } from './challenges.js';
import { retrieveFacts } from './retrieval.js';
import { factById, findChallenge, isFactVisible, unlockedPresets } from './kb.js';
import { validateRivalOutput, validateExplainOutput, validateSuspectOutput } from './validate.js';
import { offlineRival, offlineExplain, offlineSuspect } from './offline.js';

const MAX_FACTS = 8;

/** Adds the given fact ids (if visible) to the retrieved list, without duplicates. */
function withFacts(caseData, progress, retrieved, ids) {
  const have = new Set(retrieved.map((r) => r.fact.id));
  const extra = ids.map((id) => factById(caseData, id))
    .filter((f) => f && !have.has(f.id) && isFactVisible(f, progress) && have.add(f.id))
    .map((fact) => ({ fact, score: 0, tagHits: 0, wordHits: 0, boost: 0, pinned: true }));
  return [...retrieved, ...extra].slice(0, MAX_FACTS);
}

const idsOf = (facts) => facts.map((r) => r.fact.id);
const rivalProgress = (progress) => ({ ...progress, solved: false }); // Rowan never sees spoilers

/** Everything the rival needs before (optionally) asking a model. */
export function prepareRival(caseData, { taskId, progress = {}, stats = {}, exclude = [], question = '' }) {
  const safe = rivalProgress(progress);
  const profile = skillProfile(stats, safe);
  const list = shortlistOf(caseData, taskId, safe, profile, { exclude });
  const sourceIds = [...new Set(list.flatMap((c) => c.sourceIds))];
  const focus = [taskId, ...sourceIds.map((id) => factById(caseData, id)?.source).filter(Boolean)];
  const query = [question, ...list.map((c) => c.prompt)].join(' ');
  const retrieved = retrieveFacts(caseData, safe, { query, speaker: 'rival', taskId, focus, limit: 5 });
  const facts = withFacts(caseData, safe, retrieved, sourceIds);
  return { kind: 'rival', caseData, taskId, progress: safe, profile, shortlist: list, facts, retrievedIds: idsOf(facts), afterMistake: exclude.length > 0 };
}

/** Builds the final rival payload from validated model JSON, or from authored data when `json` is null/invalid. */
export function finalizeRival(prep, json) {
  const eligibleIds = prep.shortlist.map((c) => c.id);
  const checked = json === null ? null
    : validateRivalOutput(json, { eligibleIds, retrievedIds: prep.retrievedIds, caseData: prep.caseData, progress: prep.progress });
  const offline = offlineRival(prep.shortlist[0] ?? null, prep.retrievedIds, { afterMistake: prep.afterMistake });
  const value = checked?.ok ? checked.value : offline;
  const challenge = prep.shortlist.find((c) => c.id === value.challengeId) ?? null;
  return {
    ok: Boolean(checked?.ok),
    validation: checked ? { ok: checked.ok, errors: checked.errors } : { ok: true, errors: [] },
    payload: { ...value, skillTag: challenge?.skillTag ?? value.skillTag, profile: { tier: prep.profile.tier, weakSkills: prep.profile.weakSkills } },
  };
}

/** Rowan's reaction after the player answers. Correctness always comes from game data. */
export function prepareExplain(caseData, { taskId, challengeId, optionId, progress = {}, question = '' }) {
  const challenge = findChallenge(caseData, challengeId);
  if (!challenge || challenge.taskId !== taskId) return null;
  const option = challenge.options.find((o) => o.id === optionId);
  if (!option) return null;
  const safe = rivalProgress(progress);
  const focus = challenge.sourceIds.map((id) => factById(caseData, id)?.source).filter(Boolean);
  const retrieved = retrieveFacts(caseData, safe, { query: `${challenge.prompt} ${option.text}`, speaker: 'rival', taskId, focus, limit: 4 });
  const facts = withFacts(caseData, safe, retrieved, challenge.sourceIds);
  return { kind: 'explain', caseData, taskId, progress: safe, challenge, option, question, facts, retrievedIds: idsOf(facts) };
}

export function finalizeExplain(prep, json) {
  const checked = json === null ? null
    : validateExplainOutput(json, { retrievedIds: prep.retrievedIds, caseData: prep.caseData, progress: prep.progress });
  const value = checked?.ok ? checked.value : offlineExplain(prep.challenge, prep.option);
  return {
    ok: Boolean(checked?.ok),
    validation: checked ? { ok: checked.ok, errors: checked.errors } : { ok: true, errors: [] },
    payload: { ...value, challengeId: prep.challenge.id, optionId: prep.option.id, correct: prep.option.correct, explanation: prep.challenge.explanation },
  };
}

function contradictionFor(profile, progress, evidenceId) {
  const c = profile?.contradictions?.[evidenceId];
  if (!c) return null;
  const done = Array.isArray(progress.doneTasks) ? progress.doneTasks : [];
  return (c.requires ?? []).every((t) => done.includes(t)) ? c : null;
}

/** Everything a suspect reply needs. Returns null when the request does not fit the case. */
export function prepareSuspect(caseData, { suspectId, progress = {}, presetId, evidenceId, question = '', challenge = false }) {
  const suspect = caseData?.suspects?.[suspectId];
  const profile = caseData?.interrogation?.[suspectId];
  if (!suspect || !profile) return null;
  const preset = presetId ? unlockedPresets(profile, progress).find((p) => p.id === presetId) ?? null : null;
  if (presetId && !preset) return null;
  const hasEvidence = evidenceId && (progress.evidence ?? []).includes(evidenceId) && caseData.evidence[evidenceId];
  if (evidenceId && !hasEvidence) return null;
  const contradiction = challenge && evidenceId ? contradictionFor(profile, progress, evidenceId) : null;
  if (challenge && !contradiction) return null;
  const presented = hasEvidence ? caseData.evidence[evidenceId] : null;
  const query = [question, preset?.q, presented?.name, presented?.about].filter(Boolean).join(' ');
  const retrieved = retrieveFacts(caseData, progress, { query, speaker: suspectId, focus: evidenceId ? [evidenceId] : [], limit: 4 });
  const facts = withFacts(caseData, progress, retrieved, contradiction?.factIds ?? []);
  const authored = offlineSuspect(profile, progress, { preset, evidenceId: hasEvidence ? evidenceId : null, contradiction, question });
  return {
    kind: 'suspect', caseData, suspectId, suspect, profile, progress, preset, presented, contradiction, question,
    facts, retrievedIds: idsOf(facts), authored, needsModel: !preset,
  };
}

export function finalizeSuspect(prep, json) {
  const checked = json === null ? null
    : validateSuspectOutput(json, { retrievedIds: prep.retrievedIds, caseData: prep.caseData, progress: prep.progress });
  const value = checked?.ok ? checked.value : { reply: prep.authored.reply, emotion: prep.authored.emotion, sourceIds: [] };
  const isReaction = prep.authored.kind === 'evidence' || prep.authored.kind === 'contradiction';
  return {
    ok: Boolean(checked?.ok),
    validation: checked ? { ok: checked.ok, errors: checked.errors } : { ok: true, errors: [] },
    payload: {
      ...value, suspectId: prep.suspectId, kind: prep.authored.kind,
      authoredReaction: isReaction ? prep.authored.reply : null,
      challengeLine: prep.contradiction?.line ?? null,
    },
  };
}

/** The response envelope every AI call returns (contract §4). */
export function envelope(prep, finalized, { source, model = null, latencyMs = 0, fallbackReason = null, debug = null }) {
  return {
    ...finalized.payload,
    source,
    model,
    latencyMs,
    retrievedIds: prep ? prep.retrievedIds : [],
    retrieved: prep ? prep.facts.map((r) => ({ id: r.fact.id, score: Math.round(r.score * 10) / 10 })) : [],
    validation: finalized.validation,
    fallbackReason,
    ...(debug ? { debug } : {}),
  };
}

/** Runs a whole request without any model: the deterministic offline answer. */
export function offlineResult(prep, fallbackReason, latencyMs = 0) {
  const finalize = { rival: finalizeRival, explain: finalizeExplain, suspect: finalizeSuspect }[prep.kind];
  return envelope(prep, finalize(prep, null), { source: 'offline', fallbackReason, latencyMs });
}
