import test from 'node:test';
import assert from 'node:assert/strict';
import {createMesh, W, H, T} from '../src/mesh.js';
import {rasterize} from '../src/raster.js';

function buffer(ratio) {
  const width = Math.ceil(W * ratio), height = Math.ceil(H * ratio);
  return {width, height, data: new Uint8ClampedArray(width * height * 4)};
}

test('shared edges have no holes, including during deformation at fractional DPR', () => {
  const {nodes, triangles} = createMesh();
  const source = new Uint8ClampedArray(T*T*4).fill(255);
  for (const n of nodes) {
    n.dx = 22 * Math.sin(n.y / 120);
    n.dy = 19 * Math.cos(n.x / 90);
  }
  for (const ratio of [.565625, 1, 1.75]) {
    const out = buffer(ratio);
    rasterize(out, source, ratio, nodes, triangles);
    for (let row = Math.ceil(60*ratio); row < 480*ratio; row++) {
      for (let col = Math.ceil(110*ratio); col < 530*ratio; col++) {
        assert.equal(out.data[(row*out.width + col)*4 + 3], 255);
      }
    }
    rasterize(out, source, ratio, nodes, []);
    assert.ok(out.data.every(v => v === 0));
  }
});

test('half-transparent boundaries retain color without dark fringes', () => {
  const {nodes, triangles} = createMesh();
  const source = new Uint8ClampedArray(T*T*4);
  const target = buffer(1);
  for (let y = 0; y < T; y++) for (let x = 0; x < T/2; x++) {
    const p = (y*T+x)*4;
    source[p] = source[p+3] = 255;
  }
  for (const n of nodes) n.dx = .5;
  rasterize(target, source, 1, nodes, triangles);
  const p = (200*W+320)*4;
  assert.deepEqual([...target.data.slice(p, p+4)], [255, 0, 0, 128]);
});
