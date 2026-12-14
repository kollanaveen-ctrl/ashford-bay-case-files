import test from 'node:test';
import assert from 'node:assert/strict';
import { TEAM } from '../src/data/team.js';
import { SKILL_TAGS } from '../src/ai/kb.js';
import { CASE_01, TASK } from './aiFixtures.js';

const text = JSON.stringify({ CASE_01, TEAM });

test('no player-facing "Ashford Bay" text remains in Case 1 or the team', () => {
  assert.ok(!/Ashford Bay/.test(text));
  assert.match(CASE_01.story.epilogue.at(-1).text, /North Quay isn't done with you/);
});

test('the note is a lead, not proof', () => {
  const puzzle = CASE_01.tasks.find((t) => t.id === 'c1_puzzle_note');
  assert.ok(!/points to Eli/i.test(puzzle.journal));
  assert.ok(!/No doubt about it/.test(text));
});

test('Rowan Vale exists, is not a search partner, and is introduced in the puzzle', () => {
  assert.equal(TEAM.rival.name, 'Rowan Vale');
  assert.equal(TEAM.rival.hints, null);
  assert.ok(CASE_01.tasks.find((t) => t.id === 'c1_puzzle_note').dialogue.some((l) => l.speaker === 'rival'));
});

test('the deduction task gates the arrest', () => {
  const task = CASE_01.tasks.find((t) => t.id === TASK);
  assert.equal(task.type, 'deduction');
  assert.deepEqual(task.requires, ['c1_puzzle_note']);
  assert.ok(CASE_01.tasks.find((t) => t.id === 'c2_arrest').requires.includes(TASK));
});

test('challenges: at least 3, levels 1-3, at least 2 skills, exactly one correct option, valid facts', () => {
  const list = CASE_01.challenges.filter((c) => c.taskId === TASK);
  assert.ok(list.length >= 3);
  assert.deepEqual([...new Set(list.map((c) => c.level))].sort(), [1, 2, 3]);
  assert.ok(new Set(list.map((c) => c.skillTag)).size >= 2);
  const factIds = new Set(CASE_01.kb.map((f) => f.id));
  list.forEach((c) => {
    assert.ok(SKILL_TAGS.includes(c.skillTag), c.id);
    assert.equal(c.options.filter((o) => o.correct).length, 1, c.id);
    [...c.sourceIds, ...c.requiresFacts].forEach((id) => assert.ok(factIds.has(id), `${c.id}: ${id}`));
    c.options.forEach((o) => assert.ok(!/Sally|Nora/.test(o.text), 'options never name undiscovered suspects'));
  });
});

test('kb facts are well formed; solution facts are spoilers', () => {
  const taskIds = new Set(CASE_01.tasks.map((t) => t.id));
  const speakers = new Set(['rival', 'reyes', ...Object.keys(CASE_01.suspects)]);
  assert.ok(CASE_01.kb.length >= 15 && CASE_01.kb.length <= 25);
  assert.equal(new Set(CASE_01.kb.map((f) => f.id)).size, CASE_01.kb.length);
  CASE_01.kb.forEach((f) => {
    assert.equal(f.caseId, 'case01');
    assert.ok(!f.unlock || taskIds.has(f.unlock.task), f.id);
    f.characterIds.forEach((c) => assert.ok(speakers.has(c), `${f.id}: ${c}`));
  });
  ['c1_solution', 'c1_confession_move'].forEach((id) => assert.equal(CASE_01.kb.find((f) => f.id === id).spoiler, true));
});

test('case metadata and interrogation profiles follow the contract', () => {
  assert.equal(CASE_01.difficulty, 'Beginner');
  assert.equal(CASE_01.culpritLabel, 'killer');
  assert.deepEqual(CASE_01.arrestEvidence, ['iron_bar', 'life_ring']);
  ['nora', 'eli', 'sally'].forEach((id) => {
    const s = CASE_01.suspects[id];
    ['ageRange', 'occupation', 'background', 'personality', 'relation', 'motive', 'alibi', 'speech'].forEach((k) => assert.ok(s[k], `${id}.${k}`));
    const p = CASE_01.interrogation[id];
    assert.ok(p.presets.length >= 3);
    Object.keys(p.evidenceReactions).forEach((e) => assert.ok(CASE_01.evidence[e], `${id}: ${e}`));
  });
});
