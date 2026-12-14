import test from 'node:test';
import assert from 'node:assert/strict';
import { validateRivalOutput, validateSuspectOutput, validateExplainOutput, sentenceCount, textProblems } from '../src/ai/validate.js';
import { CASE_01, AT_DEDUCTION, LATE } from './aiFixtures.js';

const allowed = { eligibleIds: ['case01_note_inference'], retrievedIds: ['c1_note_signed_e'], caseData: CASE_01, progress: AT_DEDUCTION };
const good = {
  status: 'challenge', challengeId: 'case01_note_inference', rivalLine: 'An initial is a lead, Officer. Prove you know the difference.',
  question: 'Does the E prove who wrote it?', sourceIds: ['c1_note_signed_e'], skillTag: 'observation_vs_inference',
};

test('a valid rival output passes', () => {
  const r = validateRivalOutput(good, allowed);
  assert.equal(r.ok, true, r.errors.join());
  assert.equal(r.value.challengeId, 'case01_note_inference');
});

test('unknown challenge ids and fact ids are rejected', () => {
  assert.equal(validateRivalOutput({ ...good, challengeId: 'made_up' }, allowed).ok, false);
  assert.match(validateRivalOutput({ ...good, sourceIds: ['c1_solution'] }, allowed).errors.join(), /sourceIds/);
  assert.equal(validateRivalOutput({ ...good, skillTag: 'mind_reading' }, allowed).ok, false);
  assert.equal(validateRivalOutput({ ...good, status: 'win' }, allowed).ok, false);
  assert.equal(validateRivalOutput('text', allowed).ok, false);
  assert.equal(validateRivalOutput({ ...good, sourceIds: 'x' }, allowed).ok, false);
});

test('need_evidence is refused while challenges are available', () => {
  assert.equal(validateRivalOutput({ ...good, status: 'need_evidence', challengeId: null }, allowed).ok, false);
  assert.equal(validateRivalOutput({ ...good, status: 'need_evidence', challengeId: null, question: '' }, { ...allowed, eligibleIds: [] }).ok, true);
});

test('over-long text is rejected', () => {
  assert.equal(validateRivalOutput({ ...good, rivalLine: 'x'.repeat(261) }, allowed).ok, false);
  assert.equal(validateRivalOutput({ ...good, question: 'x'.repeat(201) }, allowed).ok, false);
  assert.equal(validateSuspectOutput({ reply: 'One. Two. Three. Four.', sourceIds: [] }, allowed).ok, false);
  assert.equal(validateSuspectOutput({ reply: 'y'.repeat(321), sourceIds: [] }, allowed).ok, false);
  assert.equal(validateExplainOutput({ line: 'One. Two. Three.', sourceIds: [] }, allowed).ok, false);
});

test('culprit reveals and guilt claims are rejected before the case is solved', () => {
  ['The killer is Eli Brandt.', 'Eli Brandt killed Tom.', 'He is guilty, Officer.', 'Fine, I confess.']
    .forEach((rivalLine) => assert.equal(validateRivalOutput({ ...good, rivalLine }, allowed).ok, false, rivalLine));
  assert.equal(validateSuspectOutput({ reply: 'I did it. I hit him.', sourceIds: [] }, allowed).ok, false);
  assert.equal(validateSuspectOutput({ reply: 'I did it.', sourceIds: [] }, { ...allowed, progress: { ...LATE, solved: true } }).ok, true);
});

test('undiscovered suspects and spoiler terms are rejected', () => {
  assert.equal(validateRivalOutput({ ...good, rivalLine: 'Ask Sally Quinn about her boat.' }, allowed).ok, false);
  assert.equal(validateRivalOutput({ ...good, rivalLine: 'Ask Sally Quinn about her boat.' }, { ...allowed, progress: LATE }).ok, true);
  assert.equal(validateRivalOutput({ ...good, rivalLine: 'The Tidecaller is watching.' }, allowed).ok, false);
});

test('HTML, markdown and links are rejected', () => {
  ['<b>Look</b> at this.', 'Look at **this**.', 'See https://example.com now.', 'Visit www.example.org.', 'A [link](x).']
    .forEach((rivalLine) => assert.equal(validateRivalOutput({ ...good, rivalLine }, allowed).ok, false, rivalLine));
});

test('suspect output: emotion and ids are checked', () => {
  assert.equal(validateSuspectOutput({ reply: 'I waited an hour.', emotion: 'defensive', sourceIds: ['c1_note_signed_e'] }, allowed).ok, true);
  assert.equal(validateSuspectOutput({ reply: 'I waited.', emotion: 'ecstatic', sourceIds: [] }, allowed).ok, false);
  assert.equal(validateSuspectOutput({ reply: '', sourceIds: [] }, allowed).ok, false);
  assert.equal(validateSuspectOutput(null, allowed).ok, false);
  assert.equal(validateExplainOutput([], allowed).ok, false);
});

test('helpers', () => {
  assert.equal(sentenceCount('One. Two! Three? Four'), 4);
  assert.deepEqual(textProblems('Plain words.', 'x'), []);
});
