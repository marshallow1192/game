import test from 'node:test';
import assert from 'node:assert/strict';
import {createMesh, minArea, restore} from '../src/mesh.js';
import {simulate, press, clock, DT, SLEEP} from '../src/physics.js';

const defaults = {soft: .7, bounce: .6, radius: .55};
const drag = {ax: 320, ay: 268, x: 380, y: 268};
test('local drag and release within three seconds', () => {
  const {nodes} = createMesh();
  for (let i = 0; i < 120; i++) simulate(nodes, [drag], defaults);
  assert.ok(nodes[220].dx > 15 && Math.abs(nodes[0].dx) < 1);
  let motion;
  for (let i = 0; i < 360; i++) motion = simulate(nodes, [], defaults);
  assert.ok(motion < .12);
});

test('fixed step is frame-rate independent and limits catch-up', () => {
  for (const hz of [30, 60, 90, 120, 144]) {
    let ticks = 0;
    const advance = clock(() => ticks++);
    for (let i = 0; i < hz; i++) advance(1/hz);
    assert.equal(ticks, 120);
    for (const t of [-1, NaN, Infinity, 0, 60]) advance(t);
    assert.equal(ticks, 128);
  }
});

test('tap between frames, invalid state recovery and reset', () => {
  const {nodes} = createMesh();
  press(nodes, drag, defaults);
  assert.ok(simulate(nodes, [], defaults) > 1);
  for (const bad of [NaN, Infinity]) {
    nodes[99].vx = bad;
    assert.equal(simulate(nodes, [], defaults), null);
    assert.ok(nodes.every(n => !(n.dx || n.dy || n.vx || n.vy)));
  }
});

test('opposing fingers, extreme pulls and release across slider ranges', () => {
  const {nodes} = createMesh();
  let worst = 0, area = 1;
  for (const soft of [0, .5, 1]) for (const bounce of [0, .5, 1]) {
    for (const radius of [0, .5, 1]) {
      const settings = {soft, bounce, radius};
      restore(nodes);
      const fingers = [-1, 1].map(sign => ({...drag, ax: 320 + sign * 48}));
      for (let i = 0; i < 150; i++) {
        const pull = i < 50 ? 280 : i < 100 ? -280 : 250 * Math.sin(i);
        fingers[0].x = 320 + pull;
        fingers[1].x = 320 - pull;
        fingers[1].y = 268 + pull;
        assert.ok(simulate(nodes, fingers, settings) > 0);
        area = Math.min(area, minArea(nodes));
      }
      let ticks = 0;
      while (ticks < 360 && simulate(nodes, [], settings) >= SLEEP) ticks++;
      assert.ok(ticks < 360);
      worst = Math.max(worst, ticks + 1);
    }
  }
  assert.ok(area >= .18);
  console.log({worstSeconds: worst * DT, minAreaRatio: area});
});
