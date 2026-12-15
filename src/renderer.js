import {rasterize} from './raster.js';
import {W, H, S, OX, OY, T, N} from './mesh.js';
import {moods} from './reactions.js';
import {PETS, catArt} from './pets.js';

export function renderer(canvas, {nodes, triangles}, pointers) {
  const ctx = canvas.getContext('2d');
  const texture = document.createElement('canvas');
  texture.width = texture.height = T;
  const tex = texture.getContext('2d', {willReadFrequently: true});
  let ratio = 1, alpha, version = 0, visible = [];

  let images, current, pixels, output;
  function paint(mood) {
    if (!images || mood === current) return;
    tex.clearRect(0, 0, T, T);
    tex.drawImage(images[mood], 0, 0, T, T);
    pixels = tex.getImageData(0, 0, T, T).data;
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
    alpha = pixels;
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

  let width = 0;
  function resize(maxDpr = 1.75, measure = true) {
    if (measure) width = canvas.getBoundingClientRect().width;
    ratio = Math.max(.1, Math.min(devicePixelRatio || 1, maxDpr) * width / W);
    if (output && canvas.width === Math.round(W * ratio) && canvas.height === Math.round(H * ratio)) return;
    canvas.width = Math.round(W * ratio);
    canvas.height = Math.round(H * ratio);
    output = ctx.createImageData(canvas.width, canvas.height);
  }

  function render(moving, showMesh, mood, maxDpr) {
    resize(maxDpr, !width);
    paint(mood);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (moving && pixels) {
      rasterize(output, pixels, ratio, nodes, visible);
      ctx.putImageData(output, 0, 0);
    } else {
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(texture, OX, OY, S, S);
    }
    ctx.globalCompositeOperation = 'destination-over';
    ctx.fillStyle = '#81512b24';
    ctx.beginPath();
    ctx.ellipse(W/2, 455, 155, 18, 0, 0, Math.PI*2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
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
