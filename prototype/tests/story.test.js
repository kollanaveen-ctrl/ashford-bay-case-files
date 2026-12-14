import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isChapterComplete, nextStep, journal, partnersUnlocked, speakerOf, nextStoryBeat,
} from '../src/logic/caseLogic.js';
import { CASE_01 } from '../src/data/case01.js';
import { TEAM } from '../src/data/team.js';

const progressWith = (doneTasks) => ({
  doneTasks, evidence: [], traits: [], suspects: [], weapon: null, solved: false, wrongArrests: 0,
});
const chapterTasks = (n) => CASE_01.tasks.filter((t) => t.chapter === n).map((t) => t.id);

const meta = (patch = {}) => ({ introSeen: true, epilogueSeen: false, tips: [], chaptersSeen: [1], chapterRewards: [], ...patch });
const stateWith = ({ name = 'Asha', done = [], solved = false, metaPatch = {} } = {}) => ({
  profile: { name, avatar: 'officer_m', color: '#2980b9' },
  progress: { ...progressWith(done), solved },
  meta: meta(metaPatch),
});

test('story order: detective first, then the briefing, then the chapter card', () => {
  assert.deepEqual(nextStoryBeat(CASE_01, stateWith({ name: null })), { kind: 'profile' });
  assert.deepEqual(nextStoryBeat(CASE_01, stateWith({ metaPatch: { introSeen: false, chaptersSeen: [] } })), { kind: 'intro' });
  assert.deepEqual(nextStoryBeat(CASE_01, stateWith({ metaPatch: { chaptersSeen: [] } })), { kind: 'chapterOpen', n: 1 });
  assert.equal(nextStoryBeat(CASE_01, stateWith()), null);
});

test('a finished chapter is wrapped up before the next one opens', () => {
  const s = stateWith({ done: chapterTasks(1) });
  assert.deepEqual(nextStoryBeat(CASE_01, s), { kind: 'chapterEnd', n: 1 });
  const claimed = stateWith({ done: chapterTasks(1), metaPatch: { chapterRewards: [1] } });
  assert.deepEqual(nextStoryBeat(CASE_01, claimed), { kind: 'chapterOpen', n: 2 });
});

test('after the arrest: the last chapter ends, then the epilogue plays once', () => {
  const all = CASE_01.tasks.map((t) => t.id);
  const solved = stateWith({ done: all, solved: true, metaPatch: { chaptersSeen: [1, 2], chapterRewards: [1] } });
  assert.deepEqual(nextStoryBeat(CASE_01, solved), { kind: 'chapterEnd', n: 2 });
  const ended = stateWith({ done: all, solved: true, metaPatch: { chaptersSeen: [1, 2], chapterRewards: [1, 2] } });
  assert.deepEqual(nextStoryBeat(CASE_01, ended), { kind: 'complete' });
  const summarised = { ...ended, meta: { ...ended.meta, completeSeen: true } };
  assert.deepEqual(nextStoryBeat(CASE_01, summarised), { kind: 'epilogue' });
  assert.equal(nextStoryBeat(CASE_01, { ...summarised, meta: { ...summarised.meta, epilogueSeen: true } }), null);
});

test('a failed case goes to the failed screen before anything else in the case', () => {
  const failed = stateWith({ done: chapterTasks(1) });
  const s = { ...failed, progress: { ...failed.progress, failed: true } };
  assert.deepEqual(nextStoryBeat(CASE_01, s), { kind: 'failed' });
});

test('isChapterComplete is true only when every task of that chapter is done', () => {
  assert.equal(isChapterComplete(CASE_01, progressWith([]), 1), false);
  assert.equal(isChapterComplete(CASE_01, progressWith(chapterTasks(1)), 1), true);
  assert.equal(isChapterComplete(CASE_01, progressWith(chapterTasks(1)), 2), false);
});

test('nextStep points at the first open task, or null when the case is done', () => {
  assert.equal(nextStep(CASE_01, progressWith([])).id, 'c1_scene_market');
  assert.equal(nextStep(CASE_01, progressWith(CASE_01.tasks.map((t) => t.id))), null);
});

test('every task writes a case note, and notes appear in the order tasks were done', () => {
  CASE_01.tasks.forEach((t) => assert.ok(t.journal && t.journal.length > 10, `${t.id} journal`));
  const notes = journal(CASE_01, progressWith(['c1_scene_market', 'c1_lab_body']));
  assert.deepEqual(notes.map((n) => n.taskId), ['c1_scene_market', 'c1_lab_body']);
  assert.equal(notes[1].text, CASE_01.tasks.find((t) => t.id === 'c1_lab_body').journal);
});

test('partners unlock when you meet them in the story', () => {
  const ids = (done) => partnersUnlocked(TEAM, progressWith(done)).map((p) => p.id);
  assert.deepEqual(ids([]), ['reyes']);
  assert.deepEqual(ids(['c1_lab_body']), ['reyes', 'lind']);
  assert.ok(ids(CASE_01.tasks.map((t) => t.id)).length >= 4);
  partnersUnlocked(TEAM, progressWith(CASE_01.tasks.map((t) => t.id))).forEach((p) => assert.ok(p.hints > 0));
});

test('team unlock steps exist in the case', () => {
  const taskIds = CASE_01.tasks.map((t) => t.id);
  Object.values(TEAM).forEach((m) => assert.ok(m.unlockTask === null || taskIds.includes(m.unlockTask), m.name));
});

test('the case has an intro, chapter openings and endings, and an epilogue with real speakers', () => {
  const scenes = [CASE_01.story.intro, CASE_01.story.epilogue,
    ...CASE_01.chapters.flatMap((c) => [c.opening, c.ending])];
  scenes.forEach((lines) => {
    assert.ok(Array.isArray(lines) && lines.length > 0);
    lines.forEach((line) => assert.ok(speakerOf(CASE_01, line.speaker), line.speaker));
  });
});

test('suspect profiles have the details shown on their card', () => {
  Object.values(CASE_01.suspects).forEach((s) => {
    ['age', 'height', 'weight', 'eyes', 'blood', 'job', 'bio'].forEach((k) => assert.ok(s[k], `${s.name} ${k}`));
  });
});

test('dialogue clue cards point at real evidence, suspects, traits or scenes', () => {
  const lines = [...CASE_01.tasks.flatMap((t) => t.dialogue ?? []), ...CASE_01.story.intro, ...CASE_01.story.epilogue,
    ...CASE_01.chapters.flatMap((c) => [...c.opening, ...c.ending]), ...CASE_01.confession];
  lines.flatMap((l) => l.cards ?? []).forEach(([kind, id]) => {
    const table = { evidence: CASE_01.evidence, suspect: CASE_01.suspects, trait: CASE_01.traits, victim: { victim: 1 }, scene: { harbour_workshop: 1, boat_shed: 1 } }[kind];
    assert.ok(table && table[id], `${kind}:${id}`);
  });
});
