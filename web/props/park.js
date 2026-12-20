// US park props: benches, picnic table, playground (slide, swings, climber), lamp posts, fence, pond, sign.
import * as THREE from 'three';
import { box, cyl, sphere, mat, glow } from '../util.js';
import * as T from '../tex.js';
import { G, put, texMat } from './common.js';
import { sign } from './school.js';

export function bench(parent, x, z, o = {}) { const g = put(parent, G(), x, 0, z, o.ry ?? 0), wd = texMat(T.wood('#a0683a', 51, 2), 1, 1), iron = mat('#2b2f36', { rough: 0.4 });
  for (let i = 0; i < 3; i++) box(g, 1.8, 0.04, 0.12, wd, 0, 0.46, -0.13 + i * 0.14, { r: 0.012 });
  for (let i = 0; i < 2; i++) box(g, 1.8, 0.11, 0.035, wd, 0, 0.62 + i * 0.15, -0.26, { r: 0.012, rx: -0.15 });
  for (const sx of [-0.75, 0.75]) { box(g, 0.06, 0.46, 0.5, iron, sx, 0.23, 0, { r: 0.02 }); box(g, 0.06, 0.42, 0.06, iron, sx, 0.66, -0.28, { r: 0.01, rx: -0.15 }); box(g, 0.06, 0.06, 0.45, iron, sx, 0.62, 0.0, { r: 0.02 }); }
  return g; }
export function picnicTable(parent, x, z, o = {}) { const g = put(parent, G(), x, 0, z, o.ry ?? 0), wd = texMat(T.wood('#9a6a42', 52, 3), 1, 1);
  for (let i = 0; i < 5; i++) box(g, 1.9, 0.05, 0.15, wd, 0, 0.76, -0.32 + i * 0.16, { r: 0.012 });
  for (const sz of [-0.68, 0.68]) for (let i = 0; i < 2; i++) box(g, 1.9, 0.05, 0.14, wd, 0, 0.45, sz + (i - 0.5) * 0.15, { r: 0.012 });
  for (const sx of [-0.7, 0.7]) for (const s of [-1, 1]) { box(g, 0.08, 0.95, 0.08, wd, sx, 0.4, s * 0.38, { r: 0.01, rx: s * 0.55 }); } for (const sx of [-0.7, 0.7]) box(g, 0.08, 0.06, 1.7, wd, sx, 0.4, 0, { r: 0.01 });
  return g; }
export function parkLamp(parent, x, z, K) { const g = put(parent, G(), x, 0, z), iron = mat('#24282e', { rough: 0.4 }); cyl(g, 0.06, 0.09, 3.6, iron, 0, 1.8, 0, { seg: 12 }); cyl(g, 0.16, 0.2, 0.3, iron, 0, 0.15, 0, { seg: 12 });
  cyl(g, 0.2, 0.12, 0.45, K.night ? glow('#ffe2a8', 2.2) : new THREE.MeshStandardMaterial({ color: '#eef0ea', roughness: 0.1, transparent: true, opacity: 0.8 }), 0, 3.85, 0, { seg: 8 }); const cap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.25, 8), iron); cap.position.y = 4.18; cap.castShadow = true; g.add(cap);
  K.lamp(g, 0, 3.7, 0, '#ffd59a', 30, 14, { shadow: true }); return g; }
export function slide(parent, x, z, o = {}) { const g = put(parent, G(), x, 0, z, o.ry ?? 0), red = mat('#d33a2c', { rough: 0.35 }), post = mat('#2f6fb0', { rough: 0.35 });
  for (const [px, pz] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) cyl(g, 0.06, 0.06, 2.8, post, px, 1.4, pz, { seg: 12 });
  box(g, 1.3, 0.08, 1.3, mat('#f0b52a', { rough: 0.5 }), 0, 1.5, 0, { r: 0.02 }); const roof = new THREE.Mesh(new THREE.ConeGeometry(1.05, 0.8, 4), mat('#3a9a5a', { rough: 0.4 })); roof.position.y = 3.2; roof.rotation.y = Math.PI / 4; roof.castShadow = true; g.add(roof);
  const sl = box(g, 0.7, 0.06, 2.6, red, 1.65, 0.85, 0, { r: 0.03 }); sl.rotation.z = 0; sl.rotation.y = Math.PI / 2; sl.rotation.x = 0; sl.rotation.order = 'YXZ'; sl.rotation.x = -0.58;
  for (const s of [-1, 1]) { const rl = box(g, 2.6, 0.18, 0.05, red, 1.65, 0.97, s * 0.36, { r: 0.02 }); rl.rotation.z = -0.58; }
  for (let i = 0; i < 5; i++) box(g, 0.08, 0.05, 0.7, '#f0b52a', -0.95 - i * 0.12, 0.3 + i * 0.3, 0, { r: 0.015 }); for (const s of [-1, 1]) { const r = box(g, 0.06, 1.7, 0.06, post, -1.2, 0.85, s * 0.38, { r: 0.02 }); r.rotation.z = -0.35; }
  return g; }
export function swings(parent, x, z, o = {}) { const g = put(parent, G(), x, 0, z, o.ry ?? 0), frame = mat('#2f6fb0', { rough: 0.35 }), w = 3.2;
  for (const sx of [-w / 2, w / 2]) for (const s of [-1, 1]) { const l = cyl(g, 0.05, 0.05, 2.7, frame, sx, 1.27, s * 0.5, { seg: 10 }); l.rotation.x = s * 0.38; }
  cyl(g, 0.06, 0.06, w + 0.2, frame, 0, 2.5, 0, { rz: Math.PI / 2, seg: 12 });
  for (const sx of [-0.7, 0.7]) { for (const dz of [-0.13, 0.13]) cyl(g, 0.008, 0.008, 2.0, '#9aa0a8', sx, 1.5, dz, { seg: 4 }); box(g, 0.55, 0.04, 0.22, mat(sx < 0 ? '#d33a2c' : '#f0b52a', { rough: 0.5 }), sx, 0.5, 0, { r: 0.02 }); }
  return g; }
export function climber(parent, x, z) { const g = put(parent, G(), x, 0, z), m = mat('#3a9a5a', { rough: 0.35 }); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { cyl(g, 0.03, 0.03, 1.8, m, -0.9 + i * 0.6, 0.9, -0.6 + j * 0.6, { seg: 6 }); } for (let k = 1; k < 4; k++) { for (let j = 0; j < 3; j++) cyl(g, 0.025, 0.025, 1.8, m, 0, k * 0.55, -0.6 + j * 0.6, { rz: Math.PI / 2, seg: 6 }); for (let i = 0; i < 4; i++) cyl(g, 0.025, 0.025, 1.2, m, -0.9 + i * 0.6, k * 0.55, 0, { rx: Math.PI / 2, seg: 6 }); } return g; }
export function parkBin(parent, x, z) { const g = put(parent, G(), x, 0, z); cyl(g, 0.3, 0.27, 0.85, mat('#2f5a3a', { rough: 0.45 }), 0, 0.425, 0, { seg: 20 }); for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.015, 6, 24), mat('#24282e')); t.rotation.x = Math.PI / 2; t.position.y = 0.15 + i * 0.32; g.add(t); } cyl(g, 0.32, 0.32, 0.05, '#24282e', 0, 0.87, 0, { seg: 20 }); return g; }
export function chainFence(parent, x0, x1, z, h = 1.2) { const tx = T.art(128, 128, (c, W, H) => { c.clearRect(0, 0, W, H); c.strokeStyle = '#a9adb3'; c.lineWidth = 3; for (let i = -W; i < W * 2; i += 16) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + H, H); c.moveTo(i + H, 0); c.lineTo(i, H); c.stroke(); } }, 'chain');
  T.rep(tx, (x1 - x0) / 0.4, h / 0.4); const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, h), new THREE.MeshStandardMaterial({ map: tx, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.4 })); m.position.set((x0 + x1) / 2, h / 2, z); m.castShadow = true; parent.add(m);
  for (let x = x0; x <= x1 + 0.01; x += 2.5) cyl(parent, 0.035, 0.035, h + 0.05, '#9aa0a8', x, (h + 0.05) / 2, z, { seg: 8 }); cyl(parent, 0.025, 0.025, x1 - x0, '#9aa0a8', (x0 + x1) / 2, h, z, { rz: Math.PI / 2, seg: 8 }); }
export function pond(parent, x, z, rx = 5, rz = 2.4) { const w = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshStandardMaterial({ color: '#3f7fae', roughness: 0.08, metalness: 0.2, envMapIntensity: 1.5 })); w.rotation.x = -Math.PI / 2; w.scale.set(rx, rz, 1); w.position.set(x, 0.03, z); w.receiveShadow = true; parent.add(w);
  const rim = new THREE.Mesh(new THREE.RingGeometry(0.97, 1.08, 48), mat('#9a948a', { rough: 0.9 })); rim.rotation.x = -Math.PI / 2; rim.scale.set(rx, rz, 1); rim.position.set(x, 0.035, z); parent.add(rim);
  for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.CircleGeometry(0.22, 12), mat('#4f9a3c')); p.rotation.x = -Math.PI / 2; p.position.set(x - rx * 0.5 + i * rx * 0.3, 0.04, z + (i % 2 - 0.5) * rz * 0.6); parent.add(p); } }
export function parkSign(parent, x, z, txt = 'MAPLE GROVE PARK') { const g = put(parent, G(), x, 0, z); for (const sx of [-1.2, 1.2]) box(g, 0.18, 1.3, 0.18, '#6a4a2a', sx, 0.65, 0); sign(g, txt, 2.6, 0.7, 0, 1.0, 0.1, { bg: '#2f5a3a', fg: '#f2ead0', font: 'Georgia', border: true }); return g; }
export function path(parent, x0, x1, zNear, zFar) { const m = texMat(T.concrete(53, '#d2c8b6'), (x1 - x0) / 1.8, (zNear - zFar) / 1.8); box(parent, x1 - x0, 0.05, zNear - zFar, m, (x0 + x1) / 2, 0.025, (zNear + zFar) / 2, { r: 0, cast: false }); }
export function flowerBed(parent, x, z, w = 2.4, d = 1.0, cols = ['#e05a6a', '#f2c84b', '#9a6ad0', '#ffffff']) { box(parent, w, 0.18, d, texMat(T.dirt(54, '#6a4a32'), w, d), x, 0.09, z, { r: 0.04 }); let k = 0; for (let i = 0; i < w / 0.18; i++) for (let j = 0; j < d / 0.2; j++) { const px = x - w / 2 + 0.12 + i * 0.18, pz = z - d / 2 + 0.12 + j * 0.2; cyl(parent, 0.01, 0.01, 0.2, '#3f7a33', px, 0.28, pz, { seg: 4, cast: false }); sphere(parent, 0.06, cols[k++ % cols.length], px, 0.4, pz, { cast: false }); } }
