import {quality} from './quality.js';
import {bindFeedback} from './feedback.js';
import {reactions} from './reactions.js';
import {createMesh, restore} from './mesh.js';
import {bindInput} from './input.js';
import {simulate, press, clock, SLEEP} from './physics.js';
import {renderer} from './renderer.js';
import {bindSettings} from './settings.js';

const canvas = document.querySelector('#scene');
const status = document.querySelector('#status');
const mesh = createMesh(), pointers = new Map();
const view = renderer(canvas, mesh, pointers);
const reaction = reactions();
const resolution = quality();
const feedback = bindFeedback(window, document.querySelector('#sound'), document.querySelector('#haptic'));
const clear = bindInput(canvas, mesh, pointers, view.hit, wake, f => {
  feedback();
  reaction.touch(performance.now());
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
  reaction.reset();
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
  if (pending) return;
  pending = true;
  last = performance.now();
  requestAnimationFrame(frame);
}
const labels = {idle: 'なでてにゃ', happy: 'ごろごろ…', surprised: 'にゃっ！', recovering: 'ふにゃ〜'};
function frame(now) {
  const elapsed = now - last;
  advance(elapsed / 1000);
  last = now;
  const moving = pointers.size > 0 || motion >= SLEEP;
  const mood = reaction.update(now, pointers);
  pending = moving || mood !== 'idle';
  if (!moving) restore(mesh.nodes);
  const label = labels[mood];
  if (status.textContent !== label) status.textContent = label;
  view.render(moving, settings.mesh, mood, resolution.sample(elapsed, moving, settings.light));
  if (pending) requestAnimationFrame(frame);
}
function resize() {
  clear();
  resolution.reset();
  view.resize(settings.light ? 1 : 1.75);
  wake();
}
new ResizeObserver(resize).observe(canvas);
window.addEventListener('blur', clear);
window.addEventListener('pagehide', reset);
document.addEventListener('visibilitychange', () => { if (document.hidden) reset(); });
changePet(settings.pet);
