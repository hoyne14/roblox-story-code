// Shared building blocks: textured materials, windows, doors, roofs, fences, trees, bushes.
import * as THREE from 'three';
import { box, cyl, sphere, mat, glow, rng } from '../util.js';
import * as T from '../tex.js';

export const G = () => new THREE.Group();
export function put(parent, g, x = 0, y = 0, z = 0, ry = 0, s = 1) { g.position.set(x, y, z); g.rotation.y = ry; if (s !== 1) g.scale.setScalar(s); parent.add(g); return g; }
/** textured material, texture repeated rx * ry times on each face */
export function texMat(t, rx = 1, ry = 1, o = {}) { T.rep(t, rx, ry); return new THREE.MeshStandardMaterial({ map: t, roughness: o.rough ?? 0.7, metalness: 0, color: o.color ?? '#ffffff' }); }
/** textured box with UV repeat matched to its size (per metre / unit) */
export function tbox(parent, w, h, d, texFn, unit = 1, x = 0, y = 0, z = 0, o = {}) {
  const m = texMat(texFn(), Math.max(w, d) / unit, h / unit, o);
  return box(parent, w, h, d, m, x, y, z, { r: o.r ?? 0.01, ...o });
}
/** flat ground patch (top face at y) */
export function ground(parent, w, d, texFn, unit, x, z, y = 0, o = {}) {
  const m = texMat(texFn(), w / unit, d / unit, o);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); p.rotation.x = -Math.PI / 2; p.position.set(x, y, z); p.receiveShadow = true; parent.add(p); return p;
}
export const glass = (night, lit, R) => night
  ? (lit ? glow(['#ffcf7a', '#ffd99a', '#ffb862'][Math.floor(R() * 3)], 1.25) : mat('#1d2240', { rough: 0.2 }))
  : new THREE.MeshStandardMaterial({ color: '#8fb4d8', roughness: 0.12, metalness: 0.3, envMapIntensity: 1.4 });

/** window with frame, sill, cross muntins, optional shutters and curtains. Faces +z. */
export function windowUnit(parent, w, h, x, y, z, o = {}) {
  const g = put(parent, G(), x, y, z, o.ry ?? 0), R = o.R || Math.random, trim = o.trim ?? '#f4f1ea', fd = 0.08;
  const lit = o.lit ?? (R() < 0.6);
  box(g, w - 0.04, h - 0.04, 0.04, glass(o.night, lit, R), 0, 0, -0.03, { r: 0, cast: false });
  if (o.curtains && !(o.night && lit)) { box(g, w * 0.22, h * 0.9, 0.03, o.curtains, -w * 0.36, 0, -0.06, { r: 0.01 }); box(g, w * 0.22, h * 0.9, 0.03, o.curtains, w * 0.36, 0, -0.06, { r: 0.01 }); }
  if (o.blinds) for (let i = 0; i < 8; i++) box(g, w - 0.08, 0.03, 0.02, '#f2efe6', 0, h / 2 - 0.1 - i * h * 0.06, -0.05, { r: 0 });
  box(g, w + 0.12, 0.1, fd, trim, 0, h / 2 + 0.03, 0); box(g, w + 0.12, 0.08, fd, trim, 0, -h / 2 - 0.02, 0);
  box(g, 0.09, h, fd, trim, -w / 2 - 0.01, 0, 0); box(g, 0.09, h, fd, trim, w / 2 + 0.01, 0, 0);
  if (o.muntins !== false) { box(g, 0.04, h, 0.03, trim, 0, 0, 0); box(g, w, 0.04, 0.03, trim, 0, o.split ?? 0, 0); }
  box(g, w + 0.24, 0.06, 0.16, trim, 0, -h / 2 - 0.08, 0.05);
  if (o.shutters) { for (const s of [-1, 1]) { const sg = box(g, w * 0.42, h + 0.06, 0.05, o.shutters, s * (w / 2 + w * 0.24), 0, 0.02, { r: 0.015 }); for (let i = 0; i < 6; i++) box(g, w * 0.36, 0.02, 0.02, o.shutters, s * (w / 2 + w * 0.24), -h / 2 + 0.15 + i * (h - 0.25) / 5, 0.05, { r: 0 }); } }
  if (o.box) { box(g, w + 0.1, 0.22, 0.24, o.box, 0, -h / 2 - 0.25, 0.14); for (let i = 0; i < 5; i++) sphere(g, 0.09, ['#d9534f', '#f0c040', '#e88fb0', '#7fbf5f'][i % 4], -w / 2 + 0.1 + i * w / 4.4, -h / 2 - 0.1, 0.18, { sx: 1, sy: 0.8 }); }
  return g;
}
/** panelled door with frame, knob, optional glass top, optional window light. Faces +z. bottom at y. */
export function door(parent, x, y, z, o = {}) {
  const w = o.w ?? 0.95, h = o.h ?? 2.1, col = o.color ?? '#7a2e2a', trim = o.trim ?? '#f4f1ea', g = put(parent, G(), x, y, z, o.ry ?? 0);
  box(g, w, h, 0.06, col, 0, h / 2, 0, { r: 0.01 });
  const pn = o.glassTop ? [[0, 0.55, 0.3]] : [[-0.2, 0.55, 0.22], [0.2, 0.55, 0.22]];
  for (const [px, py, ph] of [[-0.2, 0.25, 0.3], [0.2, 0.25, 0.3], ...pn]) box(g, w * 0.34, h * ph, 0.02, new THREE.Color(col).multiplyScalar(0.9).getStyle(), px * w / 0.95 * (o.glassTop && py > 0.5 ? 0 : 1), h * py + (py > 0.5 ? 0.1 : 0), 0.035, { r: 0.008 });
  if (o.glassTop) box(g, w * 0.6, h * 0.28, 0.02, glass(o.night, true, () => 0.1), 0, h * 0.75, 0.035, { r: 0 });
  sphere(g, 0.035, '#d8b35a', w * 0.38, h * 0.47, 0.06);
  box(g, w + 0.18, 0.12, 0.1, trim, 0, h + 0.06, 0.01); box(g, 0.09, h, 0.1, trim, -w / 2 - 0.045, h / 2, 0.01); box(g, 0.09, h, 0.1, trim, w / 2 + 0.045, h / 2, 0.01);
  return g;
}
/** gable roof along x (ridge parallel to x), centred at x,y(eaves),z. w along x, d along z, rise h. */
export function gableRoof(parent, w, d, h, x, y, z, o = {}) {
  const g = put(parent, G(), x, y, z, o.ry ?? 0), ov = o.over ?? 0.35, ang = Math.atan2(h, d / 2), hd = d / 2 + ov, len = hd / Math.cos(ang);
  const m = texMat(T.shingles(o.color ?? '#55505c', o.seed ?? 2), (w + 2 * ov) / 1, len / 1);
  for (const s of [-1, 1]) { const b = box(g, w + 2 * ov, 0.12, len, m, 0, h - hd / 2 * Math.tan(ang) + 0.07, s * hd / 2, { r: 0.01 }); b.rotation.x = s * ang; }
  // gable ends (triangles) in siding
  const sh = new THREE.Shape(); sh.moveTo(-d / 2, 0); sh.lineTo(d / 2, 0); sh.lineTo(0, h); sh.lineTo(-d / 2, 0);
  const gm = o.gableMat ?? texMat(T.siding(o.siding ?? '#e9e2d0'), d, h);
  for (const s of [-1, 1]) { const tri = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: false }), gm); tri.rotation.y = Math.PI / 2; tri.position.set(s * w / 2 - (s > 0 ? 0.12 : 0), 0, 0); tri.castShadow = tri.receiveShadow = true; g.add(tri); }
  box(g, w + 2 * ov, 0.12, 0.14, o.trim ?? '#f4f1ea', 0, -0.02, d / 2 + ov - 0.06); box(g, w + 2 * ov, 0.12, 0.14, o.trim ?? '#f4f1ea', 0, -0.02, -d / 2 - ov + 0.06);
  box(g, w + 2 * ov, 0.1, 0.1, '#e8e6e0', 0, -0.1, d / 2 + ov); // gutter
  box(g, w + 2 * ov + 0.04, 0.08, 0.16, '#3d3a42', 0, h + 0.02, 0, { r: 0.02 }); // ridge cap
  return g;
}
/** picket fence along x from x0 to x1 at z */
export function picketFence(parent, x0, x1, z, o = {}) {
  const col = o.color ?? '#f6f3ea', h = o.h ?? 0.95;
  for (let x = x0; x <= x1 + 1e-6; x += 0.16) box(parent, 0.09, h, 0.025, col, x, h / 2, z, { r: 0.008 });
  for (const y of [0.25, h - 0.2]) box(parent, x1 - x0 + 0.1, 0.07, 0.04, col, (x0 + x1) / 2, y, z - 0.03, { r: 0.01 });
  for (let x = x0; x <= x1 + 1e-6; x += 2.4) box(parent, 0.11, h + 0.12, 0.11, col, x, (h + 0.12) / 2, z - 0.02, { r: 0.015 });
}

// ---------- nature ----------
const LEAF = ['#4f8a3a', '#5b9a40', '#467f35', '#6aa84a', '#3f7a33'];
const leafGeo = new THREE.IcosahedronGeometry(1, 2);
function leafMat(c) { return new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, flatShading: false }); }
/** deciduous tree: tapered trunk, 3-4 branches, clustered crowns. h = total height */
export function tree(parent, x, z, o = {}) {
  const R = rng(o.seed ?? Math.floor(x * 97 + z * 13 + 5)), h = o.h ?? 6 + R() * 2.5, g = put(parent, G(), x, 0, z), bark = o.bark ?? '#6b4a32';
  const th = h * 0.45; cyl(g, 0.12 * h / 7, 0.22 * h / 7, th, bark, 0, th / 2, 0, { seg: 10 });
  cyl(g, 0.3 * h / 7, 0.05, 0.25, bark, 0, 0.1, 0, { seg: 10 });
  const pal = o.leaves ?? LEAF, fall = o.fall;
  for (let i = 0; i < 3; i++) { const a = i * 2.1 + R(), br = cyl(g, 0.03, 0.07, h * 0.2, bark, Math.cos(a) * 0.22, th + h * 0.12, Math.sin(a) * 0.22, { seg: 6 }); br.rotation.z = Math.cos(a) * 0.45; br.rotation.x = -Math.sin(a) * 0.45; }
  const n = o.n ?? 11, cr = h * 0.33;
  for (let i = 0; i < n; i++) { const a = R() * Math.PI * 2, rr = R() * cr * 0.75, yy = th + cr * 0.45 + (R() - 0.35) * cr * 0.9, s = cr * (0.38 + R() * 0.32);
    const c = new THREE.Color(pal[Math.floor(R() * pal.length)]).offsetHSL((R() - 0.5) * 0.02, 0, (R() - 0.5) * 0.06);
    const m = new THREE.Mesh(leafGeo, leafMat(c)); m.position.set(Math.cos(a) * rr, yy, Math.sin(a) * rr * 0.8); m.scale.set(s, s * (0.8 + R() * 0.2), s); m.rotation.set(R(), R(), R()); m.castShadow = m.receiveShadow = true; g.add(m); }
  return g;
}
/** conifer: stacked cones */
export function pine(parent, x, z, o = {}) {
  const R = rng(o.seed ?? Math.floor(x * 31 + z * 7)), h = o.h ?? 7 + R() * 3, g = put(parent, G(), x, 0, z);
  cyl(g, 0.12, 0.2, h * 0.3, '#5e3f2a', 0, h * 0.15, 0, { seg: 8 });
  for (let i = 0; i < 5; i++) { const t = i / 5, r = (1 - t) * h * 0.26 + 0.25, m = new THREE.Mesh(new THREE.ConeGeometry(r, h * 0.32, 14), leafMat(new THREE.Color('#2f6a3a').offsetHSL(0, 0, (R() - 0.5) * 0.06))); m.position.y = h * 0.25 + t * h * 0.62; m.castShadow = m.receiveShadow = true; g.add(m); }
  return g;
}
/** rounded shrub; flowers optional */
export function bush(parent, x, z, o = {}) {
  const R = rng(o.seed ?? Math.floor(x * 53 + z * 11 + 3)), s = o.s ?? 0.7, g = put(parent, G(), x, 0, z), pal = o.leaves ?? LEAF;
  for (let i = 0; i < (o.n ?? 5); i++) { const m = new THREE.Mesh(leafGeo, leafMat(new THREE.Color(pal[Math.floor(R() * pal.length)]).offsetHSL(0, 0, (R() - 0.5) * 0.08))); const k = s * (0.5 + R() * 0.4); m.position.set((R() - 0.5) * s * 1.4, k * 0.7, (R() - 0.5) * s * 0.8); m.scale.set(k, k * 0.85, k); m.castShadow = m.receiveShadow = true; g.add(m); }
  if (o.flowers) for (let i = 0; i < 14; i++) sphere(g, 0.045, o.flowers[i % o.flowers.length], (R() - 0.5) * s * 1.6, s * (0.5 + R() * 0.6), (R() - 0.2) * s * 0.9, { cast: false });
  return g;
}
export function hedge(parent, x0, x1, z, o = {}) { const h = o.h ?? 0.9, w = o.d ?? 0.8; const m = new THREE.MeshStandardMaterial({ map: T.rep(T.grass(31, '#3f7a33'), (x1 - x0) / 1.2, 1), roughness: 0.9 }); box(parent, x1 - x0, h, w, m, (x0 + x1) / 2, h / 2, z, { r: 0.18 }); }
export function rock(parent, x, z, s = 0.5, col = '#8d8a86') { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), mat(col, { rough: 0.9 })); m.position.set(x, s * 0.4, z); m.scale.set(1.2, 0.7, 1); m.rotation.y = x; m.castShadow = m.receiveShadow = true; parent.add(m); return m; }
/** row of far trees/bushes as a soft tree line */
export function treeLine(parent, x0, x1, z, o = {}) { const R = rng(o.seed ?? 77); for (let x = x0; x < x1; x += 2.2 + R() * 2) (R() < (o.pines ?? 0.3) ? pine : tree)(parent, x, z + (R() - 0.5) * 3, { h: (o.h ?? 8) * (0.8 + R() * 0.5), seed: Math.floor(R() * 1e6), n: 9 }); }
