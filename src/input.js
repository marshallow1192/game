import {W, H, locate} from './mesh.js';

export function point({clientX, clientY}, {left, top, width, height}) {
  const x = (clientX - left) * W / width;
  const y = (clientY - top) * H / height;
  return x >= 0 && x <= W && y >= 0 && y <= H ? {x, y} : null;
}

export function bindInput(canvas, mesh, pointers, hit, wake, onPress = () => {}) {
  const position = e => point(e, canvas.getBoundingClientRect());
  function end(id) {
    if (!pointers.delete(id)) return;
    if (id !== 'keyboard' && canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    wake();
  }
  function clear() {
    for (const id of pointers.keys()) end(id);
  }
  canvas.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    const p = position(e);
    const anchor = p && locate(mesh, p);
    if (!anchor || !hit(anchor)) return;
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    const finger = {...anchor, ...p};
    pointers.set(e.pointerId, finger);
    onPress(finger);
    wake();
  });
  canvas.addEventListener('pointermove', e => {
    const finger = pointers.get(e.pointerId);
    if (!finger) return;
    const p = position(e);
    if (!p || (e.pointerType === 'mouse' && !(e.buttons & 1))) return end(e.pointerId);
    Object.assign(finger, p);
    wake();
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(type, e => end(e.pointerId));
  }
  const keys = {ArrowLeft: [-85, 0], ArrowRight: [85, 0], ArrowUp: [0, -85],
    ArrowDown: [0, 85], Enter: [0, 0], ' ': [0, 0]};
  canvas.addEventListener('keydown', e => {
    if (!Object.hasOwn(keys, e.key)) return;
    e.preventDefault();
    if (e.repeat) return;
    const [dx, dy] = keys[e.key];
    const finger = {ax: 320, ay: 250, x: 320 + dx, y: 250 + dy};
    pointers.set('keyboard', finger);
    onPress(finger);
    wake();
  });
  canvas.addEventListener('keyup', e => { if (Object.hasOwn(keys, e.key)) end('keyboard'); });
  canvas.addEventListener('blur', () => end('keyboard'));
  return clear;
}
