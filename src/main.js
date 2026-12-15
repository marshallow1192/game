import {createMesh, restore} from './mesh.js';
import {bindInput} from './input.js';
import {simulate, press, clock, SLEEP} from './physics.js';
import {renderer} from './renderer.js';
import {bindSettings} from './settings.js';

const canvas = document.querySelector('#scene');
const status = document.querySelector('#status');
const mesh = createMesh(), pointers = new Map();
const view = renderer(canvas, mesh, pointers);
const clear = bindInput(canvas, mesh, pointers, view.hit, wake, f => {
  press(mesh.nodes, f, settings);
  motion = 1;
});
const settings = bindSettings(changePet, reset, wake, resize);
let last = 0, pending = false, motion = 0;
const advance = clock(() => {
  motion = simulate(mesh.nodes, pointers, settings);
  if (motion === null) reset();
});

function reset() {
  clear();
  motion = 0;
  restore(mesh.nodes);
  wake();
}
async function changePet(key) {
  try {
    if (await view.loadPet(key)) reset();
  } catch {
    status.textContent = '猫の画像を読み込めませんでした';
  }
}
function wake() {
  const label = pointers.size ? pointers.size + ' 点で操作中' : 'タッチ待機中';
  if (status.textContent !== label) status.textContent = label;
  if (pending) return;
  pending = true;
  last = performance.now();
  requestAnimationFrame(frame);
}
function frame(now) {
  advance((now - last) / 1000);
  last = now;
  pending = pointers.size > 0 || motion >= SLEEP;
  if (!pending) restore(mesh.nodes);
  view.render(pending, settings.mesh);
  if (pending) requestAnimationFrame(frame);
}
function resize() {
  clear();
  view.resize(settings.light ? 1 : 1.75);
  wake();
}
new ResizeObserver(resize).observe(canvas);
window.addEventListener('blur', clear);
window.addEventListener('pagehide', reset);
document.addEventListener('visibilitychange', () => { if (document.hidden) reset(); });
changePet(settings.pet);
