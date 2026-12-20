// School front (US): brick elementary school with entrance canopy, flagpole, yellow bus at the curb, bike rack,
// sidewalk (stage), lawn, crosswalk, school-zone sign.
import * as THREE from 'three';
import { box, cyl, mat } from '../util.js';
import { G, put, tree, bush, hedge, treeLine, texMat } from '../props/common.js';
import * as T from '../tex.js';
import { streetLight, road, sidewalk, lawn, hydrant, trashBin, bikeRack } from '../props/urban.js';
import { schoolBuilding, flagpole, schoolBus, sign } from '../props/school.js';
import { bench } from '../props/park.js';

export default {
  title: 'School front: brick elementary school, flagpole, yellow school bus, bike rack',
  lights: ['day', 'golden', 'night'], plate: { w: 3840, cx: 0 }, center: 0, shadowBox: 30,
  build(K) {
    const { night } = K, m = put(K.mid, G(), 0, -0.15, 0), f = put(K.far, G(), 0, -0.15, 0), n = put(K.fg, G(), 0, -0.15, 0);
    // near: road in front of the stage (bottom of frame), sidewalk = stage, then the school grounds
    road(m, -40, 40, 6.0, 1.1, { center: true });
    sidewalk(m, -40, 40, 1.1, -1.2);
    // plaza + lawn up to the building
    box(m, 9, 0.15, 10.5, texMat(T.concrete(23, '#cfc9bf'), 6, 7), 0, 0.075, -6.45, { r: 0, cast: false });
    lawn(m, -40, -4.5, -1.2, -30, 0.13, { seed: 63 }); lawn(m, 4.5, 40, -1.2, -30, 0.13, { seed: 64 });
    schoolBuilding(f, 0, -12.5, { night, K, w: 34 });
    flagpole(m, -6.5, -5.5, 10); box(m, 2.6, 0.3, 2.6, '#cfc9bf', -6.5, 0.15, -5.5, { r: 0.02 });
    // bus parked along the stage-side curb? no: in the bus loop behind the stage, facing left
    schoolBus(m, 8.5, -4.2, { night, ry: Math.PI, text: 'SCHOOL BUS' });
    bikeRack(m, -2.4, -2.6, 5); for (let i = 0; i < 2; i++) { const b = put(m, G(), -3.2 + i * 1.1, 0, -2.6); bikeSimple(b, i ? '#2f6fb0' : '#d33a2c'); }
    bench(m, 3.2, -2.3, { ry: 0 }); trashBin(m, 4.5, -2.2, '#2f5a3a');
    for (const x of [-12, 12]) streetLight(m, x, -1.4, { armDir: 1 }, K);
    hedge(f, -16.5, -4.6, -11.3, { h: 1.0 }); hedge(f, 4.6, 16.5, -11.3, { h: 1.0 });
    for (const x of [-15, -9.5]) tree(m, x, -6.5, { h: 8, seed: Math.abs(x) * 3 }); tree(m, 15.5, -7, { h: 8.5, seed: 71 });
    // school sign on the lawn
    const sg = put(m, G(), -5.6, 0, -2.2); box(sg, 2.4, 0.45, 0.45, texMat(T.brick('#8f3f2c'), 2, 0.5), 0, 0.22, 0); sign(sg, 'MAPLE ELEMENTARY', 2.2, 0.55, 0, 0.78, 0, { bg: '#1f3a6a', fg: '#f6f0d8', font: 'Georgia', border: true });
    // school zone sign
    const zs = put(m, G(), 14.5, 0, 1.0); cyl(zs, 0.035, 0.035, 2.8, '#9aa0a8', 0, 1.4, 0, { seg: 8 }); sign(zs, 'SCHOOL', 0.8, 0.8, 0, 2.45, 0.04, { bg: '#d6e83a', fg: '#111', size: 34, border: true });
    treeLine(f, -45, 45, -30, { h: 11 }); for (const x of [-22, -18, 20, 24]) tree(f, x, -16, { h: 9, seed: x + 50 });
    bush(n, -5.7, 1.5, { s: 0.55 }); hydrant(n, 5.6, 1.45);
  },
};
function bikeSimple(g, col) { const m = mat(col, { rough: 0.35 }); for (const dx of [-0.5, 0.5]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.025, 6, 24), mat('#1b1b1f')); w.position.set(dx, 0.35, 0); w.rotation.y = Math.PI / 2; w.castShadow = true; g.add(w); }
  const bar = (x1, y1, x2, y2) => { const L = Math.hypot(x2 - x1, y2 - y1), c = cyl(g, 0.02, 0.02, L, m, (x1 + x2) / 2, (y1 + y2) / 2, 0, { seg: 6 }); c.rotation.z = Math.atan2(y2 - y1, x2 - x1) - Math.PI / 2; };
  g.rotation.y = Math.PI / 2; bar(-0.5, 0.35, 0, 0.35); bar(0, 0.35, 0.35, 0.8); bar(-0.5, 0.35, -0.1, 0.8); bar(-0.1, 0.8, 0.35, 0.8); bar(0.5, 0.35, 0.4, 0.85); box(g, 0.2, 0.04, 0.08, '#1b1b1f', -0.1, 0.84, 0, { r: 0.02 }); bar(0.4, 0.85, 0.4, 0.95); }
