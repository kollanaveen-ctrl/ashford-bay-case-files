import test from 'node:test';
import assert from 'node:assert/strict';
import { fillTemplate, validatePlayerName, NAME_MIN, NAME_MAX } from '../src/logic/text.js';

test('fillTemplate replaces known placeholders and leaves unknown ones', () => {
  assert.equal(fillTemplate('Welcome, Officer {player}!', { player: 'Asha' }), 'Welcome, Officer Asha!');
  assert.equal(fillTemplate('{player} meets {nobody}', { player: 'Asha' }), 'Asha meets {nobody}');
  assert.equal(fillTemplate('No placeholders', {}), 'No placeholders');
});

test('validatePlayerName trims and collapses spaces', () => {
  assert.deepEqual(validatePlayerName('  Asha   Rao '), { ok: true, value: 'Asha Rao', error: null });
});

test('validatePlayerName accepts letters from any language', () => {
  assert.equal(validatePlayerName('Zoë').ok, true);
  assert.equal(validatePlayerName('नवीन').ok, true);
  assert.equal(validatePlayerName("O'Neil-2").ok, true);
});

test('validatePlayerName rejects too short, too long and odd characters', () => {
  assert.equal(validatePlayerName('A').ok, false);
  assert.equal(validatePlayerName('x'.repeat(NAME_MAX + 1)).ok, false);
  assert.equal(validatePlayerName('<script>').ok, false);
  assert.equal(validatePlayerName(42).ok, false);
  assert.match(validatePlayerName('').error, new RegExp(String(NAME_MIN)));
});
