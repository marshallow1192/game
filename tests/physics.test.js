import test from 'node:test';
import assert from 'node:assert/strict';
import {createMesh} from '../src/mesh.js';
import {simulate} from '../src/physics.js';

const defaults = {soft: .7, bounce: .6, radius: .55};
const drag = {ax: 320, ay: 268, x: 380, y: 268};
test('local drag and release within three seconds', () => {
  const {nodes} = createMesh();
  for (let i = 0; i < 120; i++) simulate(nodes, [drag], defaults, 1/120);
  assert.ok(nodes[220].dx > 15 && Math.abs(nodes[0].dx) < 1);
  let motion;
  for (let i = 0; i < 360; i++) motion = simulate(nodes, [], defaults, 1/120);
  assert.ok(motion < .12);
});
