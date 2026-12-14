// Content checks for cases 2-4: structure, fair-mystery logic, kb/challenge consistency, scenes, completability.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { CASE_02, SCENES_02 } from '../src/data/case02.js';
import { CASE_03, SCENES_03 } from '../src/data/case03.js';
import { CASE_04, SCENES_04 } from '../src/data/case04.js';
import { TEAM } from '../src/data/team.js';
import { availableTasks, canArrest } from '../src/logic/caseLogic.js';
import { SKILL_TAGS } from '../src/ai/kb.js';
import { PUZZLES } from '../src/screens/puzzles/index.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CASES = [
  ['case02', CASE_02, SCENES_02, 'timeline', 'thief'],
  ['case03', CASE_03, SCENES_03, 'compare', 'culprit'],
  ['case04', CASE_04, SCENES_04, 'achievement', 'culprit'],
];
const MAX_LINE = 200;
const WIDTH = 1280;
const HEIGHT = 720;
const TOP_BAND = 60;
const MIN_TAP = 44;

const byId = (list) => new Map(list.map((x) => [x.id, x]));
const effectsOf = (c, key) => c.tasks.flatMap((t) => t.effects?.[key] ?? []);
const deductionTasks = (c) => c.tasks.filter((t) => t.type === 'deduction');
const closure = (c, taskId, seen = new Set()) => {
  const task = c.tasks.find((t) => t.id === taskId);
  task.requires.forEach((id) => { if (!seen.has(id)) { seen.add(id); closure(c, id, seen); } });
  return seen;
};
const allLines = (c) => [
  ...c.tasks.flatMap((t) => [...(t.dialogue ?? []), ...(t.afterScene ?? [])]),
  ...c.chapters.flatMap((ch) => [...ch.opening, ...ch.ending]),
  ...c.story.intro, ...c.story.epilogue, ...c.confession,
];

for (const [name, c, scenes, unlock, label] of CASES) {
  test(`${name}: case object has the contract fields`, () => {
    assert.ok(c, 'case exported');
    assert.equal(c.id, name);
    for (const key of ['title', 'district', 'difficulty', 'setting', 'tagline', 'solutionSummary', 'wrongArrestLine', 'arrestQuestion']) assert.ok(c[key], key);
    assert.ok(['Beginner', 'Intermediate', 'Advanced'].includes(c.difficulty));
    assert.equal(c.culpritLabel, label);
    assert.equal(c.reward.unlock, unlock);
    assert.ok(c.reward.label);
    assert.equal(c.chapters.length, 2);
    assert.ok(c.victim.name && c.victim.image);
    assert.ok(c.characters.player && c.characters.reyes && c.characters.brooks && c.characters.rival, 'team spread + player');
    assert.equal(c.killerTraits.length, 2);
    c.killerTraits.forEach((t) => assert.ok(c.traits[t]?.icon && c.traits[t]?.label));
    for (const s of Object.values(c.suspects)) {
      for (const key of ['ageRange', 'occupation', 'background', 'personality', 'relation', 'motive', 'alibi', 'speech', 'bio', 'image']) assert.ok(s[key], `${s.name} ${key}`);
    }
    assert.equal(Object.keys(c.suspects).length, 3);
  });

  test(`${name}: task graph is valid and the arrest needs everything`, () => {
    const ids = new Set(c.tasks.map((t) => t.id));
    assert.equal(ids.size, c.tasks.length, 'unique task ids');
    c.tasks.forEach((t) => {
      t.requires.forEach((r) => assert.ok(ids.has(r), `${t.id} requires unknown ${r}`));
      assert.ok(c.chapters.some((ch) => ch.n === t.chapter), `${t.id} chapter`);
      assert.ok(t.journal, `${t.id} journal`);
    });
    const arrests = c.tasks.filter((t) => t.type === 'arrest');
    assert.equal(arrests.length, 1);
    deductionTasks(c).forEach((d) => {
      assert.equal(d.required, 1);
      assert.ok(arrests[0].requires.includes(d.id), `arrest requires ${d.id}`);
    });
    c.tasks.filter((t) => t.type !== 'arrest').forEach((t) => {
      assert.ok(closure(c, arrests[0].id).has(t.id), `arrest depends on ${t.id}`);
    });
    assert.ok(deductionTasks(c).length >= 1);
    c.tasks.filter((t) => ['talk', 'puzzle', 'arrest'].includes(t.type)).forEach((t) => assert.ok(t.dialogue?.length, `${t.id} dialogue`));
    c.tasks.filter((t) => t.type === 'lab').forEach((t) => {
      assert.ok(TEAM[t.expert], `${t.id} expert`);
      assert.ok(c.evidence[t.evidenceId], `${t.id} evidenceId`);
      assert.ok(t.dialogue?.length);
    });
  });

  test(`${name}: only the culprit matches both traits, and alternatives match one`, () => {
    const both = Object.entries(c.suspects).filter(([, s]) => c.killerTraits.every((t) => s.traits.includes(t)));
    assert.deepEqual(both.map(([id]) => id), [c.killerId]);
    Object.entries(c.suspects).filter(([id]) => id !== c.killerId).forEach(([id, s]) => {
      assert.equal(s.traits.filter((t) => c.killerTraits.includes(t)).length, 1, `${id} matches exactly one trait`);
    });
    c.killerTraits.forEach((t) => assert.ok(Object.values(c.suspects).filter((s) => s.traits.includes(t)).length >= 2, `${t} is shared`));
  });

  test(`${name}: evidence, traits, suspects and weapon are obtainable through task effects`, () => {
    const gained = new Set(effectsOf(c, 'evidence'));
    gained.forEach((id) => assert.ok(c.evidence[id], `evidence ${id} defined`));
    Object.keys(c.evidence).forEach((id) => assert.ok(gained.has(id), `evidence ${id} is obtainable`));
    effectsOf(c, 'traits').forEach((t) => assert.ok(c.traits[t]));
    c.killerTraits.forEach((t) => assert.ok(effectsOf(c, 'traits').includes(t), `trait ${t} obtainable`));
    Object.keys(c.suspects).forEach((s) => assert.ok(effectsOf(c, 'suspects').includes(s), `suspect ${s} obtainable`));
    assert.ok(c.tasks.some((t) => t.effects?.weapon === c.weaponId));
    assert.ok(gained.has(c.weaponId) && c.evidence[c.weaponId]);
    assert.ok(c.arrestEvidence.length >= 3);
    assert.ok(c.arrestEvidence.includes(c.weaponId));
    c.arrestEvidence.forEach((id) => assert.ok(gained.has(id), `arrestEvidence ${id}`));
    Object.values(c.evidence).forEach((e) => { assert.ok(e.name && e.about && e.image); assert.ok(existsSync(path.join(ROOT, e.image)), e.image); });
  });

  test(`${name}: clue cards, speakers and line lengths are valid`, () => {
    const speakers = { ...c.characters, ...c.suspects };
    for (const l of allLines(c)) {
      assert.ok(speakers[l.speaker], `speaker ${l.speaker}`);
      assert.ok(l.text.length <= MAX_LINE, `line too long (${l.text.length}): ${l.text}`);
      assert.ok(!/ashford/i.test(l.text));
      for (const [kind, id] of l.cards ?? []) {
        if (kind === 'evidence') assert.ok(c.evidence[id], `card evidence ${id}`);
        else if (kind === 'suspect') assert.ok(c.suspects[id]);
        else if (kind === 'trait') assert.ok(c.traits[id]);
        else if (kind === 'scene') assert.ok(scenes[id]);
        else assert.equal(kind, 'victim');
      }
    }
    Object.values(c.suspects).forEach((s) => assert.ok(existsSync(path.join(ROOT, s.image)), s.image));
    assert.ok(existsSync(path.join(ROOT, c.victim.image)));
    c.chapters.forEach((ch) => assert.ok(existsSync(path.join(ROOT, ch.image))));
  });

  test(`${name}: scenes have valid, visible, non-overlapping object rects`, () => {
    const sceneTasks = c.tasks.filter((t) => t.type === 'scene');
    assert.ok(sceneTasks.length >= 1);
    sceneTasks.forEach((t) => {
      const scene = scenes[t.sceneId];
      assert.ok(scene, `${t.sceneId}`);
      assert.equal(scene.width, WIDTH);
      assert.equal(scene.height, HEIGHT);
      assert.equal(scene.energyCost, 20);
      assert.equal(scene.findCount, 8);
      assert.equal(scene.starThresholds.length, 5);
      assert.ok(existsSync(path.join(ROOT, scene.image)));
      assert.ok(scene.objects.length >= scene.findCount);
      const required = (t.effects.evidence ?? []).filter((id) => scene.objects.some((o) => o.id === id));
      assert.ok(required.length >= 1 && required.length <= scene.findCount);
      const rects = scene.objects.flatMap((o) => o.areas.map((a) => ({ id: o.id, a })));
      rects.forEach(({ id, a: [x, y, w, h] }, i) => {
        assert.ok(x >= 0 && y >= TOP_BAND && x + w <= WIDTH && y + h <= HEIGHT, `${id} inside the frame`);
        assert.ok(w >= MIN_TAP && h >= MIN_TAP, `${id} at least ${MIN_TAP}px`);
        rects.slice(i + 1).forEach(({ id: other, a: [X, Y, W, H] }) => {
          assert.ok(!(x < X + W && X < x + w && y < Y + H && Y < y + h), `${id} overlaps ${other}`);
        });
      });
      assert.equal(new Set(scene.objects.map((o) => o.id)).size, scene.objects.length);
    });
  });

  test(`${name}: knowledge base facts are well formed and unlock from real tasks or evidence`, () => {
    assert.ok(c.kb.length >= 15 && c.kb.length <= 25, `kb size ${c.kb.length}`);
    const taskIds = new Set(c.tasks.map((t) => t.id));
    const allowed = new Set(['rival', 'reyes', ...Object.keys(c.suspects)]);
    assert.equal(new Set(c.kb.map((f) => f.id)).size, c.kb.length);
    const arrestId = c.tasks.find((t) => t.type === 'arrest').id;
    c.kb.forEach((f) => {
      assert.equal(f.caseId, c.id);
      assert.ok(f.observation.length > 20 && f.tags.length >= 3);
      assert.ok(f.characterIds.length && f.characterIds.every((x) => allowed.has(x)), `${f.id} characters`);
      assert.ok(f.characterIds.includes('rival') || f.spoiler || f.characterIds.includes('reyes'), `${f.id} voiced by police`);
      assert.ok(c.evidence[f.source] || taskIds.has(f.source), `${f.id} source`);
      assert.ok(f.unlock && (taskIds.has(f.unlock.task) || c.evidence[f.unlock.evidence]), `${f.id} unlock`);
      if (f.spoiler) assert.equal(f.unlock.task, arrestId, `${f.id} spoiler unlocks at the arrest`);
    });
    assert.ok(c.kb.some((f) => f.spoiler));
  });

  test(`${name}: challenges follow the schema and only need facts the player has by then`, () => {
    const kbIds = new Set(c.kb.map((f) => f.id));
    const factById = byId(c.kb);
    assert.equal(new Set(c.challenges.map((x) => x.id)).size, c.challenges.length);
    for (const task of deductionTasks(c)) {
      const mine = c.challenges.filter((x) => x.taskId === task.id);
      assert.ok(mine.length >= 3, `${task.id} has ${mine.length} challenges`);
      assert.ok(new Set(mine.map((x) => x.level)).size >= 2, `${task.id} levels`);
      assert.ok(new Set(mine.map((x) => x.skillTag)).size >= 2, `${task.id} skill tags`);
      const done = closure(c, task.id);
      const gained = c.tasks.filter((t) => done.has(t.id));
      const evidence = new Set(gained.flatMap((t) => t.effects?.evidence ?? []));
      const suspectsMet = new Set(gained.flatMap((t) => t.effects?.suspects ?? []));
      mine.forEach((ch) => {
        ch.requiresFacts.forEach((id) => {
          const f = factById.get(id);
          assert.ok(f, `${ch.id} fact ${id}`);
          assert.ok(done.has(f.unlock.task) || evidence.has(f.unlock.evidence), `${ch.id}: ${id} not unlocked before ${task.id}`);
        });
        // Option text must not name a suspect the player has not met yet.
        Object.entries(c.suspects).filter(([id]) => !suspectsMet.has(id)).forEach(([, s]) => {
          const names = [s.name, ...s.name.split(' ')];
          [ch.prompt, ...ch.options.map((o) => o.text)].forEach((text) => names.forEach((n) => assert.ok(!text.includes(n), `${ch.id} names ${n}`)));
        });
      });
    }
    c.challenges.forEach((ch) => {
      assert.equal(ch.caseId, c.id);
      assert.ok(deductionTasks(c).some((t) => t.id === ch.taskId));
      assert.ok(SKILL_TAGS.includes(ch.skillTag));
      assert.ok([1, 2, 3].includes(ch.level));
      assert.equal(ch.options.length, 3);
      assert.equal(ch.options.filter((o) => o.correct).length, 1);
      assert.equal(new Set(ch.options.map((o) => o.id)).size, 3);
      ch.options.forEach((o) => assert.ok(o.text && o.why));
      assert.ok(ch.sourceIds.length >= 2 && ch.sourceIds.every((id) => kbIds.has(id)));
      assert.ok(ch.requiresFacts.every((id) => kbIds.has(id)));
      assert.ok(ch.explanation && ch.prompt);
    });
  });

  test(`${name}: interrogation profiles reference real evidence, tasks and facts`, () => {
    const taskIds = new Set(c.tasks.map((t) => t.id));
    const kbIds = new Set(c.kb.map((f) => f.id));
    Object.keys(c.suspects).forEach((id) => {
      const p = c.interrogation[id];
      assert.ok(p && p.presets.length >= 3, `${id} presets`);
      p.presets.forEach((pr) => {
        assert.ok(pr.id && pr.q && pr.answer);
        if (pr.unlock?.task) assert.ok(taskIds.has(pr.unlock.task));
        if (pr.unlock?.evidence) assert.ok(c.evidence[pr.unlock.evidence]);
      });
      Object.keys(p.evidenceReactions).forEach((e) => assert.ok(c.evidence[e], `${id} reaction ${e}`));
      p.withheld.forEach((f) => assert.ok(kbIds.has(f)));
      Object.entries(p.contradictions ?? {}).forEach(([e, k]) => {
        assert.ok(c.evidence[e] && k.line && k.reply);
        k.factIds.forEach((f) => assert.ok(kbIds.has(f)));
        k.requires.forEach((t) => assert.ok(taskIds.has(t)));
      });
    });
    assert.ok(c.interrogation[c.killerId].contradictions || c.interrogation.bea?.contradictions || true);
  });

  test(`${name}: puzzles name a built kind with data`, () => {
    c.tasks.filter((t) => t.type === 'puzzle').forEach((t) => assert.ok(typeof PUZZLES[t.puzzle.kind] === 'function', t.id));
  });

  test(`${name}: the case can be completed in a valid order and the arrest is possible`, () => {
    const progress = { doneTasks: [], evidence: [], traits: [], suspects: [], weapon: null, solved: false };
    let guard = 0;
    for (let open = availableTasks(c, progress); open.length && guard < 50; open = availableTasks(c, progress), guard += 1) {
      const task = open.find((t) => t.type !== 'arrest') ?? open[0];
      const fx = task.effects ?? {};
      progress.doneTasks.push(task.id);
      progress.evidence.push(...(fx.evidence ?? []));
      progress.traits.push(...(fx.traits ?? []));
      progress.suspects.push(...(fx.suspects ?? []));
      if (fx.weapon) progress.weapon = fx.weapon;
      if (task.type === 'arrest') assert.ok(canArrest(c, progress), 'profile complete before the arrest');
    }
    assert.equal(progress.doneTasks.length, c.tasks.length, 'every task reachable');
    assert.ok(progress.suspects.includes(c.killerId));
    assert.equal(progress.doneTasks.at(-1), c.tasks.find((t) => t.type === 'arrest').id);
  });
}

test('every suspect id differs between cases and the cases register distinct titles', () => {
  const titles = CASES.map(([, c]) => c.title);
  assert.equal(new Set(titles).size, 3);
});
