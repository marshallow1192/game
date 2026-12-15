export const W = 640, H = 550, S = 480, OX = 80, OY = 28, T = 720;
export const N = 20, STEP = S / N;
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export function createMesh() {
  const nodes = [], triangles = [];
  for (let j = 0; j <= N; j++) {
    for (let i = 0; i <= N; i++) {
      nodes.push({
        x: OX + i * STEP, y: OY + j * STEP, u: i / N * T, v: j / N * T,
        dx: 0, dy: 0, vx: 0, vy: 0
      });
      if (i < N && j < N) {
        const a = j * (N + 1) + i, b = a + 1, c = a + N + 1;
        triangles.push([a, b, c], [b, c + 1, c]);
      }
    }
  }
  return {nodes, triangles};
}

export function restore(nodes) {
  for (const n of nodes) n.dx = n.dy = n.vx = n.vy = 0;
}

// Invert the same piecewise affine map that draws the texture.
export function locate({nodes, triangles}, {x, y}) {
  for (const [i, j, k] of triangles) {
    const a = nodes[i], b = nodes[j], c = nodes[k];
    const ax = a.x + a.dx, ay = a.y + a.dy;
    const bx = b.x + b.dx - ax, by = b.y + b.dy - ay;
    const cx = c.x + c.dx - ax, cy = c.y + c.dy - ay;
    const det = bx * cy - by * cx;
    if (det <= 0) continue;
    const s = ((x - ax) * cy - (y - ay) * cx) / det;
    const t = ((y - ay) * bx - (x - ax) * by) / det;
    if (s < -1e-7 || t < -1e-7 || s + t > 1.0000001) continue;
    const u = a.u + s * (b.u - a.u) + t * (c.u - a.u);
    const v = a.v + s * (b.v - a.v) + t * (c.v - a.v);
    if (u >= 0 && u < T && v >= 0 && v < T) {
      return {u, v, ax: OX + S * u / T, ay: OY + S * v / T};
    }
  }
  return null;
}

// Signed double area divided by its rest value. Both triangles use the same winding.
export function minArea(nodes) {
  let min = Infinity;
  for (let row = 0; row < N; row++) {
    for (let i = row * (N + 1), end = i + N; i < end; i++) {
      const a = nodes[i], b = nodes[i + 1], c = nodes[i + N + 1], d = nodes[i + N + 2];
      min = Math.min(min,
        (STEP + b.dx - a.dx) * (STEP + c.dy - a.dy) - (b.dy - a.dy) * (c.dx - a.dx),
        (STEP + d.dx - c.dx) * (STEP + d.dy - b.dy) - (d.dy - c.dy) * (d.dx - b.dx));
    }
  }
  return min / (STEP * STEP);
}

// A conservative fallback when several fingers compress one cell too far.
export function protectShape(nodes) {
  while (minArea(nodes) < .18) {
    for (const n of nodes) {
      n.dx *= .94;
      n.dy *= .94;
      n.vx *= .65;
      n.vy *= .65;
    }
  }
}
