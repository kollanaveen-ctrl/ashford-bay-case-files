// Case registry: every playable case keyed by id, the campaign order, and every scene of every case.
// Case files still in development export `CASE_0n = null`; they are left out of CASES (but stay in CASE_ORDER,
// so case selection can show them as "In development").
import { CASE_01 } from './case01.js';
import { CASE_02, SCENES_02 } from './case02.js';
import { CASE_03, SCENES_03 } from './case03.js';
import { CASE_04, SCENES_04 } from './case04.js';
import { SCENES } from './scenes.js';

export const CASE_ORDER = Object.freeze(['case01', 'case02', 'case03', 'case04']);

const isPlayable = (c) => Boolean(c) && typeof c === 'object' && Array.isArray(c.tasks) && typeof c.id === 'string';

export const CASES = Object.freeze(Object.fromEntries(
  [CASE_01, CASE_02, CASE_03, CASE_04].filter(isPlayable).map((c) => [c.id, c]),
));

export const ALL_SCENES = Object.freeze({
  ...(SCENES_02 ?? {}), ...(SCENES_03 ?? {}), ...(SCENES_04 ?? {}), ...SCENES,
});
