// Push subscriptions and taunts in the database, plus taunt generation (AI with an authored fallback).
// Stored per subscription: its push endpoint and the case it follows. No names, emails or IP addresses.
import { createHash } from 'node:crypto';
import { callModel } from './model.js';
import { TAUNT_SYSTEM, TAUNT_SCHEMA, TAUNT_TITLE, tauntUserMessage, validateTaunt, authoredTaunt } from '../../prototype/src/ai/taunt.js';
import { CASES } from '../../prototype/src/data/cases.js';

export const SUB_TTL_SEC = 90 * 24 * 60 * 60;
export const LAST_TTL_SEC = 6 * 60 * 60;
export const SUBS_SET = 'push:subs';

export const subId = (endpoint) => createHash('sha256').update(endpoint).digest('hex').slice(0, 32);
export const subKey = (id) => `push:sub:${id}`;
export const lastKey = (id) => `push:last:${id}`;
export const caseOrFirst = (caseId) => (typeof caseId === 'string' && Object.hasOwn(CASES, caseId) ? CASES[caseId] : CASES.case01);
export const MAX_SUBSCRIPTIONS = 500;
// A taunt is not interactive (it arrives as a notification), so free models get more room to think before answering:
// with the default 1,000 tokens they sometimes spent everything on reasoning and returned an empty reply.
export const TAUNT_MAX_TOKENS = 2500;
export const TAUNT_TIMEOUT_MS = 25000;

/**
 * Rowan's taunt for a case: a validated model line, or an authored one.
 * @returns {Promise<{ title: string, body: string, source: 'live'|'offline', model: string|null, latencyMs: number,
 *   fallbackReason: string|null, usage: object|null }>}
 */
export async function makeTaunt(caseData, { env = {}, headers = {}, fetchImpl = globalThis.fetch, rng = Math.random } = {}) {
  const offline = (fallbackReason, extra = {}) => ({
    title: TAUNT_TITLE, body: authoredTaunt(caseData, rng), source: 'offline', model: null, latencyMs: 0, usage: null, fallbackReason, ...extra,
  });
  const call = await callModel(
    { system: TAUNT_SYSTEM, user: tauntUserMessage(caseData), schema: TAUNT_SCHEMA, schemaName: 'rowan_taunt', maxTokens: TAUNT_MAX_TOKENS },
    { env, headers, fetchImpl, timeoutMs: TAUNT_TIMEOUT_MS },
  );
  if (!call.ok) return offline(call.reason, { model: call.model ?? null, latencyMs: call.latencyMs ?? 0 });
  const checked = validateTaunt(call.json, caseData);
  if (!checked.ok) return offline('validation_failed', { model: call.model, latencyMs: call.latencyMs, usage: call.usage ?? null });
  return { title: TAUNT_TITLE, body: checked.line, source: 'live', model: call.model, latencyMs: call.latencyMs, usage: call.usage ?? null, fallbackReason: null };
}

/** Saves the taunt the service worker will show for this subscription. */
export function saveLastCommands(id, taunt) {
  return [['SET', lastKey(id), JSON.stringify({ title: taunt.title, body: taunt.body }), 'EX', LAST_TTL_SEC]];
}

export function forgetCommands(id) {
  return [['DEL', subKey(id)], ['DEL', lastKey(id)], ['SREM', SUBS_SET, id]];
}
