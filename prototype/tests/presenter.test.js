import test from 'node:test';
import assert from 'node:assert/strict';
import { presenterMode } from '../src/logic/presenter.js';

test('?demo turns presenter mode on and asks to remember it for this tab', () => {
  assert.deepEqual(presenterMode('?demo', null), { on: true, remember: '1' });
  assert.deepEqual(presenterMode('?x=1&demo=1', null), { on: true, remember: '1' });
});

test('?demo=off turns presenter mode off and forgets it', () => {
  assert.deepEqual(presenterMode('?demo=off', '1'), { on: false, remember: null });
});

test('without the link, presenter mode follows what this tab remembered', () => {
  assert.deepEqual(presenterMode('', '1'), { on: true, remember: '1' });
  assert.deepEqual(presenterMode('', null), { on: false, remember: null });
  assert.deepEqual(presenterMode('?ai-debug', 'garbage'), { on: false, remember: null });
});
