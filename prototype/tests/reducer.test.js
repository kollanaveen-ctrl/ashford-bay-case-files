import test from 'node:test';
import assert from 'node:assert/strict';
import { createReducer, createInitialState, MAX_ENERGY } from '../src/logic/reducer.js';
import { CASE_01 } from '../src/data/case01.js';
import { SCENES } from '../src/data/scenes.js';
import { deepFreeze, finishTasks } from './helpers.js';

const reduce = createReducer(CASE_01, SCENES);
const run = (state, actions) => actions.reduce(reduce, state);
const BIG_SCORE = 100000; // enough to earn every star in one play

test('a new game has no detective yet, zero XP, and nothing seen', () => {
  const s = createInitialState();
  assert.deepEqual(s.profile, { name: null, avatar: null, color: null });
  assert.equal(s.resources.xp, 0);
  assert.deepEqual(s.meta, { introSeen: false, epilogueSeen: false, completeSeen: false, tips: [], chaptersSeen: [], chapterRewards: [] });
  assert.equal(s.version, 3);
  assert.equal(s.activeCase, 'case01');
  assert.equal(s.progress.lives, 3);
});

test('SET_PROFILE stores a valid name and look, and ignores invalid ones', () => {
  const state = deepFreeze(createInitialState());
  const next = reduce(state, { type: 'SET_PROFILE', name: '  Asha  ', avatar: 'detective_w', color: '#2980b9' });
  assert.deepEqual(next.profile, { name: 'Asha', avatar: 'detective_w', color: '#2980b9' });
  assert.equal(reduce(state, { type: 'SET_PROFILE', name: '<b>', avatar: 'detective_w', color: '#2980b9' }), state);
  assert.equal(reduce(state, { type: 'SET_PROFILE', name: 'Asha', avatar: 'alien', color: '#2980b9' }), state);
  assert.equal(reduce(state, { type: 'SET_PROFILE', name: 'Asha', avatar: 'detective_w', color: 'red' }), state);
});

test('scenes and tasks give XP', () => {
  const s1 = reduce(createInitialState(), { type: 'FINISH_SCENE', sceneId: 'harbour_workshop', score: 15000 });
  assert.equal(s1.resources.xp, 15);
  const s2 = reduce(s1, { type: 'COMPLETE_TASK', taskId: 'c1_scene_market' });
  assert.ok(s2.resources.xp > s1.resources.xp);
});

test('MARK_SEEN, SEE_TIP and SEE_CHAPTER record what the player has seen, once', () => {
  let s = reduce(createInitialState(), { type: 'MARK_SEEN', key: 'intro' });
  assert.equal(s.meta.introSeen, true);
  assert.equal(reduce(s, { type: 'MARK_SEEN', key: 'nonsense' }), s);
  s = reduce(s, { type: 'SEE_TIP', tip: 'board' });
  assert.equal(reduce(s, { type: 'SEE_TIP', tip: 'board' }), s);
  s = reduce(s, { type: 'SEE_CHAPTER', n: 1 });
  assert.deepEqual(s.meta.chaptersSeen, [1]);
  assert.equal(reduce(s, { type: 'SEE_CHAPTER', n: 9 }), s);
  assert.deepEqual(reduce(s, { type: 'RESET_TIPS' }).meta.tips, []);
});

test('CLAIM_CHAPTER pays once, and only for a finished chapter', () => {
  const state = createInitialState();
  assert.equal(reduce(state, { type: 'CLAIM_CHAPTER', n: 1 }), state);
  const done = run(state, [
    { type: 'FINISH_SCENE', sceneId: 'harbour_workshop', score: BIG_SCORE },
    ...finishTasks(CASE_01, CASE_01.tasks.filter((t) => t.chapter === 1)),
  ]);
  const paid = reduce(done, { type: 'CLAIM_CHAPTER', n: 1 });
  assert.ok(paid.resources.coins > done.resources.coins);
  assert.ok(paid.resources.xp > done.resources.xp);
  assert.equal(reduce(paid, { type: 'CLAIM_CHAPTER', n: 1 }), paid);
});

test('RESET restarts the case but keeps your detective', () => {
  const s = reduce(createInitialState(), { type: 'SET_PROFILE', name: 'Asha', avatar: 'detective_w', color: '#2980b9' });
  const reset = reduce(s, { type: 'RESET' });
  assert.deepEqual(reset.profile, s.profile);
  assert.deepEqual(reset.progress, createInitialState().progress);
});

test('START_SCENE spends energy, and is ignored without enough energy', () => {
  const state = deepFreeze(createInitialState());
  const next = reduce(state, { type: 'START_SCENE', sceneId: 'harbour_workshop' });
  assert.equal(next.resources.energy, MAX_ENERGY - SCENES.harbour_workshop.energyCost);
  const broke = { ...state, resources: { ...state.resources, energy: 5 } };
  assert.equal(reduce(broke, { type: 'START_SCENE', sceneId: 'harbour_workshop' }), broke);
  assert.equal(reduce(state, { type: 'START_SCENE', sceneId: 'nowhere' }), state);
});

test('FINISH_SCENE adds the score and awards only newly reached stars', () => {
  const t = SCENES.harbour_workshop.starThresholds;
  const s1 = reduce(deepFreeze(createInitialState()), { type: 'FINISH_SCENE', sceneId: 'harbour_workshop', score: t[1] });
  assert.equal(s1.resources.stars, 2);
  assert.equal(s1.sceneTotals.harbour_workshop, t[1]);
  const s2 = reduce(s1, { type: 'FINISH_SCENE', sceneId: 'harbour_workshop', score: t[2] - t[1] });
  assert.equal(s2.resources.stars, 3);
  assert.ok(s2.resources.coins > 0);
});

test('FINISH_SCENE ignores invalid scores', () => {
  const state = createInitialState();
  assert.equal(reduce(state, { type: 'FINISH_SCENE', sceneId: 'harbour_workshop', score: -5 }), state);
  assert.equal(reduce(state, { type: 'FINISH_SCENE', sceneId: 'harbour_workshop', score: NaN }), state);
});

test('COMPLETE_TASK applies effects and pays the star cost', () => {
  const s1 = run(createInitialState(), [
    { type: 'FINISH_SCENE', sceneId: 'harbour_workshop', score: BIG_SCORE },
    { type: 'COMPLETE_TASK', taskId: 'c1_scene_market' },
  ]);
  assert.ok(s1.progress.evidence.includes('torn_note'));
  const stars = s1.resources.stars;
  const s2 = reduce(deepFreeze(s1), { type: 'COMPLETE_TASK', taskId: 'c1_lab_body' });
  assert.equal(s2.resources.stars, stars - 1);
  assert.equal(s2.progress.weapon, 'iron_bar');
  assert.deepEqual(s2.progress.traits, ['coffee']);
});

test('COMPLETE_TASK is ignored when locked, already done, or unaffordable', () => {
  const state = createInitialState();
  assert.equal(reduce(state, { type: 'COMPLETE_TASK', taskId: 'c1_lab_body' }), state);
  const s1 = reduce(state, { type: 'COMPLETE_TASK', taskId: 'c1_scene_market' });
  assert.equal(reduce(s1, { type: 'COMPLETE_TASK', taskId: 'c1_scene_market' }), s1);
  assert.equal(s1.resources.stars, 0);
  assert.equal(reduce(s1, { type: 'COMPLETE_TASK', taskId: 'c1_lab_body' }), s1);
  assert.equal(reduce(state, { type: 'COMPLETE_TASK', taskId: 'unknown' }), state);
});

function readyToArrest() {
  return run(createInitialState(), [
    { type: 'FINISH_SCENE', sceneId: 'harbour_workshop', score: BIG_SCORE },
    { type: 'FINISH_SCENE', sceneId: 'boat_shed', score: BIG_SCORE },
    ...finishTasks(CASE_01, CASE_01.tasks.filter((t) => t.type !== 'arrest')),
  ]);
}

test('a full walkthrough unlocks the arrest, and the right arrest solves the case', () => {
  const ready = readyToArrest();
  assert.equal(ready.progress.doneTasks.length, CASE_01.tasks.length - 1);
  const solved = reduce(ready, { type: 'ARREST', suspectId: 'eli', evidenceIds: ['iron_bar'] });
  assert.equal(solved.progress.solved, true);
  assert.ok(solved.progress.doneTasks.includes('c2_arrest'));
  assert.equal(reduce(solved, { type: 'ARREST', suspectId: 'eli', evidenceIds: ['iron_bar'] }), solved);
});

test('a wrong arrest costs a life (not a star) and counts as a mistake', () => {
  const ready = readyToArrest();
  const wrong = reduce(ready, { type: 'ARREST', suspectId: 'nora', evidenceIds: ['iron_bar'] });
  assert.equal(wrong.progress.solved, false);
  assert.equal(wrong.progress.wrongArrests, 1);
  assert.equal(wrong.progress.lives, 2);
  assert.equal(wrong.resources.stars, ready.resources.stars);
});

test('ARREST is ignored before the arrest is unlocked or for unknown suspects', () => {
  const state = createInitialState();
  assert.equal(reduce(state, { type: 'ARREST', suspectId: 'eli' }), state);
  const ready = readyToArrest();
  assert.equal(reduce(ready, { type: 'ARREST', suspectId: 'stranger' }), ready);
});

test('REFILL_ENERGY, RESET and unknown actions', () => {
  const tired = { ...createInitialState(), resources: { energy: 0, stars: 3, coins: 9, xp: 0 } };
  assert.equal(reduce(tired, { type: 'REFILL_ENERGY' }).resources.energy, MAX_ENERGY);
  assert.deepEqual(reduce(tired, { type: 'RESET' }), createInitialState());
  assert.equal(reduce(tired, { type: 'DANCE' }), tired);
});

export { readyToArrest };
