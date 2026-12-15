import {createMesh, restore, clamp} from './mesh.js';
import {bindInput} from './input.js';
import {simulate} from './physics.js';
import {renderer} from './renderer.js';
import {bindSettings} from './settings.js';

const canvas = document.querySelector('#scene');
const status = document.querySelector('#status');
const mesh = createMesh(), pointers = new Map();
const view = renderer(canvas, mesh, pointers);
const clear = bindInput(canvas, mesh, pointers, view.hit, wake);
const settings = bindSettings(changePet, reset, wake);
let last = 0, pending = false;

function reset() {
  clear();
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
  const dt = clamp((now - last) / 1000, 0, .035);
  last = now;
  const steps = Math.max(1, Math.ceil(dt / .008));
  let motion = 0;
  for (let i = 0; i < steps; i++) motion = simulate(mesh.nodes, pointers, settings, dt / steps);
  pending = pointers.size > 0 || motion >= .12;
  if (!pending) restore(mesh.nodes);
  view.render(motion, settings.mesh);
  if (pending) requestAnimationFrame(frame);
}
new ResizeObserver(() => {
  clear();
  view.resize();
  wake();
}).observe(canvas);
window.addEventListener('blur', clear);
window.addEventListener('pagehide', reset);
document.addEventListener('visibilitychange', () => { if (document.hidden) reset(); });
changePet('ginger');
