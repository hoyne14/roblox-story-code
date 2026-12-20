// Interior shell: floor, back wall with window/door holes, side walls, ceiling, baseboards, crown moulding,
// plus a daylight backyard seen through the windows (far layer).
import * as THREE from 'three';
import { box, mat } from '../util.js';
import * as T from '../tex.js';
import { G, put, texMat, tree, bush, picketFence, ground, treeLine } from '../props/common.js';
import { house } from '../props/urban.js';

/** wall in the x-y plane at z (faces +z), from x0 to x1, height h, rectangular holes [{x0,x1,y0,y1}] */
export function holeyWall(parent, x0, x1, h, z, holes, matFn, o = {}) {
  const t = o.t ?? 0.2, seg = (a, b, c, d) => { if (b - a > 0.01 && d - c > 0.01) box(parent, b - a, d - c, t, matFn(b - a, d - c), (a + b) / 2, (c + d) / 2, z - t / 2, { r: 0, cast: o.cast ?? true }); };
  let x = x0; const hs = [...holes].sort((a, b) => a.x0 - b.x0);
  for (const hl of hs) { seg(x, hl.x0, 0, h); seg(hl.x0, hl.x1, 0, hl.y0); seg(hl.x0, hl.x1, hl.y1, h); x = hl.x1; }
  seg(x, x1, 0, h);
}
/** a room box: back wall at z = -back, side walls at x = ±half, floor, ceiling. wallTex(w,h) -> material. */
export function room(K, o) {
  const { mid } = K, half = o.half ?? 9.5, back = o.back ?? 3.6, h = o.h ?? 2.75, front = o.front ?? 5;
  const wm = o.wall ?? ((w, hh) => texMat(T.paint(o.wallColor ?? '#e8dcc6', 81), w / 2, hh / 2, { rough: 0.85 }));
  holeyWall(mid, -half, half, h, -back, o.holes ?? [], wm);
  for (const s of [-1, 1]) { const w = box(mid, 0.2, h, back + front, wm(back + front, h), s * (half + 0.1), h / 2, (front - back) / 2, { r: 0 }); }
  const fl = box(mid, 2 * half + 0.4, 0.1, back + front, o.floor ?? texMat(T.wood('#b5793f', 82, 8), (2 * half) / 3, (back + front) / 3, { rough: 0.55 }), 0, -0.05, (front - back) / 2, { r: 0, cast: false });
  box(mid, 2 * half + 0.4, 0.1, back + front, mat(o.ceiling ?? '#f6f1e6', { rough: 0.95 }), 0, h + 0.05, (front - back) / 2, { r: 0, cast: false });
  const trim = o.trim ?? '#f8f5ee'; box(mid, 2 * half, 0.14, 0.04, trim, 0, 0.07, -back + 0.02, { r: 0.01, cast: false }); box(mid, 2 * half, 0.1, 0.08, trim, 0, h - 0.05, -back + 0.04, { r: 0.01, cast: false });
  if (o.chair_rail) box(mid, 2 * half, 0.06, 0.04, trim, 0, 0.9, -back + 0.02, { r: 0.01, cast: false });
  return { half, back, h };
}
/** what you see through interior windows: a back yard with fence, trees and a neighbour's house (far layer) */
export function backyard(K, z0 = -8) {
  const f = K.far; ground(f, 80, 60, () => T.grass(83), 2, 0, z0 - 25, -0.02);
  picketFence(f, -20, 20, z0 - 4); tree(f, -6, z0 - 7, { h: 8, seed: 3 }); tree(f, 7, z0 - 9, { h: 9, seed: 4 }); tree(f, 1, z0 - 16, { h: 10, seed: 5 });
  bush(f, -2, z0 - 2.5, { s: 0.9 }); bush(f, 3, z0 - 2.8, { s: 0.8, flowers: ['#e05a6a', '#f2c84b'] });
  house(f, -12, z0 - 14, { night: K.night, K, siding: '#d8e3ea', stories: 2, seed: 81, lawnStuff: false }); house(f, 13, z0 - 15, { night: K.night, K, siding: '#f2e3c6', stories: 2, seed: 82, roof: '#6a4a3a', lawnStuff: false });
  treeLine(f, -40, 40, z0 - 26, { h: 10 });
}
