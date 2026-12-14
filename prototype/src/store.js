// A tiny state store plus validation of saved progress loaded from localStorage.
import { STATE_VERSION, FIRST_CASE, MAX_LIVES, freshSlot } from './logic/state.js';
import { migrateState } from './logic/migrate.js';
import { normalizeCases } from './logic/reducer.js';
import { AVATARS, BADGE_COLORS } from './data/team.js';

export { migrateState };

export function createStore(reducer, initialState) {
  let state = initialState;
  const listeners = new Set();
  return {
    getState: () => state,
    dispatch(action) {
      const next = reducer(state, action);
      if (next !== state) {
        state = next;
        listeners.forEach((fn) => fn(state));
      }
      return state;
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}

const isObject = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v);
const isCount = (n) => Number.isFinite(n) && n >= 0;
const isStringList = (list) => Array.isArray(list) && list.every((x) => typeof x === 'string');
const isNullableString = (v) => v === null || typeof v === 'string';
const isNullableCount = (v) => v === null || isCount(v);
const isNumberList = (list) => Array.isArray(list) && list.every(Number.isInteger);
const isKnownOrNull = (value, list) => value === null || list.includes(value);

function isValidProgress(p) {
  return isObject(p)
    && ['doneTasks', 'evidence', 'traits', 'suspects', 'deductions', 'mistakes'].every((k) => isStringList(p[k]))
    && isNullableString(p.weapon) && typeof p.solved === 'boolean' && isCount(p.wrongArrests)
    && Number.isInteger(p.lives) && p.lives >= 0 && p.lives <= MAX_LIVES
    && typeof p.failed === 'boolean' && isNullableCount(p.startedAt);
}

function isValidMeta(meta) {
  return isObject(meta) && ['introSeen', 'epilogueSeen', 'completeSeen'].every((k) => typeof meta[k] === 'boolean')
    && isStringList(meta.tips) && isNumberList(meta.chaptersSeen) && isNumberList(meta.chapterRewards);
}

function isValidSlot(slot) {
  return isObject(slot) && isValidProgress(slot.progress) && isValidMeta(slot.meta)
    && isObject(slot.sceneTotals) && Object.values(slot.sceneTotals).every(isCount);
}

function isValidRecord(r) {
  return isObject(r) && typeof r.solved === 'boolean' && typeof r.firstClearClaimed === 'boolean'
    && isCount(r.bestScore) && isNullableCount(r.bestTimeMs) && isCount(r.plays)
    && isNumberList(r.chapterRewards) && isStringList(r.deductionRewards) && (r.last === null || isObject(r.last));
}

function isValidStats(s) {
  return isObject(s) && Array.isArray(s.scenes) && s.scenes.every(isObject)
    && ['hintsUsed', 'wrongTaps', 'deductionsCorrect', 'deductionsWrong', 'retries'].every((k) => isCount(s[k]))
    && isObject(s.mistakesBySkill) && Object.values(s.mistakesBySkill).every(isCount);
}

function isValidGlobal(data) {
  const { resources: r, profile, flags } = data;
  const resourcesOk = isObject(r) && ['energy', 'stars', 'coins', 'xp'].every((k) => isCount(r[k]));
  const profileOk = isObject(profile) && isNullableString(profile.name)
    && isKnownOrNull(profile.avatar, AVATARS.map((a) => a.id)) && isKnownOrNull(profile.color, BADGE_COLORS);
  const flagsOk = isObject(flags) && Object.values(flags).every((v) => typeof v === 'boolean');
  return resourcesOk && profileOk && flagsOk && typeof data.activeCase === 'string';
}

function isValidState(data) {
  if (!isObject(data) || data.version !== STATE_VERSION || !isValidGlobal(data)) return false;
  return isValidSlot(data) && isObject(data.caseSlots) && Object.values(data.caseSlots).every(isValidSlot)
    && isObject(data.records) && Object.values(data.records).every(isValidRecord) && isValidStats(data.stats);
}

/** Finds the first saved id in a slot that its case doesn't know (e.g. after content was renamed). */
function findUnknownId(progress, caseData) {
  const taskIds = new Set(caseData.tasks.map((t) => t.id));
  const checks = [
    ['task', progress.doneTasks, (id) => taskIds.has(id)],
    ['evidence', progress.evidence, (id) => id in caseData.evidence],
    ['trait', progress.traits, (id) => id in caseData.traits],
    ['suspect', progress.suspects, (id) => id in caseData.suspects],
    ['weapon', progress.weapon === null ? [] : [progress.weapon], (id) => id in caseData.evidence],
  ];
  for (const [kind, ids, known] of checks) {
    const bad = ids.find((id) => !known(id));
    if (bad !== undefined) return `${kind} "${bad}"`;
  }
  return null;
}

/** Checks the active slot and every parked slot against the case it belongs to (unknown cases are kept as-is). */
function findUnknownInSave(data, cases) {
  const slots = [[data.activeCase, data], ...Object.entries(data.caseSlots)];
  for (const [caseId, slot] of slots) {
    const unknown = cases[caseId] ? findUnknownId(slot.progress, cases[caseId]) : null;
    if (unknown) return `${unknown} in ${caseId}`;
  }
  return null;
}

/** A save whose active case is not available (e.g. content removed) parks that case and reopens case 1. */
function repairActiveCase(data, cases) {
  if (cases[data.activeCase] || !cases[FIRST_CASE]) return data;
  const { [FIRST_CASE]: saved, ...others } = data.caseSlots;
  const first = saved ?? freshSlot(data.meta.tips, true);
  const parked = { progress: data.progress, sceneTotals: data.sceneTotals, meta: data.meta };
  return { ...data, activeCase: FIRST_CASE, ...first, caseSlots: { ...others, [data.activeCase]: parked } };
}

/**
 * @param {string|null} raw text read from storage
 * @param {object} fallback state to use when there is no valid save
 * @param {object} [casesOrCase] case registry (or one case); when given, saved ids must exist in their case
 * @returns {{ state: object, error: string|null }}
 */
export function parseSavedState(raw, fallback, casesOrCase) {
  if (raw === null || raw === undefined) return { state: fallback, error: null };
  const cases = casesOrCase ? normalizeCases(casesOrCase) : null;
  let data;
  try {
    data = migrateState(JSON.parse(raw), cases?.[FIRST_CASE]);
  } catch {
    return { state: fallback, error: 'Saved progress is not valid JSON' };
  }
  if (!isValidState(data)) return { state: fallback, error: 'Saved progress has an unexpected shape' };
  if (!cases) return { state: data, error: null };
  const repaired = repairActiveCase(data, cases);
  if (!cases[repaired.activeCase]) return { state: fallback, error: `Saved progress refers to an unknown case "${repaired.activeCase}"` };
  const unknown = findUnknownInSave(repaired, cases);
  if (unknown) return { state: fallback, error: `Saved progress refers to an unknown ${unknown}` };
  return { state: repaired, error: null };
}
