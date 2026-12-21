// Browser client for the AI endpoints. Never throws and never blocks the game: any failure (no server, timeout,
// bad response) returns the deterministic offline result computed locally with the same pure pipeline.
import { prepareRival, prepareExplain, prepareSuspect, offlineResult } from './pipeline.js';
import { findChallenge } from './kb.js';

// Longer than the server's slowest model limit (13 s for free OpenRouter models), so the server's own fallback arrives first.
export const CLIENT_TIMEOUT_MS = 50000; // TEMP: Gemini latency test
const inFlight = new Map();

const ids = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);

/** Only the progress fields the server needs (no profile, no resources). */
export function slimProgress(progress = {}) {
  return {
    doneTasks: ids(progress.doneTasks), evidence: ids(progress.evidence), suspects: ids(progress.suspects),
    deductions: ids(progress.deductions), mistakes: ids(progress.mistakes),
    solved: Boolean(progress.solved), lives: Number.isFinite(progress.lives) ? progress.lives : 3,
  };
}

export function slimStats(stats = {}) {
  const s = stats ?? {};
  return {
    scenes: (Array.isArray(s.scenes) ? s.scenes.slice(-10) : []).map((x) => ({ wrongTaps: x?.wrongTaps ?? 0, hints: x?.hints ?? 0 })),
    hintsUsed: s.hintsUsed ?? 0, wrongTaps: s.wrongTaps ?? 0, deductionsCorrect: s.deductionsCorrect ?? 0,
    deductionsWrong: s.deductionsWrong ?? 0, mistakesBySkill: { ...(s.mistakesBySkill ?? {}) }, retries: s.retries ?? 0,
  };
}

async function postJson(url, body, { fetchImpl, timeoutMs }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const started = Date.now();
  try {
    const response = await fetchImpl(url, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: controller.signal,
    });
    if (!response.ok) return { error: [404, 405].includes(response.status) ? 'no_server' : `http_${response.status}`, latencyMs: Date.now() - started };
    return { data: await response.json(), latencyMs: Date.now() - started };
  } catch (error) {
    return { error: error?.name === 'AbortError' ? 'timeout' : 'network_error', latencyMs: Date.now() - started };
  } finally {
    clearTimeout(timer);
  }
}

/** De-duplicates identical requests that are still running. */
function once(key, run) {
  if (inFlight.has(key)) return inFlight.get(key);
  const promise = run().finally(() => inFlight.delete(key));
  inFlight.set(key, promise);
  return promise;
}

const isEnvelope = (d) => d && typeof d === 'object' && (d.source === 'live' || d.source === 'offline') && d.validation;

async function call(url, body, prep, accept, options = {}) {
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  if (typeof fetchImpl !== 'function') return offlineResult(prep, 'no_fetch');
  const key = `${url}:${JSON.stringify(body)}`;
  return once(key, async () => {
    const { data, error, latencyMs } = await postJson(url, body, { fetchImpl, timeoutMs: options.timeoutMs ?? CLIENT_TIMEOUT_MS });
    if (error) return offlineResult(prep, error, latencyMs);
    if (!isEnvelope(data) || !accept(data)) return offlineResult(prep, 'bad_response', latencyMs);
    return { ...data, latencyMs: data.latencyMs || latencyMs };
  });
}

/**
 * Asks Rowan for a deduction challenge. The returned `challenge` (with the authored options) always comes from the
 * local case data; the server only says which one.
 */
export async function askRival({ caseData, taskId, progress, stats, exclude = [], question = '', debug = false }, options = {}) {
  const prep = prepareRival(caseData, { taskId, progress, stats, exclude, question });
  const eligible = prep.shortlist.map((c) => c.id);
  const body = { caseId: caseData.id, taskId, progress: slimProgress(progress), stats: slimStats(stats), exclude: ids(exclude), question, debug };
  const accept = (d) => (d.status === 'need_evidence' && !eligible.length) || eligible.includes(d.challengeId);
  const result = await call('/api/rival', body, prep, accept, options);
  return { ...result, challenge: findChallenge(caseData, result.challengeId) };
}

/** Rowan's reaction after an answer (correctness is computed from game data, not by the model). */
export async function askRivalExplain({ caseData, taskId, progress, challengeId, optionId }, options = {}) {
  const prep = prepareExplain(caseData, { taskId, challengeId, optionId, progress });
  if (!prep) return null;
  const body = { mode: 'explain', caseId: caseData.id, taskId, progress: slimProgress(progress), challengeId, optionId };
  return call('/api/rival', body, prep, (d) => d.challengeId === challengeId && typeof d.line === 'string', options);
}

/** A suspect's answer to a preset question, a free question, presented evidence, or a challenged inconsistency. */
export async function askSuspect({ caseData, suspectId, progress, presetId, evidenceId, question = '', challenge = false, debug = false }, options = {}) {
  const prep = prepareSuspect(caseData, { suspectId, progress, presetId, evidenceId, question, challenge });
  if (!prep) return null;
  if (!prep.needsModel) return offlineResult(prep, 'authored_preset');
  const body = { caseId: caseData.id, suspectId, progress: slimProgress(progress), presetId, evidenceId, question, challenge, debug };
  return call('/api/interrogate', body, prep, (d) => d.suspectId === suspectId && typeof d.reply === 'string', options);
}
