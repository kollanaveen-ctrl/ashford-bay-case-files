import test from 'node:test';
import assert from 'node:assert/strict';
import {
  availableTasks, chapterProgress, currentChapter, canAfford, canArrest,
  knownTraitsOf, isKiller, findTask, speakerOf, unlockedSceneIds,
} from '../src/logic/caseLogic.js';
import { CASE_01 } from '../src/data/case01.js';

const emptyProgress = () => ({
  doneTasks: [], evidence: [], traits: [], suspects: [], weapon: null, solved: false, wrongArrests: 0,
});

test('only the first crime scene is available at the start', () => {
  const ids = availableTasks(CASE_01, emptyProgress()).map((t) => t.id);
  assert.deepEqual(ids, ['c1_scene_market']);
});

test('finishing the first scene unlocks the chapter 1 follow-ups', () => {
  const progress = { ...emptyProgress(), doneTasks: ['c1_scene_market'] };
  const ids = availableTasks(CASE_01, progress).map((t) => t.id).sort();
  assert.deepEqual(ids, ['c1_lab_body', 'c1_puzzle_note', 'c1_talk_nora']);
});

test('chapter progress and current chapter follow completed tasks', () => {
  const progress = { ...emptyProgress(), doneTasks: ['c1_scene_market', 'c1_talk_nora'] };
  const ch1Count = CASE_01.tasks.filter((t) => t.chapter === 1).length;
  assert.equal(chapterProgress(CASE_01, progress, 1), Math.round((2 / ch1Count) * 100));
  assert.equal(chapterProgress(CASE_01, progress, 2), 0);
  assert.equal(currentChapter(CASE_01, progress), 1);
  const allDone = { ...emptyProgress(), doneTasks: CASE_01.tasks.map((t) => t.id) };
  assert.equal(currentChapter(CASE_01, allDone), 2);
});

test('canAfford checks every cost entry', () => {
  assert.equal(canAfford({ stars: 1, energy: 0 }, { stars: 1 }), true);
  assert.equal(canAfford({ stars: 0 }, { stars: 1 }), false);
  assert.equal(canAfford({ stars: 0 }, {}), true);
  assert.equal(canAfford({ stars: 0 }, undefined), true);
});

test('arrest needs the weapon, every killer trait and every rival deduction', () => {
  const deductions = CASE_01.tasks.filter((t) => t.type === 'deduction').map((t) => t.id);
  const partial = { ...emptyProgress(), weapon: 'iron_bar', traits: ['coffee'], doneTasks: deductions };
  assert.equal(canArrest(CASE_01, partial), false);
  const full = { ...partial, traits: ['coffee', 'tattoo'] };
  assert.equal(canArrest(CASE_01, full), true);
  if (deductions.length) assert.equal(canArrest(CASE_01, { ...full, doneTasks: [] }), false);
});

test('only the killer matches every killer trait', () => {
  const progress = { ...emptyProgress(), traits: [...CASE_01.killerTraits] };
  Object.keys(CASE_01.suspects).forEach((id) => {
    const matchesAll = knownTraitsOf(CASE_01, progress, id).length === CASE_01.killerTraits.length;
    assert.equal(matchesAll, isKiller(CASE_01, id), `suspect ${id}`);
  });
});

test('knownTraitsOf only shows traits the player has discovered', () => {
  const progress = { ...emptyProgress(), traits: ['coffee'] };
  assert.deepEqual(knownTraitsOf(CASE_01, progress, 'eli'), ['coffee']);
  assert.deepEqual(knownTraitsOf(CASE_01, progress, 'sally'), []);
});

test('findTask and speakerOf throw on unknown ids', () => {
  assert.equal(findTask(CASE_01, 'c1_lab_body').type, 'lab');
  assert.throws(() => findTask(CASE_01, 'nope'), /Unknown task/);
  assert.equal(speakerOf(CASE_01, 'reyes').name, 'Det. Marco Reyes');
  assert.equal(speakerOf(CASE_01, 'eli').name, 'Eli Brandt');
  assert.throws(() => speakerOf(CASE_01, 'ghost'), /Unknown speaker/);
});

test('scenes become replayable once their task is done', () => {
  assert.deepEqual(unlockedSceneIds(CASE_01, emptyProgress()), []);
  const progress = { ...emptyProgress(), doneTasks: ['c1_scene_market'] };
  assert.deepEqual(unlockedSceneIds(CASE_01, progress), ['harbour_workshop']);
});

test('every dialogue speaker and task reference in the case data exists', () => {
  const taskIds = new Set(CASE_01.tasks.map((t) => t.id));
  CASE_01.tasks.forEach((task) => {
    task.requires.forEach((r) => assert.ok(taskIds.has(r), `${task.id} requires ${r}`));
    (task.dialogue ?? []).forEach((line) => assert.ok(speakerOf(CASE_01, line.speaker)));
    (task.effects?.evidence ?? []).forEach((e) => assert.ok(CASE_01.evidence[e], `evidence ${e}`));
  });
  CASE_01.confession.forEach((line) => assert.ok(speakerOf(CASE_01, line.speaker)));
});

test('every scene and lab task points at real scenes, evidence and findable story items', async () => {
  const { SCENES } = await import('../src/data/scenes.js');
  CASE_01.tasks.filter((t) => t.type === 'scene').forEach((task) => {
    const scene = SCENES[task.sceneId];
    assert.ok(scene, `scene ${task.sceneId}`);
    assert.ok(scene.findCount <= scene.objects.length, `${scene.id} findCount`);
    assert.equal(new Set(scene.objects.map((o) => o.id)).size, scene.objects.length, `${scene.id} duplicate ids`);
  });
  CASE_01.tasks.filter((t) => t.type === 'lab').forEach((task) => {
    assert.ok(CASE_01.evidence[task.evidenceId], `lab evidence ${task.evidenceId}`);
  });
  const weaponFound = CASE_01.tasks.some((t) => t.effects?.weapon === CASE_01.weaponId);
  assert.ok(weaponFound, 'some task reveals the weapon');
  CASE_01.killerTraits.forEach((trait) => {
    assert.ok(CASE_01.tasks.some((t) => t.effects?.traits?.includes(trait)), `trait ${trait} is discoverable`);
  });
});

test('scene pictures have clickable areas inside the image, and story evidence is findable', async () => {
  const { SCENES } = await import('../src/data/scenes.js');
  Object.values(SCENES).forEach((scene) => {
    assert.match(scene.image, /^assets\/scenes\/.+\.(svg|jpg|png|webp)$/, `${scene.id} image path`);
    const { credit } = scene;
    if (credit) { // original art has no credit; anything taken from elsewhere must be fully credited
      assert.ok(credit.title && credit.author && credit.license && credit.source && credit.changes, `${scene.id} image credit`);
      assert.match(credit.licenseUrl, /^https:\/\/creativecommons\.org\/.+\/$/, `${scene.id} license link`);
    }
    scene.objects.forEach((obj) => {
      assert.ok(obj.areas.length > 0, `${obj.id} has an area`);
      obj.areas.forEach(([x, y, w, h]) => {
        const inside = x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= scene.width && y + h <= scene.height;
        assert.ok(inside, `${scene.id}/${obj.id} area ${[x, y, w, h]} is inside ${scene.width}x${scene.height}`);
      });
    });
  });
  CASE_01.tasks.filter((t) => t.type === 'scene').forEach((task) => {
    const objectIds = SCENES[task.sceneId].objects.map((o) => o.id);
    const findable = (task.effects.evidence ?? []).filter((id) => id !== 'victim_body');
    findable.forEach((id) => assert.ok(objectIds.includes(id), `${id} is clickable in ${task.sceneId}`));
  });
});

test('the task graph is completable: every task becomes available in order', () => {
  let progress = emptyProgress();
  for (let step = 0; step < CASE_01.tasks.length; step += 1) {
    const [next] = availableTasks(CASE_01, progress);
    assert.ok(next, `stuck after ${progress.doneTasks.join(', ')}`);
    progress = { ...progress, doneTasks: [...progress.doneTasks, next.id] };
  }
  assert.equal(progress.doneTasks.length, CASE_01.tasks.length);
});
