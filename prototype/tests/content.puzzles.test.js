// Pure solve-check logic for the clock, waveform and custody puzzles, run against the real case data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CASE_02 } from '../src/data/case02.js';
import { CASE_03 } from '../src/data/case03.js';
import { CASE_04 } from '../src/data/case04.js';
import {
  parseTime, formatTime, stepClock, trueClockMinutes, isClockSet, clockDirection, trueMinutes, correctOrder, isOrderCorrect, wrongSlots,
  isWaveformSolved, wrongWaveformSlots, custodyOrder, isCustodyOrdered, custodyLinks, gapKey, linkMinutes, isGapSelectionCorrect,
  gapSelectionScore, shuffleUnsolved,
} from '../src/screens/puzzles/logic.js';
import { WAVE_PATTERNS, buildFragments } from '../src/screens/puzzles/waveformData.js';
import { makeRng } from './helpers.js';

const puzzleOf = (c, kind) => c.tasks.find((t) => t.puzzle?.kind === kind).puzzle;

test('time helpers parse, format and wrap around midnight', () => {
  assert.equal(parseTime('23:48'), 1428);
  assert.equal(formatTime(1428), '23:48');
  assert.equal(formatTime(stepClock(1438, 10)), '00:08');
  assert.equal(formatTime(stepClock(5, -10)), '23:55');
  assert.throws(() => parseTime('midnight'));
});

test('clock: the camera stamp 23:58 on a clock ten minutes fast is 23:48', () => {
  const { clock } = puzzleOf(CASE_02, 'clock');
  assert.equal(formatTime(trueClockMinutes(clock)), '23:48');
  assert.ok(isClockSet(parseTime('23:48'), clock));
  assert.ok(!isClockSet(parseTime('23:58'), clock), 'leaving the dial alone is wrong');
  assert.ok(!isClockSet(parseTime('23:38'), clock), 'correcting twice is wrong');
  assert.equal(clockDirection(parseTime('23:58'), clock), 'ahead');
  assert.equal(clockDirection(parseTime('23:30'), clock), 'behind');
  assert.equal(clockDirection(parseTime('23:48'), clock), 'ok');
});

test('clock: the timeline only works once the fast-clock stamp is corrected', () => {
  const p = puzzleOf(CASE_02, 'clock');
  const offset = p.clock.offsetMinutes;
  const right = correctOrder(p.events, offset);
  assert.deepEqual(right, ['due', 'crate', 'castoff', 'june', 'photo', 'click', 'radio']);
  assert.ok(isOrderCorrect(right, p.events, offset));
  const naive = correctOrder(p.events, 0);
  assert.notDeepEqual(naive, right, 'the uncorrected order is different');
  assert.ok(!isOrderCorrect(naive, p.events, offset));
  assert.ok(!isOrderCorrect([...right].reverse(), p.events, offset));
  assert.ok(!isOrderCorrect(right.slice(0, 3), p.events, offset), 'a partial order is not solved');
  assert.deepEqual(wrongSlots(naive, right), [4, 5, 6].filter((i) => naive[i] !== right[i]));
  assert.equal(trueMinutes(p.events.find((e) => e.id === 'photo'), offset), parseTime('23:48'));
  assert.equal(new Set(p.events.map((e) => trueMinutes(e, offset))).size, p.events.length, 'no ties');
});

test('clock: the departure in the puzzle matches the story (sailed 23:40, key at 23:52)', () => {
  const { events } = puzzleOf(CASE_02, 'clock');
  assert.equal(events.find((e) => e.id === 'castoff').stamp, '23:40');
  assert.equal(events.find((e) => e.id === 'click').stamp, '23:52');
  assert.equal(events.find((e) => e.id === 'due').stamp, '23:30');
});

test('waveform: right pattern in every slot solves it; swapping, blanks and decoys do not', () => {
  const p = puzzleOf(CASE_03, 'waveform');
  const right = p.slots.map((s) => s.pattern);
  assert.ok(isWaveformSolved(right, p.slots));
  const swapped = [...right];
  [swapped[0], swapped[1]] = [swapped[1], swapped[0]];
  assert.ok(!isWaveformSolved(swapped, p.slots));
  assert.deepEqual(wrongWaveformSlots(swapped, p.slots), [0, 1]);
  assert.ok(!isWaveformSolved([...right.slice(0, -1), null], p.slots));
  const withDecoy = [...right];
  withDecoy[1] = 'host_open_b';
  assert.ok(!isWaveformSolved(withDecoy, p.slots), 'a similar decoy is rejected');
  assert.deepEqual(wrongWaveformSlots(withDecoy, p.slots), [1]);
});

test('waveform: the two identical bell fragments are interchangeable, and every shape is defined', () => {
  const p = puzzleOf(CASE_03, 'waveform');
  const bells = p.slots.map((s, i) => (s.pattern === 'bell' ? i : -1)).filter((i) => i >= 0);
  assert.equal(bells.length, 2);
  const frags = buildFragments(p);
  assert.equal(frags.length, p.slots.length + p.decoys.length);
  assert.equal(new Set(frags.map((f) => f.fid)).size, frags.length);
  [...p.slots.map((s) => s.pattern), ...p.decoys].forEach((pattern) => {
    const shape = WAVE_PATTERNS[pattern];
    assert.ok(shape && shape.words, pattern);
    assert.equal(shape.bars.length, 12);
    assert.ok(shape.bars.every((v) => v > 0 && v <= 1));
  });
  const decoyShapes = p.decoys.map((d) => JSON.stringify(WAVE_PATTERNS[d].bars));
  p.slots.forEach((s) => assert.ok(!decoyShapes.includes(JSON.stringify(WAVE_PATTERNS[s.pattern].bars)), 'decoys look different'));
});

test('custody: only the true order solves it and the hidden-time records are placed by their notes', () => {
  const p = puzzleOf(CASE_04, 'custody');
  const right = custodyOrder(p.items);
  assert.deepEqual(right, ['donor_seal', 'intake_photo', 'handover_ada', 'loupe_note', 'handover_leon', 'display_seal', 'judging_photo']);
  assert.ok(isCustodyOrdered(right, p.items));
  assert.ok(!isCustodyOrdered([...right].reverse(), p.items));
  const swapped = [...right];
  [swapped[4], swapped[5]] = [swapped[5], swapped[4]];
  assert.ok(!isCustodyOrdered(swapped, p.items));
  assert.ok(!isCustodyOrdered(right.slice(1), p.items));
  const timed = p.items.filter((i) => i.time);
  timed.slice(1).forEach((item, i) => assert.ok(parseTime(item.time) > parseTime(timed[i].time), 'written times ascend with rank'));
  assert.equal(new Set(p.items.map((i) => i.rank)).size, p.items.length);
  p.items.filter((i) => !i.time).forEach((i) => assert.ok(i.note.length > 10, `${i.id} has a note`));
});

test('custody: the unwitnessed links are exactly the two that nobody else watched', () => {
  const p = puzzleOf(CASE_04, 'custody');
  const right = custodyOrder(p.items);
  const links = custodyLinks(right);
  assert.equal(links.length, p.items.length - 1);
  const keys = p.gaps.map(([a, b]) => gapKey(a, b));
  keys.forEach((k) => assert.ok(links.some((l) => l.key === k), `${k} is a real link`));
  assert.ok(isGapSelectionCorrect(keys, p.gaps));
  assert.ok(isGapSelectionCorrect([...keys].reverse(), p.gaps));
  assert.ok(!isGapSelectionCorrect([keys[0]], p.gaps), 'one of two');
  assert.ok(!isGapSelectionCorrect([...keys, links[2].key], p.gaps), 'an extra link');
  assert.ok(!isGapSelectionCorrect([], p.gaps));
  assert.deepEqual(gapSelectionScore([keys[0], links[2].key], p.gaps), { right: 1, wrong: 1, missing: 1 });
  const byId = new Map(p.items.map((i) => [i.id, i]));
  p.gaps.forEach(([from]) => assert.match(byId.get(from).holder, /alone/i));
  links.filter((l) => !keys.includes(l.key)).forEach((l) => assert.doesNotMatch(byId.get(l.from).holder, /alone/i));
  assert.equal(linkMinutes(byId.get('donor_seal'), byId.get('intake_photo')), 50);
  assert.equal(linkMinutes(byId.get('intake_photo'), byId.get('handover_ada')), null);
  Object.keys(p.gapNotes).forEach((k) => assert.ok(keys.includes(k)));
});

test('shuffleUnsolved never returns the solved arrangement', () => {
  const rng = makeRng(7);
  const solved = ['a', 'b', 'c', 'd'];
  for (let i = 0; i < 40; i += 1) {
    const out = shuffleUnsolved(solved, rng, (list) => list.join('') === 'abcd');
    assert.notEqual(out.join(''), 'abcd');
    assert.equal([...out].sort().join(''), 'abcd');
  }
});
