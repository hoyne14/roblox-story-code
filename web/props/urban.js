// US suburban street props: houses, cars, mailbox, hydrant, street lights, signs, power poles, bins, hoop.
import * as THREE from 'three';
import { box, cyl, sphere, mat, glow, rng } from '../util.js';
import * as T from '../tex.js';
import { G, put, tbox, texMat, windowUnit, door, gableRoof, picketFence, bush, ground } from './common.js';

/** two-storey (or ranch) American house facing +z. x,z = front-centre at ground. */
export function house(parent, x, z, o = {}) {
  const R = rng(o.seed ?? Math.floor(x * 7 + 3)), g = put(parent, G(), x, 0, z, o.ry ?? 0), night = o.night;
  const w = o.w ?? 9, d = o.d ?? 8, st = o.stories ?? 2, fh = 2.9, H = st * fh + 0.5, sid = o.siding ?? '#e9e2d0', trim = o.trim ?? '#f6f3ec';
  box(g, w + 0.1, 0.5, d + 0.1, texMat(T.concrete(21, '#b9b3a8'), w / 1.5, 0.4), 0, 0.25, -d / 2, { r: 0.01 }); // foundation
  tbox(g, w, H - 0.5, d, () => T.siding(sid, o.seed ?? 1), 1, 0, 0.5 + (H - 0.5) / 2, -d / 2, { r: 0.01 });
  for (const sx of [-1, 1]) box(g, 0.16, H - 0.5, 0.16, trim, sx * (w / 2 - 0.02), 0.5 + (H - 0.5) / 2, -0.02, { r: 0.01 }); // corner boards
  gableRoof(g, w, d, o.roofH ?? 2.6, 0, H, -d / 2, { color: o.roof ?? '#55505c', siding: sid, trim, seed: o.seed ?? 2 });
  if (o.chimney !== false) tbox(g, 0.9, 3.2, 0.9, () => T.brick('#9a4a36'), 1, w / 2 - 1.4, H + 1.3, -d / 2 - 1.2);
  const ww = 1.05, wh = 1.45, cols = o.garage ? [-w / 2 + 1.4, -w / 2 + 3.2] : [-w / 2 + 1.5, -1.4, 1.4, w / 2 - 1.5];
  const wopt = { night, R, trim, shutters: o.shutters, curtains: o.curtains ?? '#f3e9d2' };
  if (st > 1) for (const cx of (o.garage ? [-w / 2 + 1.4, -w / 2 + 3.4, w / 2 - 3.2, w / 2 - 1.4] : cols)) windowUnit(g, ww, wh, cx, fh + 0.5 + 1.55, 0.04, wopt);
  const dx = o.garage ? -0.2 : 0;
  for (const cx of cols) if (Math.abs(cx - dx) > 1.2) windowUnit(g, ww * 1.15, wh, cx, 0.5 + 1.45, 0.04, { ...wopt, box: o.flowerBox ? '#7a4a2a' : null });
  door(g, dx, 0.5 + (o.porch ? 0.25 : 0), 0.04, { color: o.door ?? '#7a2e2a', trim, night, glassTop: R() < 0.4 });
  if (o.garage) { const gx = w / 2 - 2.3; const gm = texMat(T.art(256, 256, (c, W, H) => { c.fillStyle = '#f1eee6'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 3; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(0, i * H / 4); c.lineTo(W, i * H / 4); c.stroke(); } for (let i = 1; i < 4; i++) for (let j = 0; j < 4; j++) c.strokeRect(i * W / 4 - W / 8 + 8, j * H / 4 + 10, W / 4 - 16, H / 4 - 20); }, 'garage'), 1, 1);
    box(g, 3.4, 2.4, 0.08, gm, gx, 0.5 + 1.2, 0.04, { r: 0.01 }); box(g, 3.7, 0.14, 0.12, trim, gx, 0.5 + 2.45, 0.05); }
  if (o.porch) { // covered porch: deck, steps, columns, rail, roof
    const pw = o.porchW ?? 4.2, pd = 2.0, pcx = dx;
    box(g, pw, 0.75, pd, texMat(T.wood('#9a7a5a', 4, 6), pw / 1.5, pd / 1.5), pcx, 0.375, pd / 2, { r: 0.01 });
    for (let i = 0; i < 3; i++) box(g, 1.4, 0.18, 0.32, '#b9b3a8', pcx, 0.09 + i * 0.18, pd + 0.48 - i * 0.3, { r: 0.01 });
    for (const sx of [-1, 1]) { box(g, 0.18, 2.5, 0.18, trim, pcx + sx * (pw / 2 - 0.15), 0.75 + 1.25, pd - 0.15, { r: 0.02 }); for (let k = 0; k < 6; k++) box(g, 0.05, 0.7, 0.05, trim, pcx + sx * (pw / 2 - 0.3 - k * 0.22), 1.1, pd - 0.15, { r: 0 }); box(g, pw / 2 - 0.9, 0.07, 0.09, trim, pcx + sx * (pw / 4 + 0.35), 1.48, pd - 0.15); }
    box(g, pw + 0.5, 0.18, pd + 0.4, trim, pcx, 3.35, pd / 2, { r: 0.01 });
    box(g, pw + 0.6, 0.1, pd + 0.55, texMat(T.shingles(o.roof ?? '#55505c', 7), pw, 2), pcx, 3.5, pd / 2 + 0.05, { r: 0.01, rx: -0.12 });
    sphere(g, 0.09, night ? glow('#ffd28a', 2) : mat('#fff2d0'), pcx + 0.8, 2.75, 0.18); if (night && o.K) o.K.lamp(g, pcx, 2.9, 0.9, '#ffcf8a', 6, 7);
    for (const sx of [-1, 1]) sphere(g, 0.22, '#8a5a3a', pcx + sx * 1.6, 0.95, pd - 0.5, { sx: 1, sy: 0.7 }); // planters
  }
  if (o.lawnStuff !== false) { bush(g, -w / 2 + 1.0, 0.7, { s: 0.65 }); bush(g, w / 2 - 0.9, 0.7, { s: 0.6, flowers: ['#e05a6a', '#f2c84b'] }); }
  return g;
}

/** sedan / suv / pickup. faces +x by default (ry to turn). colour, lights on at night. */
export function car(parent, x, z, o = {}) {
  const g = put(parent, G(), x, 0, z, o.ry ?? 0), col = o.color ?? '#c0392b', type = o.type ?? 'sedan', night = o.night;
  const L = type === 'pickup' ? 5.3 : type === 'suv' ? 4.8 : 4.6, Wd = type === 'sedan' ? 1.8 : 1.95, bh = type === 'sedan' ? 0.62 : 0.75, by = 0.42;
  const paint = new THREE.MeshStandardMaterial({ color: col, roughness: 0.32, metalness: 0.15, envMapIntensity: 1.2 });
  box(g, L, bh, Wd, paint, 0, by + bh / 2, 0, { r: 0.16 });
  const gl = new THREE.MeshStandardMaterial({ color: '#2a3446', roughness: 0.1, metalness: 0.5, envMapIntensity: 1.6 });
  if (type === 'pickup') { box(g, 2.0, 0.85, Wd - 0.1, paint, 0.9, by + bh + 0.38, 0, { r: 0.14 }); box(g, 1.7, 0.6, Wd - 0.06, gl, 0.92, by + bh + 0.45, 0, { r: 0.1 }); box(g, 2.4, 0.4, Wd - 0.1, mat('#2b2b30'), -1.3, by + bh + 0.05, 0, { r: 0.05 }); }
  else { const cl = type === 'suv' ? 3.0 : 2.5, cx = type === 'suv' ? -0.25 : -0.15, ch = type === 'suv' ? 0.82 : 0.66;
    box(g, cl, ch, Wd - 0.12, paint, cx, by + bh + ch / 2 - 0.04, 0, { r: 0.2 }); box(g, cl - 0.25, ch - 0.18, Wd - 0.08, gl, cx, by + bh + ch / 2 - 0.02, 0, { r: 0.12 });
    box(g, 0.08, ch - 0.15, Wd - 0.06, paint, cx + 0.25, by + bh + ch / 2 - 0.02, 0, { r: 0.02 }); } // B pillar
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const w = cyl(g, 0.36, 0.36, 0.26, '#1c1c20', sx * L * 0.32, 0.36, sz * (Wd / 2 - 0.08), { rx: Math.PI / 2, seg: 24 }); cyl(g, 0.19, 0.19, 0.27, '#8d929a', sx * L * 0.32, 0.36, sz * (Wd / 2 - 0.08), { rx: Math.PI / 2, seg: 16 }); box(g, 0.95, 0.2, 0.1, paint, sx * L * 0.32, 0.72, sz * (Wd / 2 + 0.01), { r: 0.06 }); }
  for (const sz of [-1, 1]) { box(g, 0.08, 0.16, 0.36, night ? glow('#fff4d8', 2.5) : mat('#f4f2ea', { rough: 0.2 }), L / 2, by + bh * 0.62, sz * 0.6, { r: 0.03 }); box(g, 0.08, 0.16, 0.32, night ? glow('#ff3a2a', 1.6) : mat('#b3261e', { rough: 0.3 }), -L / 2, by + bh * 0.66, sz * 0.62, { r: 0.03 }); box(g, 0.25, 0.12, 0.1, paint, 0.75, by + bh + 0.12, sz * (Wd / 2 + 0.05), { r: 0.03 }); }
  for (const sx of [-1, 1]) { box(g, 0.14, 0.2, Wd + 0.02, '#2d2d33', sx * L / 2, by + 0.12, 0, { r: 0.06 }); box(g, 0.03, 0.15, 0.34, mat('#f6f4ee'), sx * (L / 2 + 0.06), by + 0.28, 0, { r: 0 }); }
  box(g, 0.05, 0.22, Wd * 0.55, '#202024', L / 2 + 0.01, by + bh * 0.4, 0, { r: 0.02 }); // grille
  for (const sz of [-1, 1]) box(g, L * 0.5, 0.03, 0.02, new THREE.Color(col).multiplyScalar(0.7).getStyle(), -0.1, by + bh * 0.7, sz * (Wd / 2 + 0.003), { r: 0 }); // door seam line
  return g;
}

export function mailbox(parent, x, z, o = {}) { const g = put(parent, G(), x, 0, z, o.ry ?? 0); box(g, 0.1, 1.05, 0.1, '#5a3f2a', 0, 0.52, 0); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.5, 20, 1, false, 0, Math.PI), mat(o.color ?? '#1f3f6f', { rough: 0.35 })); b.rotation.z = Math.PI / 2; b.rotation.y = Math.PI / 2; b.position.set(0, 1.12, 0); b.castShadow = true; g.add(b); box(g, 0.3, 0.16, 0.5, o.color ?? '#1f3f6f', 0, 1.06, 0, { r: 0.01 }); box(g, 0.02, 0.18, 0.06, '#d63a2a', 0.17, 1.2, -0.12, { r: 0 }); return g; }
export function hydrant(parent, x, z) { const g = put(parent, G(), x, 0, z), c = mat('#d33a2c', { rough: 0.4 }); cyl(g, 0.16, 0.19, 0.6, c, 0, 0.3, 0); cyl(g, 0.21, 0.21, 0.07, c, 0, 0.62, 0); sphere(g, 0.15, c, 0, 0.68, 0, { sy: 0.8 }); cyl(g, 0.05, 0.05, 0.08, c, 0, 0.8, 0); for (const a of [0, Math.PI / 2, Math.PI]) cyl(g, 0.06, 0.06, 0.12, c, Math.cos(a) * 0.19, 0.46, Math.sin(a) * 0.19, { rz: Math.PI / 2, ry: a }); cyl(g, 0.24, 0.24, 0.06, '#b9b3a8', 0, 0.03, 0); return g; }
/** cobra-head street light; lights up at night. arm points toward -z (over the road behind the stage) unless armDir */
export function streetLight(parent, x, z, o = {}, K) { const g = put(parent, G(), x, 0, z), pm = mat('#6d727a', { rough: 0.45 }), ad = o.armDir ?? -1;
  cyl(g, 0.07, 0.11, 7.5, pm, 0, 3.75, 0, { seg: 12 }); cyl(g, 0.18, 0.2, 0.4, pm, 0, 0.2, 0);
  const arm = cyl(g, 0.045, 0.045, 1.9, pm, 0, 7.4, ad * 0.9, { rx: Math.PI / 2 - 0.12 * ad, seg: 8 });
  box(g, 0.36, 0.16, 0.7, pm, 0, 7.5, ad * 1.95, { r: 0.07 }); box(g, 0.28, 0.04, 0.55, K?.night ? glow('#ffd79a', 3) : mat('#e8e4d6', { rough: 0.2 }), 0, 7.41, ad * 1.95, { r: 0.01 });
  if (K) K.lamp(g, 0, 7.2, ad * 1.95, '#ffcf8a', 120, 26, { spot: true, angle: 1.0, shadow: true }); return g; }
export function stopSign(parent, x, z, o = {}) { const g = put(parent, G(), x, 0, z, o.ry ?? 0); cyl(g, 0.035, 0.035, 2.6, '#9aa0a8', 0, 1.3, 0, { seg: 8 });
  const tx = T.art(256, 256, (c, W, H) => { c.fillStyle = '#c8202a'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; c.lineTo(W / 2 + Math.cos(a) * W * 0.48, H / 2 + Math.sin(a) * H * 0.48); } c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 10; c.stroke(); c.fillStyle = '#fff'; c.font = 'bold 74px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('STOP', W / 2, H / 2 + 4); }, 'stop');
  const m = new THREE.Mesh(new THREE.CircleGeometry(0.38, 8, Math.PI / 8), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.5, transparent: true, alphaTest: 0.5 })); m.position.set(0, 2.35, 0.04); m.castShadow = true; g.add(m);
  const back = new THREE.Mesh(new THREE.CircleGeometry(0.38, 8, Math.PI / 8), mat('#a0a4aa')); back.rotation.y = Math.PI; back.position.set(0, 2.35, 0.035); back.castShadow = true; g.add(back); return g; }
export function streetSign(parent, x, z, a = 'MAPLE ST', b = 'OAK AVE') { const g = put(parent, G(), x, 0, z); cyl(g, 0.035, 0.035, 3.1, '#9aa0a8', 0, 1.55, 0, { seg: 8 });
  const blade = (txt, y, ry) => { const tx = T.art(512, 96, (c, W, H) => { c.fillStyle = '#1f6b3a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#fff'; c.lineWidth = 5; c.strokeRect(6, 6, W - 12, H - 12); c.fillStyle = '#fff'; c.font = 'bold 60px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, W / 2, H / 2 + 3); }, 'sign' + txt); box(g, 1.05, 0.2, 0.03, new THREE.MeshStandardMaterial({ map: tx, roughness: 0.5 }), 0, y, 0, { ry, r: 0.005 }); };
  blade(a, 3.0, 0); blade(b, 2.76, Math.PI / 2); return g; }
export function powerPole(parent, x, z, h = 9.5) { const g = put(parent, G(), x, 0, z), w = mat('#6a4e38', { rough: 0.9 }); cyl(g, 0.13, 0.17, h, w, 0, h / 2, 0, { seg: 10 }); box(g, 2.2, 0.14, 0.14, w, 0, h - 0.6, 0); for (const sx of [-0.9, 0, 0.9]) cyl(g, 0.05, 0.05, 0.16, '#d8dce0', sx, h - 0.45, 0, { seg: 8 }); cyl(g, 0.3, 0.3, 0.9, '#8a8f96', 0.25, h - 1.8, 0.2, { seg: 14 }); return g; }
/** sagging wires between poles (catenary) */
export function wires(parent, xs, z, y) { const m = new THREE.LineBasicMaterial({ color: '#202024' }); for (const dx of [-0.9, 0, 0.9]) for (let i = 0; i < xs.length - 1; i++) { const pts = []; for (let k = 0; k <= 20; k++) { const t = k / 20; pts.push(new THREE.Vector3(xs[i] + (xs[i + 1] - xs[i]) * t + dx, y - Math.sin(Math.PI * t) * 0.6, z)); } const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.012, 4); const mm = new THREE.Mesh(geo, mat('#202024')); parent.add(mm); } }
export function trashBin(parent, x, z, col = '#2f5f3a', ry = 0) { const g = put(parent, G(), x, 0, z, ry); box(g, 0.62, 1.0, 0.7, mat(col, { rough: 0.5 }), 0, 0.5, 0, { r: 0.05 }); box(g, 0.68, 0.07, 0.78, mat(col, { rough: 0.5 }), 0, 1.03, 0.02, { r: 0.03 }); for (const sx of [-1, 1]) cyl(g, 0.1, 0.1, 0.06, '#1b1b1f', sx * 0.25, 0.1, -0.36, { rz: Math.PI / 2 }); box(g, 0.4, 0.06, 0.06, mat(col), 0, 0.98, -0.38, { r: 0.02 }); return g; }
export function hoop(parent, x, z, ry = 0) { const g = put(parent, G(), x, 0, z, ry); cyl(g, 0.06, 0.06, 3.0, '#3a3d44', 0, 1.5, 0, { seg: 8 }); box(g, 1.2, 0.8, 0.05, mat('#f6f6f2', { rough: 0.3 }), 0, 3.2, 0.25, { r: 0.01 }); box(g, 0.45, 0.32, 0.03, mat('#d33a2c'), 0, 3.05, 0.28, { r: 0 }); box(g, 0.39, 0.26, 0.04, '#f6f6f2', 0, 3.05, 0.285, { r: 0 }); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.015, 6, 24), mat('#e2572a')); ring.rotation.x = Math.PI / 2; ring.position.set(0, 2.9, 0.52); g.add(ring); return g; }
export function bikeRack(parent, x, z, n = 5) { const g = put(parent, G(), x, 0, z), m = mat('#9aa0a8', { rough: 0.35 }); for (let i = 0; i < n; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.025, 6, 16, Math.PI), m); t.position.set(i * 0.55 - (n - 1) * 0.275, 0.05, 0); t.castShadow = true; g.add(t); } return g; }
/** road strip along x: asphalt, centre double yellow, edge lines, curb + gutter */
export function road(parent, x0, x1, zNear, zFar, o = {}) {
  const w = x1 - x0, d = zNear - zFar, cz = (zNear + zFar) / 2;
  ground(parent, w, d, () => T.asphalt(o.seed ?? 4), 5, (x0 + x1) / 2, cz, 0.0);
  if (o.center !== false) for (const dz of [-0.09, 0.09]) box(parent, w, 0.006, 0.1, mat('#f0c23a', { rough: 0.6 }), (x0 + x1) / 2, 0.004, cz + dz, { r: 0, cast: false });
  for (const zz of [zNear - 0.45, zFar + 0.45]) box(parent, w, 0.006, 0.11, mat('#eeeeea', { rough: 0.6 }), (x0 + x1) / 2, 0.004, zz, { r: 0, cast: false });
  for (const [zz, s] of [[zNear, 1], [zFar, -1]]) box(parent, w, 0.15, 0.25, texMat(T.concrete(22, '#c2bdb4'), w / 1.5, 1), (x0 + x1) / 2, 0.075, zz + s * 0.125, { r: 0.02 });
  for (let x = x0 + 3; x < x1; x += 11) box(parent, 0.6, 0.02, 0.5, '#2a2a2e', x, 0.005, zNear - 0.3, { r: 0, cast: false }); // storm drain
}
export function crosswalk(parent, x, zNear, zFar) { for (let k = 0; k < 6; k++) box(parent, 0.45, 0.006, zNear - zFar - 1.0, mat('#f2f2ee', { rough: 0.7 }), x - 1.6 + k * 0.65, 0.005, (zNear + zFar) / 2, { r: 0, cast: false }); }
/** sidewalk along x with raised slab (top 0.15) */
export function sidewalk(parent, x0, x1, zNear, zFar, y = 0.15) { box(parent, x1 - x0, y, zNear - zFar, texMat(T.concrete(5), (x1 - x0) / 1.5, (zNear - zFar) / 1.5), (x0 + x1) / 2, y / 2, (zNear + zFar) / 2, { r: 0, cast: false }); }
export function lawn(parent, x0, x1, zNear, zFar, y = 0.12, o = {}) { box(parent, x1 - x0, y, zNear - zFar, texMat(T.grass(o.seed ?? 6, o.color ?? '#5f9a3c'), (x1 - x0) / 2, (zNear - zFar) / 2, { rough: 0.95 }), (x0 + x1) / 2, y / 2, (zNear + zFar) / 2, { r: 0, cast: false }); }
export { picketFence };
