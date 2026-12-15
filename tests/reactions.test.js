import test from 'node:test';
import assert from 'node:assert/strict';
import {reactions} from '../src/reactions.js';

test('expression hysteresis, minimum duration, recovery and reset', () => {
  const r = reactions(), f = {x: 120, y: 0, ax: 0, ay: 0};
  const p = new Map([[1,f]]);
  r.touch(0);
  assert.equal(r.update(90, p), 'happy');
  assert.equal(r.update(150, p), 'surprised');
  f.x = 74;
  assert.equal(r.update(310, p), 'surprised');
  f.x = 40;
  assert.equal(r.update(320, p), 'happy');
  p.clear();
  assert.equal(r.update(340, p), 'happy');
  assert.equal(r.update(490, p), 'recovering');
  assert.equal(r.update(940, p), 'idle');
  r.touch(960);
  r.reset();
  assert.equal(r.update(961, p), 'idle');
});
