import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SETTINGS, SETTING_CHOICES, parseSettings, updateSetting, textDelayMs,
} from '../src/logic/settings.js';

test('parseSettings returns the defaults when nothing is saved', () => {
  assert.deepEqual(parseSettings(null), { settings: DEFAULT_SETTINGS, error: null });
});

test('parseSettings keeps valid values and drops unknown keys', () => {
  const raw = JSON.stringify({ textSpeed: 'fast', sound: false, volume: 0.25, hacker: true });
  const { settings, error } = parseSettings(raw);
  assert.equal(error, null);
  assert.equal(settings.textSpeed, 'fast');
  assert.equal(settings.sound, false);
  assert.equal(settings.volume, 0.25);
  assert.equal('hacker' in settings, false);
});

test('parseSettings replaces invalid values with defaults and clamps volume', () => {
  const raw = JSON.stringify({ textSpeed: 'warp', relaxed: 'yes', volume: 7 });
  const { settings } = parseSettings(raw);
  assert.equal(settings.textSpeed, DEFAULT_SETTINGS.textSpeed);
  assert.equal(settings.relaxed, DEFAULT_SETTINGS.relaxed);
  assert.equal(settings.volume, 1);
});

test('parseSettings reports broken JSON and falls back to defaults', () => {
  const { settings, error } = parseSettings('{nope');
  assert.deepEqual(settings, DEFAULT_SETTINGS);
  assert.ok(error);
});

test('updateSetting returns a new object and rejects bad keys or values', () => {
  const next = updateSetting(DEFAULT_SETTINGS, 'textSize', 'large');
  assert.equal(next.textSize, 'large');
  assert.notEqual(next, DEFAULT_SETTINGS);
  assert.equal(DEFAULT_SETTINGS.textSize, 'normal');
  assert.throws(() => updateSetting(DEFAULT_SETTINGS, 'nope', 1), /Unknown setting/);
  assert.throws(() => updateSetting(DEFAULT_SETTINGS, 'textSize', 'huge'), /Invalid value/);
  assert.throws(() => updateSetting(DEFAULT_SETTINGS, 'sound', 'on'), /Invalid value/);
  assert.equal(updateSetting(DEFAULT_SETTINGS, 'volume', -3).volume, 0);
});

test('every choice list contains its default', () => {
  Object.entries(SETTING_CHOICES).forEach(([key, choices]) => assert.ok(choices.includes(DEFAULT_SETTINGS[key]), key));
});

test('textDelayMs is slower for slow text and zero for instant', () => {
  assert.ok(textDelayMs('slow') > textDelayMs('normal'));
  assert.ok(textDelayMs('normal') > textDelayMs('fast'));
  assert.equal(textDelayMs('instant'), 0);
  assert.equal(textDelayMs('bogus'), textDelayMs('normal'));
});
