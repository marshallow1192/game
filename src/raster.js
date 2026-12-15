import {T} from './mesh.js';

// Sample the source at pixel centers. Adjacent triangles share their edge
// coordinates, without a separate antialiased clip or alpha blend per patch.
export function rasterize(out, texture, ratio, nodes, triangles) {
  const {data, width, height} = out;
  data.fill(0);
  for (const [i, j, k] of triangles) {
    const a = nodes[i], b = nodes[j], c = nodes[k];
    const x = (a.x + a.dx)*ratio - .5, y = (a.y + a.dy)*ratio - .5;
    const bx = (b.x + b.dx)*ratio - .5, by = (b.y + b.dy)*ratio - .5;
    const cx = (c.x + c.dx)*ratio - .5, cy = (c.y + c.dy)*ratio - .5;
    const left = Math.max(0, Math.ceil(Math.min(x,bx,cx)));
    const right = Math.min(width - 1, Math.floor(Math.max(x,bx,cx)));
    const top = Math.max(0, Math.ceil(Math.min(y,by,cy)));
    const bottom = Math.min(height - 1, Math.floor(Math.max(y,by,cy)));
    const det = (bx-x)*(cy-y) - (by-y)*(cx-x);
    const ds = (cy-y)/det, dt = (y-by)/det;
    for (let row = top; row <= bottom; row++) {
      let s = ds*(left-x) - (cx-x)*(row-y)/det;
      let t = dt*(left-x) + (bx-x)*(row-y)/det;
      for (let col = left; col <= right; col++, s += ds, t += dt) {
        if (s < -1e-7 || t < -1e-7 || s + t > 1.0000001) continue;
        const u = a.u + (b.u-a.u)*s + (c.u-a.u)*t - .5;
        const v = a.v + (b.v-a.v)*s + (c.v-a.v)*t - .5;
        const ix = Math.floor(u), iy = Math.floor(v);
        if (ix < 0 || ix >= T-1 || iy < 0 || iy >= T-1) continue;
        const p = (iy*T + ix)*4, q = p + T*4, dest = (row*width + col)*4;
        const fx = u-ix, fy = v-iy;
        // Use premultiplied weights for bilinear filtering at transparent edges.
        const w0 = texture[p+3]*(1-fx)*(1-fy), w1 = texture[p+7]*fx*(1-fy);
        const w2 = texture[q+3]*(1-fx)*fy, w3 = texture[q+7]*fx*fy;
        const alpha = w0+w1+w2+w3;
        if (alpha < .5) continue;
        data[dest+3] = alpha;
        for (let ch = 0; ch < 3; ch++) {
          data[dest+ch] = (w0*texture[p+ch] + w1*texture[p+4+ch] +
            w2*texture[q+ch] + w3*texture[q+4+ch]) / alpha;
        }
      }
    }
  }
}
