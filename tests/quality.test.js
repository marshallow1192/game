import test from 'node:test';
import assert from 'node:assert/strict';
import {quality} from '../src/quality.js';

test('sustained slow motion lowers the pixel budget, idle restores full detail', () => {
  const {sample, reset} = quality();
  for (let i = 0; i < 60; i++) assert.equal(sample(i % 3 ? 16 : 34, true), 1.75);
  for (let i = 0; i < 11; i++) assert.equal(sample(34, true), 1.75);
  assert.equal(sample(34, true), 1.25);
  for (let i = 0; i < 12; i++) sample(40, true);
  assert.equal(sample(16, true), 1);
  assert.equal(sample(17, false), 1.75);
  assert.equal(sample(17, false, true), 1);
  reset();
  assert.equal(sample(400, true), 1.75);
});
