// US home interior props: bed, desk + PC, sofa, TV, lamps, kitchen run, fridge, stove, island, dining set, rugs, frames.
import * as THREE from 'three';
import { box, cyl, sphere, mat, glow, rng } from '../util.js';
import * as T from '../tex.js';
import { G, put, texMat, bush } from './common.js';
import { poster } from './school.js';

const fabric = (c, s = 61) => new THREE.MeshStandardMaterial({ map: T.rep(T.carpet(c, s), 2, 2), roughness: 0.95 });
export function bed(parent, x, z, o = {}) { const g = put(parent, G(), x, 0, z, o.ry ?? 0), wd = texMat(T.wood(o.wood ?? '#8a5a32', 62, 3), 1, 1), w = o.w ?? 1.5, L = 2.1;
  box(g, w + 0.1, 1.1, 0.08, wd, 0, 0.55, -L / 2, { r: 0.03 }); box(g, w + 0.1, 0.35, L, wd, 0, 0.25, 0, { r: 0.02 });
  box(g, w, 0.25, L - 0.05, mat('#f4f1ea', { rough: 0.9 }), 0, 0.53, 0, { r: 0.08 });
  const q = new THREE.MeshStandardMaterial({ map: T.art(256, 256, (c, W, H) => { const cs = o.quilt ?? ['#2f6fb0', '#f0b52a', '#d33a2c', '#f4f1ea']; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = cs[(i + j * 3) % cs.length]; c.fillRect(i * W / 8, j * H / 8, W / 8, H / 8); } c.strokeStyle = 'rgba(0,0,0,.15)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(i * W / 8, 0); c.lineTo(i * W / 8, H); c.moveTo(0, i * H / 8); c.lineTo(W, i * H / 8); c.stroke(); } }, 'quilt' + (o.quilt ?? []).join()), roughness: 0.95 });
  box(g, w + 0.12, 0.1, L * 0.68, q, 0, 0.7, L * 0.16, { r: 0.05 }); box(g, w + 0.14, 0.4, 0.06, q, 0, 0.52, L / 2 + 0.03, { r: 0.03 });
  for (const sx of [-0.35, 0.35]) box(g, 0.6, 0.16, 0.38, mat('#ffffff', { rough: 0.9 }), sx * w / 1.5, 0.75, -L / 2 + 0.3, { r: 0.08 });
  return g; }
export function nightstand(parent, x, z, K, o = {}) { const g = put(parent, G(), x, 0, z), wd = texMat(T.wood('#8a5a32', 63, 3), 1, 1); box(g, 0.5, 0.6, 0.42, wd, 0, 0.3, 0, { r: 0.02 }); box(g, 0.4, 0.02, 0.02, '#c9a24a', 0, 0.42, 0.22);
  tableLamp(g, 0, 0.6, 0, K, o.shade ?? '#f2e6c8'); return g; }
export function tableLamp(parent, x, y, z, K, shade = '#f2e6c8') { const g = put(parent, G(), x, y, z); cyl(g, 0.08, 0.1, 0.06, '#3a3d44', 0, 0.03, 0); cyl(g, 0.015, 0.015, 0.32, '#c9a24a', 0, 0.2, 0, { seg: 8 });
  cyl(g, 0.11, 0.17, 0.22, K.night ? glow(shade, 1.3) : mat(shade, { rough: 0.8 }), 0, 0.42, 0, { seg: 20 }); K.lamp(g, 0, 0.42, 0, '#ffcf8a', 5, 6); return g; }
export function floorLamp(parent, x, z, K) { const g = put(parent, G(), x, 0, z); cyl(g, 0.18, 0.2, 0.04, '#2b2f36', 0, 0.02, 0); cyl(g, 0.018, 0.018, 1.55, '#2b2f36', 0, 0.8, 0, { seg: 8 }); cyl(g, 0.17, 0.25, 0.3, K.night ? glow('#f6e8c8', 1.3) : mat('#f6e8c8', { rough: 0.8 }), 0, 1.65, 0, { seg: 20 }); K.lamp(g, 0, 1.6, 0, '#ffcf8a', 9, 8, { shadow: true }); return g; }
export function deskPC(parent, x, z, K, o = {}) { const g = put(parent, G(), x, 0, z, o.ry ?? 0), wd = texMat(T.wood('#e8e0d0', 64, 2), 1, 1);
  box(g, 1.5, 0.05, 0.7, wd, 0, 0.75, 0, { r: 0.01 }); for (const sx of [-0.7, 0.7]) box(g, 0.05, 0.73, 0.66, mat('#2b2f36'), sx, 0.365, 0, { r: 0.01 });
  box(g, 0.75, 0.45, 0.04, mat('#15171c', { rough: 0.3 }), 0.05, 1.12, -0.18, { r: 0.015 }); cyl(g, 0.02, 0.02, 0.2, '#2b2f36', 0.05, 0.86, -0.2); box(g, 0.25, 0.015, 0.18, '#2b2f36', 0.05, 0.78, -0.2, { r: 0.005 });
  box(g, 0.7, 0.4, 0.01, new THREE.MeshBasicMaterial({ map: T.art(320, 180, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#4aa3ff'); gr.addColorStop(1, '#9fe0ff'); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.fillStyle = '#3a9a5a'; c.fillRect(0, H * 0.72, W, H); for (let i = 0; i < 6; i++) { c.fillStyle = '#7a4a2a'; c.fillRect(30 + i * 50, H * 0.55 - (i % 3) * 14, 30, 30); } c.fillStyle = '#d33a2c'; c.fillRect(70, H * 0.6, 16, 22); c.fillStyle = '#fff'; c.font = 'bold 14px Arial'; c.fillText('LV 12   SCORE 4820', 10, 18); }, 'pcgame'), toneMapped: false, color: new THREE.Color(K.night ? 1.3 : 1.0, K.night ? 1.3 : 1.0, K.night ? 1.3 : 1.0) }), 0.05, 1.12, -0.155, { r: 0, cast: false });
  if (K.night) K.lamp(g, 0.05, 1.1, 0.3, '#8fc8ff', 3, 4);
  box(g, 0.48, 0.02, 0.16, mat('#2b2f36'), 0.0, 0.785, 0.12, { r: 0.005 }); box(g, 0.08, 0.025, 0.12, mat('#e8e8e4'), 0.38, 0.79, 0.12, { r: 0.02 });
  box(g, 0.2, 0.45, 0.45, mat('#22252c', { rough: 0.35 }), -0.55, 1.0, -0.05, { r: 0.02 }); box(g, 0.01, 0.35, 0.02, K.night ? glow('#59d0ff', 2) : mat('#59d0ff'), -0.44, 1.0, 0.18, { r: 0 });
  cyl(g, 0.045, 0.04, 0.11, mat('#d33a2c'), 0.6, 0.83, 0.1); // mug
  // chair (gaming)
  const c = put(g, G(), 0.05, 0, 0.75); box(c, 0.55, 0.1, 0.5, mat(o.chair ?? '#c8302a', { rough: 0.5 }), 0, 0.5, 0, { r: 0.05 }); box(c, 0.55, 0.8, 0.1, mat(o.chair ?? '#c8302a', { rough: 0.5 }), 0, 0.95, 0.24, { r: 0.06, rx: 0.08 }); cyl(c, 0.03, 0.03, 0.4, '#2b2f36', 0, 0.27, 0); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; box(c, 0.3, 0.03, 0.04, '#2b2f36', Math.cos(a) * 0.15, 0.06, Math.sin(a) * 0.15, { ry: -a, r: 0.01 }); }
  return g; }
export function frame(parent, x, y, z, w, h, draw, key) { const g = put(parent, G(), x, y, z); box(g, w + 0.08, h + 0.08, 0.04, mat('#2b2f36'), 0, 0, 0.02, { r: 0.01 }); poster(g, 0, 0, 0.045, w, h, draw, key); return g; }
export const paintings = {
  mountains: (c, W, H) => { c.fillStyle = '#9fd0f0'; c.fillRect(0, 0, W, H); c.fillStyle = '#6a7fa8'; c.beginPath(); c.moveTo(0, H); c.lineTo(W * .3, H * .3); c.lineTo(W * .55, H * .7); c.lineTo(W * .75, H * .25); c.lineTo(W, H); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(W * .3, H * .3); c.lineTo(W * .36, H * .42); c.lineTo(W * .24, H * .42); c.fill(); c.fillStyle = '#4f9a3c'; c.fillRect(0, H * .82, W, H); },
  sunset: (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ff9a5a'); g.addColorStop(1, '#ffd98a'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = '#fff2c0'; c.beginPath(); c.arc(W / 2, H * .6, H * .2, 0, 7); c.fill(); c.fillStyle = '#3f6fae'; c.fillRect(0, H * .7, W, H); },
  family: (c, W, H) => { c.fillStyle = '#e8dcc6'; c.fillRect(0, 0, W, H); const cs = ['#d33a2c', '#2f6fb0', '#f0b52a', '#3a9a5a']; for (let i = 0; i < 4; i++) { c.fillStyle = cs[i]; c.fillRect(W * (.12 + i * .2), H * .45, W * .14, H * .45); c.fillStyle = '#f2c8a0'; c.beginPath(); c.arc(W * (.19 + i * .2), H * .35, W * .07, 0, 7); c.fill(); } },
  space: (c, W, H) => { c.fillStyle = '#141a3c'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; for (let i = 0; i < 60; i++) c.fillRect((i * 37) % W, (i * 53) % H, 2, 2); c.fillStyle = '#e8853a'; c.beginPath(); c.arc(W * .3, H * .5, H * .22, 0, 7); c.fill(); c.strokeStyle = '#f2d8a0'; c.lineWidth = 6; c.beginPath(); c.ellipse(W * .3, H * .5, H * .38, H * .08, -.3, 0, 7); c.stroke(); c.fillStyle = '#fff'; c.font = `bold ${H * .14}px Arial`; c.fillText('EXPLORE', W * .52, H * .55); },
  game: (c, W, H) => { c.fillStyle = '#2f6fb0'; c.fillRect(0, 0, W, H); c.fillStyle = '#f0b52a'; c.font = `bold ${H * .2}px Arial`; c.textAlign = 'center'; c.fillText('LEVEL UP', W / 2, H * .3); c.fillStyle = '#d33a2c'; c.fillRect(W * .35, H * .45, W * .3, H * .3); c.fillStyle = '#fff'; c.fillRect(W * .42, H * .52, W * .05, H * .06); c.fillRect(W * .53, H * .52, W * .05, H * .06); },
};
export function rug(parent, x, z, w, d, cols = ['#c8452e', '#f2e6c8', '#2f6fb0'], key = 'rug') { const m = new THREE.MeshStandardMaterial({ map: T.art(256, 256, (c, W, H) => { c.fillStyle = cols[0]; c.fillRect(0, 0, W, H); c.fillStyle = cols[1]; c.fillRect(16, 16, W - 32, H - 32); c.fillStyle = cols[2]; c.fillRect(32, 32, W - 64, H - 64); c.fillStyle = cols[1]; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(W / 2, H / 2, 20 + i * 14, 0, 7); c.lineWidth = 4; c.strokeStyle = i % 2 ? cols[0] : cols[1]; c.stroke(); } for (let i = 0; i < 3000; i++) { c.fillStyle = `rgba(0,0,0,${Math.random() * .08})`; c.fillRect(Math.random() * W, Math.random() * H, 2, 2); } }, key + cols.join()), roughness: 0.95 });
  box(parent, w, 0.015, d, m, x, 0.008, z, { r: 0, cast: false }); }
export function sofa(parent, x, z, o = {}) { const g = put(parent, G(), x, 0, z, o.ry ?? 0), f = fabric(o.color ?? '#4a6a9a', 65), w = o.w ?? 2.3;
  box(g, w, 0.42, 0.95, f, 0, 0.32, 0, { r: 0.08 }); box(g, w, 0.55, 0.25, f, 0, 0.72, -0.38, { r: 0.1 }); for (const sx of [-1, 1]) box(g, 0.24, 0.6, 0.95, f, sx * (w / 2 - 0.08), 0.42, 0, { r: 0.1 });
  for (let i = 0; i < 3; i++) box(g, (w - 0.5) / 3 - 0.02, 0.14, 0.7, f, -w / 2 + 0.25 + (i + 0.5) * (w - 0.5) / 3, 0.58, 0.08, { r: 0.06 });
  box(g, 0.42, 0.38, 0.14, mat(o.pillow ?? '#f0b52a', { rough: 0.9 }), -w / 2 + 0.45, 0.75, -0.2, { r: 0.07, rz: 0.15 }); box(g, 0.42, 0.38, 0.14, mat('#e8dcc6', { rough: 0.9 }), w / 2 - 0.45, 0.75, -0.2, { r: 0.07, rz: -0.12 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(g, 0.03, 0.025, 0.12, '#3a2a1a', sx * (w / 2 - 0.1), 0.06, sz * 0.38, { seg: 8 });
  return g; }
export function coffeeTable(parent, x, z) { const g = put(parent, G(), x, 0, z), wd = texMat(T.wood('#7a4a28', 66, 3), 1, 1); box(g, 1.2, 0.05, 0.6, wd, 0, 0.42, 0, { r: 0.015 }); box(g, 1.1, 0.03, 0.5, wd, 0, 0.12, 0, { r: 0.01 }); for (const sx of [-0.55, 0.55]) for (const sz of [-0.25, 0.25]) box(g, 0.05, 0.42, 0.05, wd, sx, 0.21, sz, { r: 0.01 });
  box(g, 0.3, 0.03, 0.22, mat('#d33a2c'), -0.25, 0.46, 0, { r: 0.005, ry: 0.3 }); box(g, 0.28, 0.02, 0.2, mat('#2f6fb0'), -0.24, 0.485, 0.01, { r: 0.005, ry: 0.1 }); box(g, 0.16, 0.02, 0.05, mat('#222'), 0.3, 0.455, 0.05, { r: 0.01 }); cyl(g, 0.06, 0.04, 0.1, mat('#e8dcc6'), 0.35, 0.49, -0.12); bush(g, 0.35, -0.12, { s: 0.08, n: 3 }).position.y = 0.5; return g; }
export function tvUnit(parent, x, z, K, o = {}) { const g = put(parent, G(), x, 0, z, o.ry ?? 0), wd = texMat(T.wood('#5a3a22', 67, 3), 1, 1);
  box(g, 1.9, 0.5, 0.45, wd, 0, 0.25, 0, { r: 0.015 }); for (let i = 0; i < 3; i++) box(g, 0.58, 0.4, 0.01, wd, -0.62 + i * 0.62, 0.25, 0.23, { r: 0.005 });
  box(g, 1.6, 0.92, 0.06, mat('#121418', { rough: 0.25 }), 0, 1.1, -0.05, { r: 0.012 }); box(g, 0.4, 0.04, 0.22, '#121418', 0, 0.52, -0.05);
  box(g, 1.52, 0.85, 0.01, K.night || o.on ? new THREE.MeshBasicMaterial({ map: T.art(320, 180, (c, W, H) => { c.fillStyle = '#3a9a5a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(20, 20, W - 40, H - 40); c.beginPath(); c.moveTo(W / 2, 20); c.lineTo(W / 2, H - 20); c.stroke(); c.beginPath(); c.arc(W / 2, H / 2, 25, 0, 7); c.stroke(); c.fillStyle = '#d33a2c'; for (let i = 0; i < 5; i++) c.fillRect(60 + i * 40, 60 + (i % 2) * 40, 8, 14); c.fillStyle = '#2f6fb0'; for (let i = 0; i < 5; i++) c.fillRect(80 + i * 40, 90 - (i % 2) * 30, 8, 14); c.fillStyle = '#111'; c.fillRect(0, 0, 110, 22); c.fillStyle = '#fff'; c.font = 'bold 14px Arial'; c.fillText('HOME 2 - 1 AWAY', 6, 16); }, 'tvmatch'), toneMapped: false }) : mat('#0d0f12', { rough: 0.15 }), 0, 1.1, -0.015, { r: 0, cast: false });
  if (K.night) K.lamp(g, 0, 1.1, 0.6, '#9fd0ff', 4, 5);
  box(g, 0.3, 0.12, 0.2, mat('#22252c'), 0.6, 0.56, 0, { r: 0.02 }); return g; }
/** kitchen run against the back wall: base cabinets, counter, sink, stove, upper cabinets, range hood, fridge at the end */
export function kitchen(parent, x0, x1, z, K, o = {}) { const g = put(parent, G(), 0, 0, z + 0.62), cab = o.cab ?? '#f2efe6', top = texMat(T.paint(o.counter ?? '#d8d2c8', 68), 2, 1, { rough: 0.25 }), knob = mat('#9aa0a8', { rough: 0.3 });
  const fx = x1 - 0.5, cw = (fx - 0.5 - x0); box(g, cw, 0.86, 0.62, mat(cab, { rough: 0.5 }), x0 + cw / 2, 0.45, -0.31, { r: 0.01 }); box(g, cw + 0.04, 0.05, 0.66, top, x0 + cw / 2, 0.905, -0.31, { r: 0.01 }); box(g, cw, 0.1, 0.56, '#2b2f36', x0 + cw / 2, 0.05, -0.34, { r: 0 });
  for (let x = x0 + 0.3; x < fx - 0.6; x += 0.6) { box(g, 0.56, 0.62, 0.02, mat(cab, { rough: 0.5 }), x, 0.42, 0.005, { r: 0.008 }); box(g, 0.56, 0.16, 0.02, mat(cab, { rough: 0.5 }), x, 0.82, 0.005, { r: 0.008 }); box(g, 0.14, 0.02, 0.03, knob, x, 0.82, 0.025, { r: 0.008 }); box(g, 0.02, 0.14, 0.03, knob, x + 0.2, 0.55, 0.025, { r: 0.008 }); }
  // tile backsplash
  box(g, cw, 0.55, 0.02, texMat(T.tiles('#e8eef2', '#dfe6ea', 8, 69, false), cw / 0.6, 1), x0 + cw / 2, 1.2, -0.61, { r: 0, cast: false });
  // sink + faucet + window over sink handled by the set; stove
  const sx = x0 + cw * 0.35, st = x0 + cw * 0.72; box(g, 0.7, 0.04, 0.45, mat('#c9ccd2', { rough: 0.2, unique: true }), sx, 0.92, -0.3, { r: 0.02 }); const fc = cyl(g, 0.02, 0.02, 0.3, '#c9ccd2', sx, 1.07, -0.5, { seg: 8 }); box(g, 0.03, 0.03, 0.2, '#c9ccd2', sx, 1.21, -0.42, { r: 0.01 });
  box(g, 0.76, 0.03, 0.6, mat('#1b1b1f', { rough: 0.2 }), st, 0.935, -0.31, { r: 0.01 }); for (const [dx, dz] of [[-0.18, -0.15], [0.18, -0.15], [-0.18, 0.12], [0.18, 0.12]]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.012, 6, 20), mat('#55585e')); r.rotation.x = Math.PI / 2; r.position.set(st + dx, 0.955, -0.31 + dz); g.add(r); }
  box(g, 0.74, 0.55, 0.02, mat('#1b1b1f', { rough: 0.15 }), st, 0.45, 0.01, { r: 0.01 }); box(g, 0.5, 0.025, 0.04, knob, st, 0.68, 0.035, { r: 0.01 });
  cyl(g, 0.12, 0.12, 0.16, mat('#d33a2c', { rough: 0.3 }), st - 0.18, 1.03, -0.15); // pot
  box(g, 0.8, 0.3, 0.5, mat('#c9ccd2', { rough: 0.25, unique: true }), st, 2.0, -0.35, { r: 0.02 }); // hood
  for (let x = x0 + 0.35; x < fx - 0.6; x += 0.7) { if (Math.abs(x - st) < 0.5 || (o.skip || []).some(([a, b]) => x > a - 0.35 && x < b + 0.35)) continue; box(g, 0.66, 0.75, 0.36, mat(cab, { rough: 0.5 }), x, 1.95, -0.43, { r: 0.01 }); box(g, 0.14, 0.02, 0.03, knob, x, 1.63, -0.24, { r: 0.008 }); }
  // fridge
  const fr = put(g, G(), fx, 0, -0.38); box(fr, 0.9, 1.85, 0.75, mat('#aeb4bc', { rough: 0.22, unique: true }), 0, 0.925, 0, { r: 0.03 }); box(fr, 0.88, 0.01, 0.02, '#8d929a', 0, 1.25, 0.38, { r: 0 }); for (const y of [0.85, 1.6]) box(fr, 0.03, 0.4, 0.05, '#9aa0a8', -0.36, y, 0.4, { r: 0.012 });
  for (let i = 0; i < 4; i++) box(fr, 0.12, 0.14, 0.005, mat(['#f9e27a', '#9fd3f0', '#f7a7b8', '#fff'][i]), 0.1 + (i % 2) * 0.16, 1.45 + Math.floor(i / 2) * 0.2, 0.38, { r: 0, rz: (i - 1.5) * 0.08 });
  // counter dressing
  cyl(g, 0.11, 0.09, 0.28, mat('#3a7ac0'), x0 + 0.4, 1.06, -0.4); box(g, 0.3, 0.3, 0.25, mat('#2b2f36'), x0 + cw * 0.55, 1.08, -0.45, { r: 0.03 }); // canister, toaster
  sphere(g, 0.05, '#d33a2c', x0 + cw * 0.15, 0.97, -0.2); sphere(g, 0.05, '#f0b52a', x0 + cw * 0.15 + 0.1, 0.97, -0.15); cyl(g, 0.16, 0.12, 0.06, mat('#e8dcc6'), x0 + cw * 0.15 + 0.05, 0.95, -0.18);
  return g; }
export function island(parent, x, z, o = {}) { const g = put(parent, G(), x, 0, z), w = o.w ?? 2.2; box(g, w, 0.86, 0.8, mat(o.cab ?? '#2f5a7a', { rough: 0.5 }), 0, 0.45, 0, { r: 0.01 }); box(g, w + 0.25, 0.05, 1.0, texMat(T.paint('#e8e4dc', 70), 2, 1, { rough: 0.2 }), 0, 0.905, 0.05, { r: 0.01 });
  for (let i = 0; i < 3; i++) { const sx = -w / 2 + 0.4 + i * (w - 0.8) / 2; cyl(g, 0.17, 0.17, 0.06, mat('#a0683a'), sx, 0.72, 0.65); cyl(g, 0.02, 0.02, 0.7, '#2b2f36', sx, 0.36, 0.65, { seg: 6 }); const r = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.012, 6, 16), mat('#2b2f36')); r.rotation.x = Math.PI / 2; r.position.set(sx, 0.25, 0.65); g.add(r); }
  const bowl = cyl(g, 0.2, 0.12, 0.1, mat('#f4f1ea'), 0.3, 0.98, 0); for (let i = 0; i < 5; i++) sphere(g, 0.06, ['#d33a2c', '#f0b52a', '#3a9a5a'][i % 3], 0.3 + (i - 2) * 0.06, 1.05, (i % 2) * 0.06 - 0.03); return g; }
export function pendant(parent, x, y, z, K, col = '#2b2f36') { cyl(parent, 0.006, 0.006, 0.8, '#222', x, y + 0.4, z, { seg: 4, cast: false }); const s = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.25, 20, 1, true), mat(col, { side: THREE.DoubleSide })); s.position.set(x, y, z); parent.add(s); sphere(parent, 0.06, K.night ? glow('#fff0c8', 2.5) : mat('#f6f0e0'), x, y - 0.1, z, { cast: false }); K.lamp(parent, x, y - 0.15, z, '#ffd59a', 6, 6); }
export function diningSet(parent, x, z) { const g = put(parent, G(), x, 0, z), wd = texMat(T.wood('#9a6a42', 71, 3), 1, 1); box(g, 1.6, 0.05, 0.9, wd, 0, 0.76, 0, { r: 0.015 }); for (const sx of [-0.7, 0.7]) for (const sz of [-0.35, 0.35]) box(g, 0.06, 0.74, 0.06, wd, sx, 0.37, sz, { r: 0.01 });
  for (const sx of [-0.45, 0.45]) { const c = put(g, G(), sx, 0, -0.65); box(c, 0.45, 0.05, 0.42, wd, 0, 0.46, 0, { r: 0.01 }); for (let i = 0; i < 4; i++) box(c, 0.05, 0.5, 0.03, wd, -0.15 + i * 0.1, 0.75, -0.2, { r: 0.005 }); box(c, 0.45, 0.06, 0.04, wd, 0, 1.02, -0.2, { r: 0.01 }); for (const [dx, dz] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) box(c, 0.04, 0.45, 0.04, wd, dx, 0.225, dz, { r: 0.005 }); }
  cyl(g, 0.09, 0.07, 0.2, mat('#3a7ac0'), 0, 0.88, 0); bush(g, 0, 0, { s: 0.1, n: 3, flowers: ['#e05a6a', '#f2c84b'] }).position.y = 0.95; return g; }
export function plant(parent, x, z, s = 1) { const g = put(parent, G(), x, 0, z); cyl(g, 0.2 * s, 0.15 * s, 0.4 * s, mat('#c86a4a', { rough: 0.8 }), 0, 0.2 * s, 0); bush(g, 0, 0, { s: 0.35 * s, n: 6 }).position.y = 0.35 * s; return g; }
export function ceilingFan(parent, x, y, z) { const g = put(parent, G(), x, y, z); cyl(g, 0.02, 0.02, 0.3, '#2b2f36', 0, -0.15, 0, { seg: 6 }); cyl(g, 0.12, 0.1, 0.14, '#2b2f36', 0, -0.35, 0); for (let i = 0; i < 4; i++) { const b = box(g, 0.7, 0.015, 0.14, texMat(T.wood('#8a5a32', 72, 2), 1, 1), Math.cos(i * Math.PI / 2) * 0.45, -0.38, Math.sin(i * Math.PI / 2) * 0.45, { r: 0.01 }); b.rotation.y = -i * Math.PI / 2; } return g; }
export function dresser(parent, x, z, o = {}) { const g = put(parent, G(), x, 0, z), wd = texMat(T.wood(o.wood ?? '#f2efe6', 73, 2), 1, 1); box(g, 1.2, 1.0, 0.5, mat(o.color ?? '#f2efe6', { rough: 0.5 }), 0, 0.5, 0, { r: 0.015 }); for (let i = 0; i < 3; i++) { box(g, 1.1, 0.28, 0.02, mat(o.color ?? '#f2efe6', { rough: 0.5 }), 0, 0.2 + i * 0.3, 0.255, { r: 0.008 }); for (const sx of [-0.3, 0.3]) sphere(g, 0.025, '#c9a24a', sx, 0.2 + i * 0.3, 0.28); } return g; }
export function curtainWindow(parent, x, y, z, w, h, K, o = {}) { const g = put(parent, G(), x, y, z); const R = () => 0.2;
  box(g, w, h, 0.04, K.night ? mat('#1d2448', { rough: 0.2 }) : new THREE.MeshStandardMaterial({ color: '#b8d8f0', roughness: 0.6, metalness: 0, transparent: true, opacity: 0.3 }), 0, 0, -0.02, { r: 0, cast: false });
  const trim = '#f4f1ea'; for (const [w2, h2, xx, yy] of [[w + 0.14, 0.09, 0, h / 2], [w + 0.14, 0.09, 0, -h / 2], [0.09, h, -w / 2, 0], [0.09, h, w / 2, 0], [0.05, h, 0, 0], [w, 0.05, 0, 0]]) box(g, w2, h2, 0.08, trim, xx, yy, 0.02, { r: 0.01 });
  box(g, w + 0.3, 0.06, 0.2, trim, 0, -h / 2 - 0.06, 0.08); cyl(g, 0.02, 0.02, w + 0.8, '#c9a24a', 0, h / 2 + 0.18, 0.12, { rz: Math.PI / 2, seg: 8 });
  const cm = new THREE.MeshStandardMaterial({ color: o.curtain ?? '#c8452e', roughness: 0.95 }); for (const s of [-1, 1]) { const geo = new THREE.BoxGeometry(0.42, h + 0.35, 0.05, 8, 1, 1), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + Math.sin(p.getX(i) * 30) * 0.03); geo.computeVertexNormals(); const m = new THREE.Mesh(geo, cm); m.position.set(s * (w / 2 + 0.12), -0.05, 0.12); m.castShadow = m.receiveShadow = true; g.add(m); }
  return g; }
/** armchair seen from the side on the stage: the person sits facing +x. Near arm (z+) goes to the fg layer so it
    overlaps the 2D character, everything else to mid. Seat top at 0.46 m. */
export function armchair(mid, fg, x, z, o = {}) { const f = fabric(o.color ?? '#3f6f9a', 74), legs = mat('#5a3a22');
  const g = put(mid, G(), x, 0, z), n = put(fg, G(), x, 0, z);
  box(g, 0.78, 0.3, 0.8, f, 0, 0.25, 0, { r: 0.06 }); box(g, 0.66, 0.12, 0.66, f, 0.03, 0.42, 0, { r: 0.05 }); // base + cushion (top 0.48)
  box(g, 0.2, 0.62, 0.8, f, -0.32, 0.72, 0, { r: 0.08, rz: -0.12 }); // back
  box(g, 0.78, 0.26, 0.16, f, 0, 0.56, -0.34, { r: 0.07 }); // far arm
  box(n, 0.78, 0.26, 0.16, f, 0, 0.56, 0.34, { r: 0.07 }); box(n, 0.8, 0.08, 0.17, f, 0, 0.69, 0.34, { r: 0.04 }); // near arm (fg)
  for (const sx of [-0.33, 0.33]) for (const sz of [-0.33, 0.33]) cyl(sz > 0 ? n : g, 0.03, 0.022, 0.12, legs, sx, 0.06, sz, { seg: 8 });
  box(g, 0.34, 0.3, 0.12, mat('#f0b52a', { rough: 0.9 }), -0.18, 0.66, -0.12, { r: 0.05, rz: -0.25 }); // pillow
  return g; }
