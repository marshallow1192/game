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
