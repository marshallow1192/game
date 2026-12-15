import test from 'node:test';
import assert from 'node:assert/strict';
import {createMesh, locate, W, H} from '../src/mesh.js';
import {bindInput, point} from '../src/input.js';

test('logical coordinates after resize, including offset and bounds', () => {
  for (const scale of [.4, 1, 1.5]) {
    const rect = {left: 30, top: 70, width: W * scale, height: H * scale};
    assert.deepEqual(point({clientX: 30 + 320 * scale, clientY: 70 + 275 * scale}, rect),
      {x: 320, y: 275});
    assert.equal(point({clientX: 29, clientY: 200}, rect), null);
  }
});

test('deformed surface maps back to its original texture', () => {
  const mesh = createMesh();
  assert.equal(mesh.nodes.length, 441);
  assert.equal(mesh.triangles.length, 800);
  mesh.nodes[0].dx = 10;
  assert.equal(locate(mesh, {x: 97, y: 28}).ax, 92);
  assert.equal(locate(mesh, {x: 83, y: 28}), null);
});

test('miss, dual press, independent drag, cancellation, lost capture, exit and reset', () => {
  const canvas = new EventTarget(), captured = new Set(), pointers = new Map();
  canvas.getBoundingClientRect = () => ({left: 0, top: 0, width: W, height: H});
  canvas.setPointerCapture = id => captured.add(id);
  canvas.hasPointerCapture = id => captured.has(id);
  canvas.releasePointerCapture = id => captured.delete(id);
  const clear = bindInput(canvas, createMesh(), pointers, p => p.u > 100, () => {});
  const send = (type, id, x = 300) => canvas.dispatchEvent(Object.assign(new Event(type),
    {pointerId: id, button: 0, clientX: x, clientY: 220}));
  send('pointerdown', 1, 110);
  assert.equal(pointers.size, 0);
  send('pointerdown', 1);
  send('pointerdown', 2, 380);
  send('pointermove', 1, 330);
  assert.equal(pointers.get(1).x, 330);
  assert.equal(pointers.get(2).x, 380);
  send('pointercancel', 1);
  assert.equal(pointers.size, 1);
  send('lostpointercapture', 2);
  assert.equal(pointers.size, 0);
  send('pointerdown', 3);
  send('pointermove', 3, 700);
  assert.equal(pointers.size, 0);
  send('pointerdown', 4);
  clear();
  assert.equal(pointers.size + captured.size, 0);
});
