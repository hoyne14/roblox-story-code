// Procedural textures (canvas): every surface gets real detail - siding boards, shingles, bricks, asphalt grain,
// sidewalk joints, grass blades, tiles, carpet, chalkboard writing. Deterministic (seeded).
import * as THREE from 'three';
import { canvasTex, rng } from './util.js';

const C = (hex) => new THREE.Color(hex);
const jit = (hex, R, h = 0.01, s = 0.05, l = 0.06) => '#' + C(hex).offsetHSL((R() - 0.5) * h, (R() - 0.5) * s, (R() - 0.5) * l).getHexString();
const cache = new Map();
function memo(key, f) { if (!cache.has(key)) cache.set(key, f()); const t = cache.get(key).clone(); t.needsUpdate = true; return t; }
export function rep(t, x, y) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; }

function noise(g, w, h, R, n, a, dark = true) { for (let i = 0; i < n; i++) { g.fillStyle = dark ? `rgba(0,0,0,${R() * a})` : `rgba(255,255,255,${R() * a})`; g.fillRect(R() * w, R() * h, 1 + R() * 2, 1 + R() * 2); } }
function blotch(g, w, h, R, n, rgba) { for (let i = 0; i < n; i++) { const x = R() * w, y = R() * h, r = 10 + R() * 50, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); } }

/** horizontal lap siding: boards with shadow lip. 1 repeat = 1 m */
export function siding(color = '#e9e2d0', seed = 1) {
  return memo('siding' + color + seed, () => canvasTex(256, 256, (g, w, h) => {
    const R = rng(seed), n = 6, bh = h / n;
    for (let i = 0; i < n; i++) { g.fillStyle = jit(color, R, 0, 0.02, 0.03); g.fillRect(0, i * bh, w, bh);
      const gr = g.createLinearGradient(0, i * bh, 0, i * bh + bh); gr.addColorStop(0, 'rgba(255,255,255,0.10)'); gr.addColorStop(0.8, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.28)'); g.fillStyle = gr; g.fillRect(0, i * bh, w, bh); }
    noise(g, w, h, R, 900, 0.05);
  }));
}
/** asphalt shingles, staggered tabs. 1 repeat = 1 m */
export function shingles(color = '#5b5560', seed = 2) {
  return memo('sh' + color + seed, () => canvasTex(256, 256, (g, w, h) => {
    const R = rng(seed), rows = 8, rh = h / rows, tw = w / 6;
    g.fillStyle = color; g.fillRect(0, 0, w, h);
    for (let r = 0; r < rows; r++) { const off = (r % 2) * tw / 2; for (let x = -tw + off; x < w; x += tw) { g.fillStyle = jit(color, R, 0.01, 0.06, 0.1); g.fillRect(x + 1, r * rh, tw - 2, rh - 2); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x, r * rh + rh - 3, tw, 3); } }
    noise(g, w, h, R, 2500, 0.15); noise(g, w, h, R, 800, 0.1, false);
  }));
}
/** running-bond brick with mortar. 1 repeat = 1 m (approx 13 courses) */
export function brick(color = '#a8523a', mortar = '#cfc6b8', seed = 3) {
  return memo('br' + color + mortar + seed, () => canvasTex(512, 512, (g, w, h) => {
    const R = rng(seed), rows = 13, rh = h / rows, bw = w / 4.4;
    g.fillStyle = mortar; g.fillRect(0, 0, w, h);
    for (let r = 0; r < rows; r++) { const off = (r % 2) * bw / 2; for (let x = -bw + off; x < w + bw; x += bw) { g.fillStyle = jit(color, R, 0.015, 0.1, 0.12); g.fillRect(x + 3, r * rh + 3, bw - 6, rh - 6);
      g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(x + 3, r * rh + 3, bw - 6, 3); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x + 3, r * rh + rh - 6, bw - 6, 3); } }
    noise(g, w, h, R, 4000, 0.12);
  }));
}
/** asphalt: grain + patches + cracks. 1 repeat = 4 m */
export function asphalt(seed = 4, base = '#4a4a50') {
  return memo('as' + seed + base, () => canvasTex(512, 512, (g, w, h) => {
    const R = rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, h);
    blotch(g, w, h, R, 30, 'rgba(0,0,0,0.12)'); blotch(g, w, h, R, 20, 'rgba(255,255,255,0.05)');
    noise(g, w, h, R, 14000, 0.25); noise(g, w, h, R, 6000, 0.18, false);
    g.strokeStyle = 'rgba(20,20,24,0.6)'; g.lineWidth = 1.5; for (let i = 0; i < 5; i++) { g.beginPath(); let x = R() * w, y = R() * h; g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (R() - 0.5) * 40; y += R() * 20; g.lineTo(x, y); } g.stroke(); }
  }));
}
/** sidewalk concrete slabs with joints. 1 repeat = one 1.5 m slab */
export function concrete(seed = 5, base = '#c9c4bb') {
  return memo('co' + seed + base, () => canvasTex(256, 256, (g, w, h) => {
    const R = rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, h); blotch(g, w, h, R, 12, 'rgba(0,0,0,0.06)'); noise(g, w, h, R, 3000, 0.12);
    g.fillStyle = 'rgba(60,55,50,0.55)'; g.fillRect(0, 0, w, 3); g.fillRect(0, 0, 3, h);
    g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(0, 3, w, 1); g.fillRect(3, 0, 1, h);
  }));
}
/** lawn grass with blades and mow stripes. 1 repeat = 2 m */
export function grass(seed = 6, base = '#5f9a3c') {
  return memo('gr' + seed + base, () => canvasTex(512, 512, (g, w, h) => {
    const R = rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)'; g.fillRect(0, i * h / 4, w, h / 4); }
    blotch(g, w, h, R, 25, 'rgba(40,60,10,0.15)'); blotch(g, w, h, R, 18, 'rgba(160,190,80,0.12)');
    for (let i = 0; i < 9000; i++) { const x = R() * w, y = R() * h; g.strokeStyle = jit(base, R, 0.03, 0.2, 0.25); g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - 0.5) * 3, y - 2 - R() * 5); g.stroke(); }
  }));
}
export function dirt(seed = 7, base = '#b08a5e') {
  return memo('di' + seed + base, () => canvasTex(256, 256, (g, w, h) => { const R = rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, h); blotch(g, w, h, R, 20, 'rgba(0,0,0,0.08)'); noise(g, w, h, R, 5000, 0.2); noise(g, w, h, R, 1500, 0.15, false); }));
}
/** wood planks (floors, decks, fences) */
export function wood(base = '#b5793f', seed = 8, rows = 8) {
  return memo('wo' + base + seed + rows, () => canvasTex(512, 512, (g, w, h) => {
    const R = rng(seed), rh = h / rows;
    for (let r = 0; r < rows; r++) { let x = -R() * 200; while (x < w) { const len = 160 + R() * 200; g.fillStyle = jit(base, R, 0.01, 0.08, 0.08); g.fillRect(x, r * rh, len, rh);
      g.strokeStyle = 'rgba(70,35,10,0.18)'; for (let k = 0; k < 4; k++) { g.beginPath(); const y = r * rh + 4 + R() * (rh - 8); g.moveTo(x, y); g.bezierCurveTo(x + len * .3, y + (R() - .5) * 6, x + len * .6, y + (R() - .5) * 6, x + len, y); g.stroke(); }
      g.fillStyle = 'rgba(50,25,8,0.45)'; g.fillRect(x, r * rh, 2, rh); x += len; } g.fillStyle = 'rgba(50,25,8,0.5)'; g.fillRect(0, r * rh, w, 2); }
    noise(g, w, h, R, 1500, 0.06);
  }));
}
/** vinyl/linoleum tiles (school hall: checker) */
export function tiles(a = '#e8e2d4', b = '#9c3a32', n = 8, seed = 9, checker = true) {
  return memo('ti' + a + b + n + seed + checker, () => canvasTex(512, 512, (g, w, h) => {
    const R = rng(seed), s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = jit(checker && (i + j) % 2 ? b : a, R, 0.005, 0.03, 0.04); g.fillRect(i * s, j * s, s, s); g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(i * s, j * s, s, 2); g.fillRect(i * s, j * s, 2, s); }
    blotch(g, w, h, R, 10, 'rgba(255,255,255,0.06)'); noise(g, w, h, R, 2500, 0.06);
  }));
}
export function carpet(base = '#6d7fa8', seed = 10) {
  return memo('ca' + base + seed, () => canvasTex(256, 256, (g, w, h) => { const R = rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, h); noise(g, w, h, R, 12000, 0.14); noise(g, w, h, R, 6000, 0.1, false); }));
}
/** painted wall with very light texture */
export function paint(base = '#e8dcc6', seed = 11) {
  return memo('pa' + base + seed, () => canvasTex(256, 256, (g, w, h) => { const R = rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, h); blotch(g, w, h, R, 8, 'rgba(0,0,0,0.025)'); noise(g, w, h, R, 1500, 0.035); }));
}
/** cinder block wall (school hallway) */
export function block(base = '#e6e0d2', seed = 12) {
  return memo('bl' + base + seed, () => canvasTex(512, 512, (g, w, h) => {
    const R = rng(seed), rows = 5, rh = h / rows, bw = w / 2.5; g.fillStyle = '#b9b2a4'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < rows; r++) { const off = (r % 2) * bw / 2; for (let x = -bw + off; x < w + bw; x += bw) { g.fillStyle = jit(base, R, 0, 0.02, 0.025); g.fillRect(x + 3, r * rh + 3, bw - 6, rh - 6); } }
    noise(g, w, h, R, 6000, 0.06);
  }));
}
/** text / drawing on a canvas (signs, boards, posters) */
export function art(w, h, draw, key) { return key ? memo('art' + key, () => canvasTex(w, h, draw)) : canvasTex(w, h, draw); }
/** sky gradient (screen-space background) */
export function skyTex(top, hor, o = {}) {
  return canvasTex(512, 1024, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(o.mid ?? 0.75, hor); gr.addColorStop(1, o.low ?? hor); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const R = rng(o.seed ?? 13);
    if (o.stars) for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + R() * 0.7})`; g.fillRect(R() * w, R() * h * 0.6, 1 + R() * 1.5, 1 + R() * 1.5); }
    if (o.clouds) for (let i = 0; i < 9; i++) { const cx = R() * w, cy = h * (0.15 + R() * 0.45), s = 30 + R() * 50; g.fillStyle = o.cloudCol || 'rgba(255,255,255,0.75)'; for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(cx + (k - 3) * s * 0.55, cy + (R() - 0.5) * s * 0.3, s * (0.5 + R() * 0.4), s * (0.32 + R() * 0.2), 0, 0, 7); g.fill(); } }
  });
}
