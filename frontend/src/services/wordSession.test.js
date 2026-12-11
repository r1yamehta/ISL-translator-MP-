import { test } from 'node:test';
import assert from 'node:assert/strict';
import { appendLetter, backspace, finalize } from './wordSession.js';

test('explicitly selected letters form and edit a word', () => {
  let word = '';
  for (const letter of ['C', 'A', 'T']) word = appendLetter(word, letter);
  assert.deepEqual(finalize(word), { source: 'fingerspelling', text: 'CAT', status: 'confirmed' });
  assert.equal(backspace(word), 'CA');
  assert.equal(finalize('').status, 'empty');
  assert.throws(() => appendLetter(word, 'CAT'));
  assert.throws(() => appendLetter(word, ' '));
});
