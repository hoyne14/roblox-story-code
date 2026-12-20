// US school props: brick building with entrance, flagpole + flag, yellow school bus, lockers, classroom furniture.
import * as THREE from 'three';
import { box, cyl, sphere, mat, glow, rng } from '../util.js';
import * as T from '../tex.js';
import { G, put, tbox, texMat, windowUnit, door } from './common.js';

const label = (txt, w, h, o = {}) => T.art(w, h, (c, W, H) => { c.fillStyle = o.bg ?? '#fff'; c.fillRect(0, 0, W, H); c.fillStyle = o.fg ?? '#222'; let fs = o.size ?? Math.round(H * 0.6); c.font = `bold ${fs}px ${o.font ?? 'Arial'}`; while (c.measureText(txt).width > W * 0.9 && fs > 8) { fs -= 2; c.font = `bold ${fs}px ${o.font ?? 'Arial'}`; } c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, W / 2, H / 2 + 2); if (o.border) { c.strokeStyle = o.fg; c.lineWidth = 6; c.strokeRect(5, 5, W - 10, H - 10); } }, 'lab' + txt + w + h + (o.bg ?? '') + (o.fg ?? ''));
export function sign(parent, txt, w, h, x, y, z, o = {}) { return box(parent, w, h, 0.05, new THREE.MeshStandardMaterial({ map: label(txt, Math.round(w * 160), Math.round(h * 160), o), roughness: 0.6 }), x, y, z, { r: 0.01, ry: o.ry ?? 0 }); }

/** flat-roof brick school, faces +z, x = centre, z = front face. Two floors of window bands, entrance canopy, name. */
export function schoolBuilding(parent, x, z, o = {}) {
  const g = put(parent, G(), x, 0, z), w = o.w ?? 34, d = 14, H = 8.2, night = o.night, R = rng(o.seed ?? 5), trim = '#e8e2d4';
  tbox(g, w, H, d, () => T.brick('#a14a34', '#d6cdbd'), 1, 0, H / 2, -d / 2, { r: 0.01 });
  box(g, w + 0.3, 0.5, d + 0.3, '#d9d2c2', 0, H + 0.25, -d / 2, { r: 0.02 }); // parapet coping
  box(g, w + 0.1, 0.6, 0.1, '#d9d2c2', 0, 0.3, 0.02, { r: 0.01 }); // water table
  for (const fy of [1.9, 5.6]) { box(g, w - 1, 0.2, 0.18, trim, 0, fy - 1.0, 0.06); for (let i = -6; i <= 6; i++) { if (Math.abs(i) <= 1 && fy < 3) continue; windowUnit(g, 1.6, 1.8, i * 2.45, fy, 0.05, { night, R, trim: '#e8e2d4', blinds: true, split: 0.25, lit: night ? R() < 0.35 : undefined }); } }
  // entrance block: projecting, with canopy + double doors + name
  const ew = 7.6; tbox(g, ew, H + 1.2, 1.4, () => T.brick('#8f3f2c', '#d6cdbd', 9), 1, 0, (H + 1.2) / 2, 0.7, { r: 0.01 });
  box(g, ew + 0.3, 0.4, 1.7, '#d9d2c2', 0, H + 1.4, 0.7); sign(g, o.name ?? 'MAPLE ELEMENTARY SCHOOL', 6.6, 0.7, 0, 6.7, 1.43, { bg: '#e8e2d4', fg: '#2a3a5a', font: 'Georgia' });
  for (const dx of [-1.05, 1.05]) door(g, dx, 0, 1.42, { w: 1.0, h: 2.3, color: '#2f4f7a', trim: '#c9c2b4', glassTop: true, night });
  windowUnit(g, 3.4, 1.2, 0, 3.4, 1.42, { night, R, trim: '#c9c2b4', lit: night });
  box(g, 6.2, 0.22, 3.2, '#d9d2c2', 0, 4.4, 2.6, { r: 0.04 }); for (const dx of [-2.8, 2.8]) cyl(g, 0.12, 0.12, 4.3, '#e8e2d4', dx, 2.15, 4.0, { seg: 12 });
  if (night && o.K) { o.K.lamp(g, 0, 4.1, 2.6, '#ffe3b0', 10, 9); sphere(g, 0.12, glow('#fff0d0', 2), -1.5, 4.25, 2.6); sphere(g, 0.12, glow('#fff0d0', 2), 1.5, 4.25, 2.6); }
  for (let i = 0; i < 3; i++) box(g, 6.6, 0.16, 0.4, '#c9c4bb', 0, 0.08 + i * 0.16, 4.6 - i * 0.35, { r: 0.01 }); // steps
  return g;
}
export function flagpole(parent, x, z, h = 10) { const g = put(parent, G(), x, 0, z); cyl(g, 0.05, 0.09, h, mat('#c9ccd2', { rough: 0.3 }), 0, h / 2, 0, { seg: 12 }); sphere(g, 0.12, '#d8b35a', 0, h + 0.05, 0); box(g, 1.2, 0.4, 1.2, '#c9c4bb', 0, 0.2, 0, { r: 0.03 });
  const ft = T.art(380, 200, (c, W, H) => { for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#b22234'; c.fillRect(0, i * H / 13, W, H / 13 + 1); } c.fillStyle = '#3c3b6e'; c.fillRect(0, 0, W * 0.4, H * 7 / 13); c.fillStyle = '#fff'; for (let r = 0; r < 9; r++) for (let k = 0; k < (r % 2 ? 5 : 6); k++) c.fillRect(8 + k * 25 + (r % 2) * 12, 6 + r * 11.5, 4, 4); }, 'usflag');
  const geo = new THREE.PlaneGeometry(1.9, 1.0, 16, 4); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + 0.95) / 1.9; p.setZ(i, Math.sin(u * 5) * 0.08 * u); p.setY(i, p.getY(i) - u * u * 0.12); } geo.computeVertexNormals();
  const f = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: ft, roughness: 0.8, side: THREE.DoubleSide })); f.position.set(0.97, h - 0.6, 0); f.castShadow = true; g.add(f); return g; }
/** yellow school bus (US), faces +x */
export function schoolBus(parent, x, z, o = {}) {
  const g = put(parent, G(), x, 0, z, o.ry ?? 0), Y = new THREE.MeshStandardMaterial({ color: '#f2b51c', roughness: 0.35, metalness: 0.05 }), L = 10.5, Wd = 2.45, night = o.night;
  box(g, L - 1.6, 2.15, Wd, Y, -0.8, 0.55 + 1.08, 0, { r: 0.2 }); box(g, 1.7, 1.1, Wd - 0.1, Y, L / 2 - 0.85, 0.55 + 0.55, 0, { r: 0.18 }); // body + hood
  box(g, L - 1.5, 0.12, Wd + 0.02, '#1b1b1f', -0.8, 1.35, 0, { r: 0.02 }); box(g, L - 1.5, 0.1, Wd + 0.02, '#1b1b1f', -0.8, 0.95, 0, { r: 0.02 }); // black rub rails
  const gl = new THREE.MeshStandardMaterial({ color: '#25303f', roughness: 0.1, metalness: 0.5 });
  for (let i = 0; i < 8; i++) for (const sz of [-1, 1]) box(g, 0.82, 0.72, 0.04, gl, L / 2 - 2.6 - i * 0.98, 2.15, sz * (Wd / 2 + 0.005), { r: 0.04 });
  box(g, 0.04, 0.9, Wd - 0.3, gl, L / 2 - 1.66, 2.1, 0, { r: 0.04 }); // windshield
  box(g, 0.05, 0.5, 1.9, '#1b1b1f', L / 2 + 0.01, 0.95, 0, { r: 0.05 }); // grille/bumper
  const sideTxt = T.art(1024, 96, (c, W, H) => { c.fillStyle = '#f2b51c'; c.fillRect(0, 0, W, H); c.fillStyle = '#111'; c.font = 'bold 70px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.text ?? 'SCHOOL BUS', W / 2, H / 2 + 3); }, 'bus');
  for (const sz of [-1, 1]) box(g, 4.6, 0.42, 0.02, new THREE.MeshStandardMaterial({ map: sideTxt, roughness: 0.4 }), -1.6, 1.62, sz * (Wd / 2 + 0.012), { r: 0 });
  box(g, 0.05, 0.36, 1.6, new THREE.MeshStandardMaterial({ map: sideTxt, roughness: 0.4 }), -L / 2 - 0.01 + 0.8 - 0.8, 2.5, 0, { r: 0 });
  for (const sx of [L / 2 - 1.2, -L / 2 + 2.2]) for (const sz of [-1, 1]) { cyl(g, 0.48, 0.48, 0.34, '#1c1c20', sx, 0.48, sz * (Wd / 2 - 0.12), { rx: Math.PI / 2, seg: 24 }); cyl(g, 0.26, 0.26, 0.36, '#8d929a', sx, 0.48, sz * (Wd / 2 - 0.12), { rx: Math.PI / 2, seg: 16 }); }
  // stop arm + flashing lights + door
  box(g, 0.05, 0.5, 0.5, '#c8202a', L / 2 - 2.9, 1.9, Wd / 2 + 0.3, { r: 0.08 }); for (const dx of [-1, 1]) sphere(g, 0.1, night ? glow('#ff5a3a', 1.5) : mat('#c8452a'), L / 2 - 1.8 + dx * 0.25 - 0.3, 2.85, 0);
  box(g, 0.75, 1.9, 0.04, gl, L / 2 - 2.05, 1.65, Wd / 2 + 0.01, { r: 0.03 });
  for (const sz of [-0.8, 0.8]) box(g, 0.06, 0.18, 0.34, night ? glow('#fff4d8', 2.5) : mat('#f4f2ea'), L / 2 + 0.03, 1.05, sz, { r: 0.04 });
  return g;
}
/** row of hallway lockers along x (faces +z), n lockers */
export function lockers(parent, x0, z, n, o = {}) { const col = o.color ?? '#2d5fa8', lw = 0.38, h = 1.85, g = put(parent, G(), x0, 0, z);
  const tx = T.art(128, 512, (c, W, H) => { c.fillStyle = col; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 4; c.strokeRect(4, 4, W - 8, H - 8); c.fillStyle = 'rgba(0,0,0,.45)'; for (let i = 0; i < 6; i++) { c.fillRect(30, 30 + i * 12, W - 60, 5); c.fillRect(30, 400 + i * 12, W - 60, 5); } c.fillStyle = '#c9ccd2'; c.fillRect(W - 34, H / 2 - 30, 12, 60); c.fillStyle = '#fff'; c.fillRect(24, 110, 34, 18); }, 'lock' + col);
  const m = new THREE.MeshStandardMaterial({ map: tx, roughness: 0.45, metalness: 0.15 });
  for (let i = 0; i < n; i++) box(g, lw - 0.01, h, 0.45, m, i * lw, 0.12 + h / 2, -0.22, { r: 0.008 });
  box(g, n * lw, 0.12, 0.45, '#3a3d44', (n - 1) * lw / 2, 0.06, -0.22, { r: 0 }); box(g, n * lw + 0.02, 0.06, 0.5, new THREE.Color(col).multiplyScalar(0.8).getStyle(), (n - 1) * lw / 2, 0.12 + h + 0.03, -0.24, { r: 0.01 });
  return g; }
/** student desk + chair combo (faces -z: the student sits looking at the back wall/board) */
export function studentDesk(parent, x, z, o = {}) { const g = put(parent, G(), x, 0, z, o.ry ?? 0), metal = mat('#7d828a', { rough: 0.35 }), top = texMat(T.wood('#c9a06a', 41, 3), 1, 1);
  box(g, 0.75, 0.04, 0.55, top, 0, 0.74, 0, { r: 0.015 }); box(g, 0.7, 0.18, 0.45, mat('#7d828a', { rough: 0.4 }), 0, 0.6, 0.02, { r: 0.01 });
  for (const [dx, dz] of [[-0.32, -0.22], [0.32, -0.22], [-0.32, 0.22], [0.32, 0.22]]) cyl(g, 0.018, 0.018, 0.72, metal, dx, 0.36, dz, { seg: 8 });
  const ch = o.chair ?? ['#d0412c', '#2f6fb0', '#3a9a5a', '#f0b52a'][Math.floor((x * 7 + z * 3) % 4 + 4) % 4];
  box(g, 0.42, 0.04, 0.4, mat(ch, { rough: 0.4 }), 0, 0.45, 0.5, { r: 0.02 }); box(g, 0.42, 0.34, 0.04, mat(ch, { rough: 0.4 }), 0, 0.68, 0.72, { r: 0.02 });
  for (const [dx, dz] of [[-0.18, 0.33], [0.18, 0.33], [-0.18, 0.68], [0.18, 0.68]]) cyl(g, 0.015, 0.015, 0.45, metal, dx, 0.225, dz, { seg: 6 });
  if (o.stuff !== false) { box(g, 0.22, 0.03, 0.3, mat(['#e8e4da', '#f2d24a', '#7ab0e0'][Math.abs(Math.round(x * 3)) % 3]), 0.1, 0.775, 0, { r: 0.005, ry: 0.2 }); cyl(g, 0.008, 0.008, 0.16, '#f0c23a', -0.15, 0.77, 0.05, { rz: Math.PI / 2, ry: 0.5 }); }
  return g; }
export function teacherDesk(parent, x, z, o = {}) { const g = put(parent, G(), x, 0, z, o.ry ?? 0), wd = texMat(T.wood('#8a5a32', 42, 4), 1.5, 1);
  box(g, 1.6, 0.05, 0.8, wd, 0, 0.76, 0, { r: 0.01 }); box(g, 0.5, 0.72, 0.75, wd, -0.52, 0.37, 0, { r: 0.01 }); box(g, 1.55, 0.5, 0.04, wd, 0, 0.48, 0.36, { r: 0.01 });
  for (let i = 0; i < 3; i++) box(g, 0.4, 0.02, 0.02, '#c9ccd2', -0.52, 0.2 + i * 0.22, 0.385, { r: 0 });
  sphere(g, 0.09, mat('#d0412c', { rough: 0.3 }), 0.5, 0.86, 0.1); box(g, 0.3, 0.2, 0.25, mat('#f0ece2'), 0.1, 0.88, -0.1, { r: 0.01 }); // apple, papers
  cyl(g, 0.05, 0.05, 0.12, mat('#2f6fb0'), -0.3, 0.84, 0.15); for (let i = 0; i < 3; i++) cyl(g, 0.006, 0.006, 0.16, ['#f0c23a', '#d0412c', '#222'][i], -0.3 + i * 0.012, 0.95, 0.15);
  for (let i = 0; i < 4; i++) box(g, 0.06, 0.24, 0.18, mat(['#a33', '#36a', '#3a6', '#a83'][i]), 0.55 + i * 0.07, 0.9, -0.22, { r: 0.005 });
  return g; }
/** whiteboard with marker writing (or chalkboard) on a wall at z, centred x */
export function board(parent, x, y, z, w = 4.2, h = 1.3, o = {}) { const g = put(parent, G(), x, y, z);
  const tx = T.art(1024, 320, (c, W, H) => { c.fillStyle = o.chalk ? '#2f4a3a' : '#f7f7f4'; c.fillRect(0, 0, W, H); c.fillStyle = o.chalk ? 'rgba(255,255,255,.85)' : '#2a4f9a'; c.font = 'bold 46px "Comic Sans MS", Arial'; c.fillText(o.line1 ?? 'Today: Fractions', 40, 70); c.fillStyle = o.chalk ? 'rgba(255,255,255,.8)' : '#c0392b'; c.font = '40px "Comic Sans MS", Arial'; c.fillText(o.line2 ?? '1/2 + 1/4 = 3/4', 60, 150); c.fillStyle = o.chalk ? 'rgba(255,255,255,.7)' : '#2a8a4a'; c.fillText(o.line3 ?? 'Homework: p. 42', 60, 225);
    c.strokeStyle = o.chalk ? 'rgba(255,255,255,.7)' : '#2a4f9a'; c.lineWidth = 4; c.beginPath(); c.arc(W - 200, H / 2, 80, 0, Math.PI * 2); c.moveTo(W - 200, H / 2); c.lineTo(W - 200, H / 2 - 80); c.moveTo(W - 200, H / 2); c.lineTo(W - 130, H / 2 + 40); c.stroke(); }, 'board' + (o.chalk ? 1 : 0) + (o.line1 ?? ''));
  box(g, w, h, 0.03, new THREE.MeshStandardMaterial({ map: tx, roughness: o.chalk ? 0.9 : 0.25 }), 0, 0, 0.02, { r: 0 });
  box(g, w + 0.1, 0.06, 0.06, '#b9bcc2', 0, h / 2, 0.03); box(g, w + 0.1, 0.06, 0.06, '#b9bcc2', 0, -h / 2, 0.03); box(g, 0.06, h, 0.06, '#b9bcc2', -w / 2, 0, 0.03); box(g, 0.06, h, 0.06, '#b9bcc2', w / 2, 0, 0.03);
  box(g, w * 0.6, 0.04, 0.1, '#b9bcc2', 0, -h / 2 - 0.04, 0.08); for (let i = 0; i < 3; i++) box(g, 0.12, 0.025, 0.025, mat(['#2a4f9a', '#c0392b', '#2a8a4a'][i]), -0.5 + i * 0.2, -h / 2 - 0.005, 0.09, { r: 0 });
  return g; }
export function wallClock(parent, x, y, z) { const g = put(parent, G(), x, y, z); cyl(g, 0.22, 0.22, 0.06, '#222', 0, 0, 0.03, { rx: Math.PI / 2 });
  const t = T.art(256, 256, (c, W, H) => { c.fillStyle = '#fbfbf7'; c.beginPath(); c.arc(W / 2, H / 2, W / 2, 0, 7); c.fill(); c.fillStyle = '#222'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.fillRect(W / 2 + Math.cos(a) * 100 - 3, H / 2 + Math.sin(a) * 100 - 3, 6, 6); } c.strokeStyle = '#222'; c.lineWidth = 8; c.beginPath(); c.moveTo(W / 2, H / 2); c.lineTo(W / 2 + 40, H / 2 - 50); c.moveTo(W / 2, H / 2); c.lineTo(W / 2 - 70, H / 2 + 10); c.stroke(); }, 'clock');
  const f = new THREE.Mesh(new THREE.CircleGeometry(0.19, 32), new THREE.MeshStandardMaterial({ map: t, roughness: 0.4 })); f.position.z = 0.065; g.add(f); return g; }
export function poster(parent, x, y, z, w, h, draw, key) { return box(parent, w, h, 0.01, new THREE.MeshStandardMaterial({ map: T.art(Math.round(w * 200), Math.round(h * 200), draw, key), roughness: 0.7 }), x, y, z, { r: 0, cast: false }); }
/** alphabet strip above the board */
export function alphabet(parent, x, y, z, w = 9) { poster(parent, x, y, z, w, 0.32, (c, W, H) => { const L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', cs = ['#d0412c', '#2f6fb0', '#3a9a5a', '#f0b52a', '#8a4ab0']; for (let i = 0; i < 26; i++) { c.fillStyle = cs[i % 5]; c.fillRect(i * W / 26 + 2, 2, W / 26 - 4, H - 4); c.fillStyle = '#fff'; c.font = `bold ${H * 0.55}px Arial`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(L[i] + L[i].toLowerCase(), i * W / 26 + W / 52, H / 2 + 2); } }, 'abc'); }
export function bookshelf(parent, x, z, o = {}) { const g = put(parent, G(), x, 0, z, o.ry ?? 0), w = o.w ?? 1.6, h = o.h ?? 1.2, wd = texMat(T.wood(o.wood ?? '#a8763f', 43, 4), 1, 1), R = rng(o.seed ?? Math.floor(x * 10));
  box(g, w, h, 0.03, wd, 0, h / 2, -0.185, { r: 0.005 }); for (const sx of [-1, 1]) box(g, 0.04, h, 0.4, wd, sx * (w / 2 - 0.02), h / 2, 0, { r: 0.008 }); box(g, w, 0.04, 0.4, wd, 0, h - 0.02, 0, { r: 0.008 }); const sh = o.shelves ?? 3;
  for (let s = 0; s < sh; s++) { const y0 = 0.06 + s * (h - 0.1) / sh; let bx = -w / 2 + 0.08; while (bx < w / 2 - 0.12) { const bw = 0.04 + R() * 0.05, bh = (h - 0.1) / sh * (0.6 + R() * 0.3); box(g, bw, bh, 0.26, mat(['#b33', '#36a', '#3a6', '#d93', '#639', '#eee', '#a52'][Math.floor(R() * 7)], { rough: 0.6 }), bx + bw / 2, y0 + 0.02 + bh / 2, 0, { r: 0.004, rz: R() < 0.08 ? 0.2 : 0 }); bx += bw + 0.005; } box(g, w - 0.04, 0.03, 0.38, wd, 0, y0, 0, { r: 0 }); }
  if (o.globe) { cyl(g, 0.12, 0.15, 0.08, '#6a4a2a', w / 2 - 0.3, h + 0.04, 0); const gb = sphere(g, 0.2, new THREE.MeshStandardMaterial({ map: T.art(256, 128, (c, W, H) => { c.fillStyle = '#3a7ac0'; c.fillRect(0, 0, W, H); c.fillStyle = '#6aa84a'; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse((i * 47) % W, 20 + (i * 31) % 90, 18 + i * 3, 12 + i % 3 * 6, i, 0, 7); c.fill(); } }, 'globe'), roughness: 0.4 }), w / 2 - 0.3, h + 0.3, 0); gb.rotation.z = 0.4; }
  return g; }
export function exitSign(parent, x, y, z, K) { const g = put(parent, G(), x, y, z); box(g, 0.5, 0.24, 0.06, mat('#f2f2ee'), 0, 0, 0.03, { r: 0.01 }); box(g, 0.42, 0.16, 0.01, new THREE.MeshBasicMaterial({ map: label('EXIT', 210, 80, { bg: '#f2f2ee', fg: '#d0201a' }), toneMapped: false }), 0, 0, 0.065, { r: 0, cast: false }); return g; }
export function fluorescent(parent, x, y, z, K, w = 1.2) { box(parent, w, 0.06, 0.6, mat('#e8e8e4'), x, y, z, { r: 0.01, cast: false }); box(parent, w - 0.1, 0.02, 0.5, glow('#fbfaf2', K.night ? 1.6 : 1.1), x, y - 0.035, z, { r: 0, cast: false }); }
export function fountain(parent, x, z) { const g = put(parent, G(), x, 0, z); box(g, 0.5, 0.35, 0.4, mat('#c9ccd2', { rough: 0.25, unique: true }), 0, 0.95, 0.2, { r: 0.04 }); box(g, 0.08, 0.8, 0.08, '#9aa0a8', 0, 0.4, 0.05); return g; }
export function trophyCase(parent, x, z) { const g = put(parent, G(), x, 0, z), wd = texMat(T.wood('#7a4a28', 44, 4), 1, 1); box(g, 2.0, 0.9, 0.5, wd, 0, 0.45, 0, { r: 0.01 }); box(g, 2.0, 1.2, 0.5, new THREE.MeshStandardMaterial({ color: '#c8d8e8', transparent: true, opacity: 0.25, roughness: 0.05 }), 0, 1.5, 0, { r: 0, cast: false }); box(g, 2.04, 0.06, 0.54, wd, 0, 2.12, 0);
  for (let i = 0; i < 5; i++) { const gold = mat('#d8b040', { rough: 0.25, unique: true }); gold.metalness = 0.6; cyl(g, 0.06, 0.03, 0.25 + (i % 2) * 0.1, gold, -0.8 + i * 0.4, 1.05 + 0.13, 0, { seg: 12 }); sphere(g, 0.07, gold, -0.8 + i * 0.4, 1.38 + (i % 2) * 0.1, 0); box(g, 0.14, 0.08, 0.14, '#222', -0.8 + i * 0.4, 0.94, 0); } return g; }
export function bulletin(parent, x, y, z, w = 2.2, h = 1.2) { poster(parent, x, y, z, w, h, (c, W, H) => { c.fillStyle = '#b98a5a'; c.fillRect(0, 0, W, H); for (let i = 0; i < 800; i++) { c.fillStyle = `rgba(80,50,20,${Math.random() * 0.2})`; c.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
  const cs = ['#fff', '#f9e27a', '#9fd3f0', '#f7a7b8', '#b9e3a0']; let k = 0; for (let r = 0; r < 2; r++) for (let q = 0; q < 4; q++) { const px = 20 + q * W / 4, py = 20 + r * H / 2; c.save(); c.translate(px + 50, py + 50); c.rotate((k % 3 - 1) * 0.05); c.fillStyle = cs[k % 5]; c.fillRect(-50, -50, W / 4 - 40, H / 2 - 40); c.fillStyle = '#555'; for (let l = 0; l < 4; l++) c.fillRect(-40, -30 + l * 18, W / 4 - 70, 4); c.fillStyle = '#d0201a'; c.beginPath(); c.arc(W / 8 - 70, -46, 6, 0, 7); c.fill(); c.restore(); k++; } c.strokeStyle = '#7a4a28'; c.lineWidth = 14; c.strokeRect(0, 0, W, H); }, 'bulletin' + w); }
