import test from 'node:test';
import assert from 'node:assert/strict';
import { skillProfile, weakSkillsOf } from '../src/ai/adaptive.js';
import { eligibleChallenges, pickFallback, shortlist } from '../src/ai/challenges.js';
import { CASE_01, AT_DEDUCTION, TASK, progressAfter } from './aiFixtures.js';

const STRONG = {
  scenes: [{ wrongTaps: 1, hints: 0 }, { wrongTaps: 0, hints: 0 }], deductionsCorrect: 4, deductionsWrong: 0, retries: 0,
};
const STRUGGLING = {
  scenes: [{ wrongTaps: 9, hints: 3 }, { wrongTaps: 7, hints: 2 }], deductionsCorrect: 0, deductionsWrong: 2,
  mistakesBySkill: { observation_vs_inference: 2 }, retries: 2,
};

test('two different player histories get different tiers', () => {
  assert.equal(skillProfile(STRONG, AT_DEDUCTION).tier, 'advanced');
  const weak = skillProfile(STRUGGLING, { ...AT_DEDUCTION, lives: 1 });
  assert.equal(weak.tier, 'beginner');
  assert.equal(weak.hintLevel, 2);
  assert.deepEqual(weak.weakSkills, ['observation_vs_inference']);
  assert.equal(skillProfile(undefined, undefined).tier, 'standard', 'a new player starts at standard');
});

test('different tiers yield different challenges', () => {
  const strong = pickFallback(CASE_01, TASK, AT_DEDUCTION, skillProfile(STRONG, AT_DEDUCTION));
  const fresh = pickFallback(CASE_01, TASK, AT_DEDUCTION, skillProfile({}, AT_DEDUCTION));
  const weak = pickFallback(CASE_01, TASK, AT_DEDUCTION, skillProfile(STRUGGLING, AT_DEDUCTION));
  assert.equal(strong.level, 3);
  assert.equal(fresh.id, 'case01_note_inference', 'new players meet the authored level-2 challenge');
  assert.notEqual(strong.id, weak.id);
});

test('after failing a skill, the next challenge is different but exercises the same skill', () => {
  const progress = { ...AT_DEDUCTION, mistakes: ['observation_vs_inference'] };
  const stats = { deductionsWrong: 1, mistakesBySkill: { observation_vs_inference: 1 } };
  const next = pickFallback(CASE_01, TASK, progress, skillProfile(stats, progress), { exclude: ['case01_note_inference'] });
  assert.notEqual(next.id, 'case01_note_inference');
  assert.equal(next.skillTag, 'observation_vs_inference');
});

test('solved challenges are excluded; excluded ids return only when nothing else is left', () => {
  const allIds = CASE_01.challenges.map((c) => c.id);
  const solvedMost = { ...AT_DEDUCTION, deductions: allIds.slice(1) };
  assert.deepEqual(eligibleChallenges(CASE_01, TASK, solvedMost, {}, { exclude: [allIds[0]] }).map((c) => c.id), [allIds[0]]);
  assert.equal(pickFallback(CASE_01, TASK, { ...AT_DEDUCTION, deductions: allIds }, {}), null);
});

test('challenges need their facts unlocked', () => {
  assert.equal(eligibleChallenges(CASE_01, TASK, progressAfter(['c1_scene_market']), {}).length, 0);
  assert.equal(shortlist(CASE_01, TASK, AT_DEDUCTION, {}).length, 3);
  assert.equal(eligibleChallenges(CASE_01, 'other_task', AT_DEDUCTION, {}).length, 0);
});

test('ordering is deterministic', () => {
  const a = eligibleChallenges(CASE_01, TASK, AT_DEDUCTION, skillProfile({}, AT_DEDUCTION)).map((c) => c.id);
  const b = eligibleChallenges(CASE_01, TASK, AT_DEDUCTION, skillProfile({}, AT_DEDUCTION)).map((c) => c.id);
  assert.deepEqual(a, b);
});

test('weak skills merge stats and progress mistakes, most frequent first', () => {
  assert.deepEqual(weakSkillsOf({ mistakesBySkill: { correlation: 1 } }, { mistakes: ['timeline', 'timeline'] }), ['timeline', 'correlation']);
  assert.deepEqual(weakSkillsOf({}, {}), []);
});

import { sceneHints, scoredHintsLeft } from '../src/ai/adaptive.js';

test('sceneHints gives a struggling player one spare hint and nobody else any', () => {
  assert.deepEqual(sceneHints(3, { hintLevel: 2 }), { total: 4, bonus: 1 });
  assert.deepEqual(sceneHints(3, { hintLevel: 1 }), { total: 3, bonus: 0 });
  assert.deepEqual(sceneHints(3, { hintLevel: 0 }), { total: 3, bonus: 0 });
  assert.deepEqual(sceneHints(undefined, undefined), { total: 0, bonus: 0 });
});

test('sceneHints follows the adaptive tier from real stats', () => {
  const struggling = skillProfile({ deductionsCorrect: 0, deductionsWrong: 3, scenes: [{ wrongTaps: 9, hints: 3 }] });
  assert.equal(struggling.tier, 'beginner');
  assert.equal(sceneHints(2, struggling).bonus, 1);
});

test('scoredHintsLeft never counts spare hints toward the score', () => {
  assert.equal(scoredHintsLeft(4, 3), 3);
  assert.equal(scoredHintsLeft(2, 3), 2);
  assert.equal(scoredHintsLeft(-1, 3), 0);
});
