import test from 'node:test';
import assert from 'node:assert/strict';
import { installFakeDom, findButton } from './fakeDom.js';
import { createReducer, createInitialState } from '../src/logic/reducer.js';
import { createStore } from '../src/store.js';
import { CASES, CASE_ORDER, ALL_SCENES } from '../src/data/cases.js';
import { TEAM } from '../src/data/team.js';
import { finishTasks } from './helpers.js';

const modals = installFakeDom();
const { renderCaseSelect } = await import('../src/screens/caseSelect.js');
const { renderCaseFailed } = await import('../src/screens/caseFailed.js');
const { renderCaseComplete } = await import('../src/screens/caseComplete.js');
const { lineupView } = await import('../src/screens/arrest.js');
const { renderTablet } = await import('../src/screens/tablet.js');
const { renderHome } = await import('../src/screens/home.js');

const CASE_01 = CASES.case01;
const PROFILE = { name: 'Asha', avatar: 'detective_w', color: '#2980b9' };

/** A game context like main.js builds, recording navigation instead of drawing screens. */
function makeCtx(state) {
  const store = createStore(createReducer(CASES, ALL_SCENES, { order: CASE_ORDER, now: () => 0 }), state);
  const routes = [];
  const ctx = {
    getState: store.getState, dispatch: store.dispatch, scenes: ALL_SCENES, team: TEAM, cases: CASES, caseOrder: CASE_ORDER,
    sfx: { play() {} }, settings: () => ({ coachTips: false }), fill: (t) => t, speaker: (id) => TEAM[id],
    navigate: (r) => routes.push(r), toCase: () => routes.push({ name: 'toCase' }),
    selectCase: (id) => { store.dispatch({ type: 'SELECT_CASE', caseId: id }); routes.push({ name: 'toCase' }); },
    routes,
  };
  Object.defineProperty(ctx, 'caseData', { get: () => CASES[store.getState().activeCase] });
  return ctx;
}

function readyState() {
  const reduce = createReducer(CASES, ALL_SCENES, { order: CASE_ORDER, now: () => 0 });
  return [
    { type: 'FINISH_SCENE', sceneId: 'harbour_workshop', score: 100000 },
    { type: 'FINISH_SCENE', sceneId: 'boat_shed', score: 100000 },
    ...finishTasks(CASE_01, CASE_01.tasks.filter((t) => t.type !== 'arrest')),
  ].reduce(reduce, createInitialState(PROFILE));
}

test('case selection shows every case in order, locks later ones, and opens case 1', () => {
  const ctx = makeCtx(createInitialState(PROFILE));
  const { node } = renderCaseSelect(ctx);
  assert.equal(node.querySelectorAll('.case-card').length, CASE_ORDER.length);
  assert.equal(node.querySelectorAll('.locked').length, CASE_ORDER.length - 1);
  assert.match(node.textContent, /to unlock|In development/);
  node.querySelector('[data-case="case01"]').click();
  assert.deepEqual(ctx.routes.at(-1), { name: 'toCase' });
});

test('the accusation flow needs a suspect and evidence, and a wrong one costs a life', () => {
  const ctx = makeCtx(readyState());
  const node = lineupView(ctx);
  assert.equal(findButton(node, 'Pick a suspect').attributes.disabled, '');
  node.querySelector('[data-suspect="nora"]').click();
  node.querySelector('[data-evidence="iron_bar"]').click();
  findButton(node, 'Accuse').click();
  findButton(modals, 'Yes, accuse').click();
  assert.equal(ctx.getState().progress.lives, 2);
  assert.match(modals.textContent, /lost a life/);
});

test('the failed screen offers retry, restart and case selection; retry restores lives', () => {
  const state = readyState();
  const ctx = makeCtx({ ...state, progress: { ...state.progress, lives: 0, failed: true, mistakes: ['timeline'] } });
  const { node } = renderCaseFailed(ctx);
  assert.match(node.textContent, /Putting events in the right order/);
  assert.ok(findButton(node, 'Restart case'));
  findButton(node, 'Case selection').click();
  assert.deepEqual(ctx.routes.at(-1), { name: 'cases' });
  findButton(node, 'Retry from checkpoint').click();
  assert.equal(ctx.getState().progress.lives, 3);
  assert.equal(ctx.getState().progress.failed, false);
});

test('the complete screen summarises the case, marks itself seen and offers the next case', () => {
  const ctx = makeCtx(readyState());
  ctx.dispatch({ type: 'ARREST', suspectId: CASE_01.killerId, evidenceIds: [CASE_01.weaponId] });
  const { node } = renderCaseComplete(ctx);
  assert.equal(ctx.getState().meta.completeSeen, true);
  assert.match(node.textContent, /Case score/);
  assert.match(node.textContent, /Personal best/);
  if (CASES.case02) assert.ok(findButton(node, 'Next case'));
  assert.ok(findButton(node, 'Replay'));
});

test('the case file renders every tab, with Question buttons and the Challenge Rowan step', () => {
  const state = readyState();
  const ctx = makeCtx(state);
  ['case', 'scenes', 'evidence', 'suspects', 'team'].forEach((tab) => {
    const view = renderTablet(ctx, { name: 'tablet', tab });
    view.dispose();
  });
  const suspects = renderTablet(ctx, { name: 'tablet', tab: 'suspects' });
  suspects.dispose();
  findButton(suspects.node, 'Question').click();
  assert.equal(ctx.routes.at(-1).name, 'interrogate');
  const early = makeCtx([{ type: 'FINISH_SCENE', sceneId: 'harbour_workshop', score: 100000 },
    { type: 'COMPLETE_TASK', taskId: 'c1_scene_market' }, { type: 'COMPLETE_TASK', taskId: 'c1_puzzle_note' }]
    .reduce(createReducer(CASES, ALL_SCENES), createInitialState(PROFILE)));
  const caseTab = renderTablet(early, { name: 'tablet', tab: 'case' });
  caseTab.dispose();
  if (CASE_01.tasks.some((t) => t.type === 'deduction')) assert.match(caseTab.node.textContent, /Challenge Rowan/);
});

test('home shows the Sherlock Holmes brand and the right actions', () => {
  const fresh = renderHome(makeCtx(createInitialState())).node;
  assert.match(fresh.textContent, /Sherlock Holmes/);
  assert.doesNotMatch(fresh.textContent, /Ashford Bay/);
  assert.ok(findButton(fresh, 'Start investigation'));
  const saved = renderHome(makeCtx(createInitialState(PROFILE))).node;
  assert.ok(findButton(saved, 'Continue case'));
  assert.ok(findButton(saved, 'Case selection'));
});
