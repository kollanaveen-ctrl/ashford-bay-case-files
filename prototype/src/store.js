// A tiny state store plus validation of saved progress loaded from localStorage.
import { STATE_VERSION } from './logic/reducer.js';
import { AVATARS, BADGE_COLORS } from './data/team.js';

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

const isCount = (n) => Number.isFinite(n) && n >= 0;
const isStringList = (list) => Array.isArray(list) && list.every((x) => typeof x === 'string');

const isNullableString = (v) => v === null || typeof v === 'string';
const isNumberList = (list) => Array.isArray(list) && list.every(Number.isInteger);

/** Chapters the player already entered / finished, worked out from the tasks they have done. */
function playedChapters(caseData, doneTasks) {
  if (!caseData || !Array.isArray(doneTasks)) return { seen: [], finished: [] };
  const tasksOf = (n) => caseData.tasks.filter((t) => t.chapter === n);
  const seen = caseData.chapters.filter((c) => tasksOf(c.n).some((t) => doneTasks.includes(t.id))).map((c) => c.n);
  const finished = caseData.chapters.filter((c) => tasksOf(c.n).every((t) => doneTasks.includes(t.id))).map((c) => c.n);
  return { seen, finished };
}

/** Upgrades older saves to the current format so players keep their progress. */
export function migrateState(data, caseData) {
  if (!data || typeof data !== 'object' || data.version !== 1) return data;
  // They have already played: skip the intro, and the chapter cards and rewards for chapters they have passed.
  const { seen, finished } = playedChapters(caseData, data.progress?.doneTasks);
  return {
    ...data,
    version: 2,
    profile: { name: null, avatar: null, color: null },
    resources: { ...data.resources, xp: 0 },
    meta: { introSeen: true, epilogueSeen: Boolean(data.progress?.solved), tips: [], chaptersSeen: seen, chapterRewards: finished },
  };
}

const isKnownOrNull = (value, list) => value === null || list.includes(value);

function isValidState(data) {
  if (!data || typeof data !== 'object' || data.version !== STATE_VERSION) return false;
  const { resources: r, progress: p, sceneTotals, profile, meta } = data;
  const resourcesOk = r && ['energy', 'stars', 'coins', 'xp'].every((k) => isCount(r[k]));
  const progressOk = p
    && ['doneTasks', 'evidence', 'traits', 'suspects'].every((k) => isStringList(p[k]))
    && (p.weapon === null || typeof p.weapon === 'string')
    && typeof p.solved === 'boolean' && isCount(p.wrongArrests);
  const totalsOk = sceneTotals && typeof sceneTotals === 'object'
    && Object.values(sceneTotals).every(isCount);
  const profileOk = profile && isNullableString(profile.name)
    && isKnownOrNull(profile.avatar, AVATARS.map((a) => a.id)) && isKnownOrNull(profile.color, BADGE_COLORS);
  const metaOk = meta && typeof meta.introSeen === 'boolean' && typeof meta.epilogueSeen === 'boolean'
    && isStringList(meta.tips) && isNumberList(meta.chaptersSeen) && isNumberList(meta.chapterRewards);
  return Boolean(resourcesOk && progressOk && totalsOk && profileOk && metaOk);
}

/** Finds the first saved id that the current case data doesn't know (e.g. after content was renamed). */
function findUnknownId(data, caseData) {
  const { progress: p } = data;
  const taskIds = new Set(caseData.tasks.map((t) => t.id));
  const checks = [
    ['task', p.doneTasks, (id) => taskIds.has(id)],
    ['evidence', p.evidence, (id) => id in caseData.evidence],
    ['trait', p.traits, (id) => id in caseData.traits],
    ['suspect', p.suspects, (id) => id in caseData.suspects],
    ['weapon', p.weapon === null ? [] : [p.weapon], (id) => id in caseData.evidence],
  ];
  for (const [kind, ids, known] of checks) {
    const bad = ids.find((id) => !known(id));
    if (bad !== undefined) return `${kind} "${bad}"`;
  }
  return null;
}

/**
 * @param {string|null} raw text read from storage
 * @param {object} fallback state to use when there is no valid save
 * @param {object} [caseData] when given, saved ids must exist in this case
 * @returns {{ state: object, error: string|null }}
 */
export function parseSavedState(raw, fallback, caseData) {
  if (raw === null || raw === undefined) return { state: fallback, error: null };
  let data;
  try {
    data = migrateState(JSON.parse(raw), caseData);
  } catch {
    return { state: fallback, error: 'Saved progress is not valid JSON' };
  }
  if (!isValidState(data)) return { state: fallback, error: 'Saved progress has an unexpected shape' };
  const unknown = caseData ? findUnknownId(data, caseData) : null;
  if (unknown) return { state: fallback, error: `Saved progress refers to an unknown ${unknown}` };
  return { state: data, error: null };
}
