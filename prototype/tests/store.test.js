import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore, parseSavedState } from '../src/store.js';
import { createInitialState } from '../src/logic/reducer.js';

test('parseSavedState upgrades a version 1 save instead of throwing it away', () => {
  const v1 = {
    version: 1,
    resources: { energy: 60, stars: 2, coins: 300 },
    progress: { doneTasks: ['c1_scene_market'], evidence: ['torn_note'], traits: [], suspects: [], weapon: null, solved: false, wrongArrests: 0 },
    sceneTotals: { harbour_workshop: 9000 },
  };
  const { state, error } = parseSavedState(JSON.stringify(v1), createInitialState());
  assert.equal(error, null);
  assert.equal(state.version, 3);
  assert.equal(state.resources.coins, 300);
  assert.equal(state.resources.xp, 0);
  assert.deepEqual(state.progress.doneTasks, ['c1_scene_market']);
  assert.equal(state.profile.name, null);
  assert.equal(state.meta.introSeen, true); // they already played, so don't replay the intro
});

test('an upgraded save remembers chapters already played, so no free rewards or repeat cards', async () => {
  const { CASE_01 } = await import('../src/data/case01.js');
  const ch1 = CASE_01.tasks.filter((t) => t.chapter === 1).map((t) => t.id);
  const v1 = {
    version: 1,
    resources: { energy: 60, stars: 2, coins: 300 },
    progress: { doneTasks: [...ch1, 'c2_scene_warehouse'], evidence: [], traits: [], suspects: [], weapon: null, solved: false, wrongArrests: 0 },
    sceneTotals: {},
  };
  const { state } = parseSavedState(JSON.stringify(v1), createInitialState(), CASE_01);
  assert.deepEqual(state.meta.chapterRewards, [1]);
  assert.deepEqual(state.meta.chaptersSeen, [1, 2]);
});

test('parseSavedState rejects a save whose look or badge colour is not one of the choices', async () => {
  const { CASE_01 } = await import('../src/data/case01.js');
  const fallback = createInitialState();
  const bad = [
    { ...fallback, profile: { name: 'Asha', avatar: 'alien', color: '#2980b9' } },
    { ...fallback, profile: { name: 'Asha', avatar: 'officer_m', color: 'url(evil)' } },
  ];
  bad.forEach((data) => assert.ok(parseSavedState(JSON.stringify(data), fallback, CASE_01).error));
});

test('parseSavedState rejects a v2 save with a broken profile or meta', () => {
  const fallback = createInitialState();
  const bad = [{ ...fallback, profile: { name: 5, avatar: null, color: null } }, { ...fallback, meta: { ...fallback.meta, tips: 'x' } }];
  bad.forEach((data) => assert.ok(parseSavedState(JSON.stringify(data), fallback).error));
});

test('parseSavedState returns the fallback with no error when nothing is saved', () => {
  const fallback = createInitialState();
  assert.deepEqual(parseSavedState(null, fallback), { state: fallback, error: null });
});

test('parseSavedState restores a valid save', () => {
  const saved = { ...createInitialState(), resources: { energy: 40, stars: 2, coins: 120, xp: 33 } };
  const { state, error } = parseSavedState(JSON.stringify(saved), createInitialState());
  assert.equal(error, null);
  assert.deepEqual(state, saved);
});

test('parseSavedState rejects broken JSON and wrong shapes with an error', () => {
  const fallback = createInitialState();
  const bad = ['{oops', '42', JSON.stringify({ version: 99 }),
    JSON.stringify({ ...fallback, resources: { energy: -1, stars: 0, coins: 0 } }),
    JSON.stringify({ ...fallback, progress: { ...fallback.progress, doneTasks: 'x' } })];
  bad.forEach((raw) => {
    const result = parseSavedState(raw, fallback);
    assert.equal(result.state, fallback);
    assert.ok(result.error, `expected error for ${raw}`);
  });
});

test('parseSavedState rejects saves that point at ids missing from the case', async () => {
  const { CASE_01 } = await import('../src/data/case01.js');
  const fallback = createInitialState();
  const withProgress = (patch) => JSON.stringify({ ...fallback, progress: { ...fallback.progress, ...patch } });
  const bad = [
    withProgress({ suspects: ['bob'] }),
    withProgress({ evidence: ['old_id'] }),
    withProgress({ traits: ['owns_a_parrot'] }),
    withProgress({ doneTasks: ['c9_mystery'] }),
    withProgress({ weapon: 'banana' }),
  ];
  bad.forEach((raw) => {
    const result = parseSavedState(raw, fallback, CASE_01);
    assert.equal(result.state, fallback, raw);
    assert.match(result.error, /unknown/);
  });
  const good = withProgress({ suspects: ['nora'], evidence: ['torn_note'], weapon: 'iron_bar', doneTasks: ['c1_scene_market'] });
  assert.equal(parseSavedState(good, fallback, CASE_01).error, null);
});

test('createStore dispatches through the reducer and notifies only on change', () => {
  const reducer = (state, action) => (action.type === 'inc' ? { n: state.n + 1 } : state);
  const store = createStore(reducer, { n: 0 });
  const seen = [];
  const unsubscribe = store.subscribe((s) => seen.push(s.n));
  store.dispatch({ type: 'inc' });
  store.dispatch({ type: 'noop' });
  unsubscribe();
  store.dispatch({ type: 'inc' });
  assert.deepEqual(seen, [1]);
  assert.equal(store.getState().n, 2);
});
