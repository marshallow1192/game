import {W, H, S, OX, OY, T, N} from './mesh.js';
import {moods} from './reactions.js';
import {PETS, catArt} from './pets.js';

export function renderer(canvas, {nodes, triangles}, pointers) {
  const ctx = canvas.getContext('2d');
  const texture = document.createElement('canvas');
  texture.width = texture.height = T;
  const tex = texture.getContext('2d', {willReadFrequently: true});
  let ratio = 1, alpha, version = 0, visible = [];

  let images, current;
  function paint(mood) {
    if (!images || mood === current) return;
    tex.clearRect(0, 0, T, T);
    tex.drawImage(images[mood], 0, 0, T, T);
    current = mood;
  }

  async function loadPet(key) {
    const token = ++version;
    const next = {};
    try {
      await Promise.all(moods.map(async mood => {
        const img = new Image();
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(catArt(PETS[key], mood));
        await img.decode();
        next[mood] = img;
      }));
    } catch (error) {
      if (token !== version) return false;
      throw error;
    }
    if (token !== version) return false;
    images = next;
    current = null;
    paint('idle');
    alpha = tex.getImageData(0, 0, T, T).data;
    const cells = new Uint8Array(N * N);
    for (let v = 0; v < T; v++) {
      for (let u = 0; u < T; u++) {
        if (alpha[4 * (v*T + u) + 3]) cells[Math.floor(v*N/T)*N + Math.floor(u*N/T)] = 1;
      }
    }
    visible = triangles.filter((_, i) => cells[i >> 1]);
    return true;
  }

  function hit({u, v}) {
    return alpha && alpha[(Math.floor(v)*T + Math.floor(u))*4 + 3] > 24;
  }

  function resize(maxDpr = 1.75) {
    const width = canvas.getBoundingClientRect().width;
    ratio = Math.max(.1, Math.min(devicePixelRatio || 1, maxDpr) * width / W);
    canvas.width = Math.round(W * ratio);
    canvas.height = Math.round(H * ratio);
  }

  function triangle(a, b, c) {
    const x = a.x + a.dx, y = a.y + a.dy;
    const bx = b.x + b.dx, by = b.y + b.dy, cx = c.x + c.dx, cy = c.y + c.dy;
    const du = b.u - a.u, dv = b.v - a.v, eu = c.u - a.u, ev = c.v - a.v;
    const det = du * ev - dv * eu;
    const A = ((bx-x)*ev - (cx-x)*dv) / det, B = ((by-y)*ev - (cy-y)*dv) / det;
    const C = (du*(cx-x) - eu*(bx-x)) / det, D = (du*(cy-y) - eu*(by-y)) / det;
    // Expand the clip by a fraction of a device pixel around its incenter.
    const p = Math.hypot(bx-cx, by-cy), q = Math.hypot(cx-x, cy-y), r = Math.hypot(bx-x, by-y);
    const pad = .68 / (ratio * ((bx-x)*(cy-y) - (cx-x)*(by-y)));
    const s = 1 + (p+q+r)*pad;
    const ox = (x*p+bx*q+cx*r)*pad, oy = (y*p+by*q+cy*r)*pad;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x*s-ox, y*s-oy);
    ctx.lineTo(bx*s-ox, by*s-oy);
    ctx.lineTo(cx*s-ox, cy*s-oy);
    ctx.closePath();
    ctx.clip();
    ctx.transform(A, B, C, D, x-A*a.u-C*a.v, y-B*a.u-D*a.v);
    const u = Math.min(a.u,b.u,c.u)-4, v = Math.min(a.v,b.v,c.v)-4, size = T/N+8;
    ctx.drawImage(texture, u,v,size,size, u,v,size,size);
    ctx.restore();
  }

  function render(moving, showMesh, mood) {
    paint(mood);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#81512b24';
    ctx.beginPath();
    ctx.ellipse(W/2, 455, 155, 18, 0, 0, Math.PI*2);
    ctx.fill();
    if (!moving) ctx.drawImage(texture, OX, OY, S, S);
    else for (const [a,b,c] of visible) triangle(nodes[a], nodes[b], nodes[c]);
    if (showMesh) {
      ctx.strokeStyle = '#397c6966';
      ctx.lineWidth = .7;
      ctx.beginPath();
      for (const [i,j,k] of triangles) {
        const a = nodes[i], b = nodes[j], c = nodes[k];
        ctx.moveTo(a.x + a.dx, a.y + a.dy);
        ctx.lineTo(b.x + b.dx, b.y + b.dy);
        ctx.lineTo(c.x + c.dx, c.y + c.dy);
        ctx.closePath();
      }
      ctx.stroke();
    }
    for (const f of pointers.values()) {
      ctx.strokeStyle = '#ffffffdd';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(f.x, f.y, 13, 0, Math.PI*2);
      ctx.stroke();
    }
  }
  return {render, resize, loadPet, hit};
}
