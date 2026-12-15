import {clamp, protectShape, restore} from './mesh.js';

export const DT = 1 / 120;
export const SLEEP = .045;

// Drop excess time after suspension so the next touch stays responsive.
export function clock(step) {
  let remainder = 0;
  return seconds => {
    remainder += Number.isFinite(seconds) ? clamp(seconds, 0, 8 * DT) : 0;
    while (remainder + 1e-12 >= DT) {
      step();
      remainder -= DT;
    }
  };
}

// A small impulse also makes taps ending between two frames visible.
export function press(nodes, finger, {radius, soft}) {
  const r = 54 + radius * 112;
  for (const n of nodes) {
    const x = n.x - finger.ax, y = n.y - finger.ay;
    const w = Math.exp(-(x*x + y*y) / (r*r)) * (2 + soft * 3);
    n.vx -= x * w;
    n.vy += (18 - y) * w;
  }
}

export function simulate(nodes, pointers, {soft, radius, bounce}) {
  const r = 54 + radius * 112;
  const active = pointers.size ?? pointers.length;
  const omega = active ? 43 - soft * 10 : 19 - soft * 6;
  const damping = 2 * omega * (active ? .83 : .94 - .66 * bounce);
  const reach = Math.min(84, .70 * r);
  let motion = 0;
  for (const n of nodes) {
    let tx = 0, ty = 0, weight = 0;
    for (const f of pointers.values()) {
      const x = n.x - f.ax, y = n.y - f.ay;
      const w = Math.exp(-(x*x + y*y) / (r*r));
      const px = (f.x - f.ax) * (.53 + soft * .58);
      const py = (f.y - f.ay) * (.53 + soft * .58);
      // Smooth radial saturation preserves the direction of diagonal drags.
      const gain = 1 / Math.sqrt(1 + (px*px + py*py) / (reach*reach));
      const squeeze = (.15 + .21 * soft) * gain;
      weight += w;
      tx += w * (gain * px - x * squeeze);
      ty += w * (gain * py + (22 - y) * squeeze);
    }
    const scale = 1 / Math.max(1, weight);
    n.vx += (omega * omega * (tx * scale - n.dx) - damping * n.vx) * DT;
    n.vy += (omega * omega * (ty * scale - n.dy) - damping * n.vy) * DT;
    n.dx += n.vx * DT;
    n.dy += n.vy * DT;
    const length2 = n.dx*n.dx + n.dy*n.dy;
    if (!Number.isFinite(length2 + n.vx*n.vx + n.vy*n.vy)) {
      restore(nodes);
      return null;
    }
    if (length2 > 90 * 90) {
      const limit = 90 / Math.sqrt(length2);
      n.dx *= limit;
      n.dy *= limit;
      n.vx = n.vy = 0;
    }
    motion = Math.max(motion, Math.abs(n.dx), Math.abs(n.dy),
      Math.abs(n.vx) / omega, Math.abs(n.vy) / omega);
  }
  protectShape(nodes);
  return motion;
}
