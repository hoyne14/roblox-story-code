// US elementary classroom. Back wall: whiteboard, alphabet strip, flag, clock, windows with blinds, bookshelves,
// bulletin board, cubbies. Student desks in rows behind the stage, teacher desk at the side.
import * as T from '../tex.js';
import { box, cyl, mat } from '../util.js';
import { texMat, put, G } from '../props/common.js';
import { studentDesk, teacherDesk, board, wallClock, alphabet, bookshelf, bulletin, poster, fluorescent, sign } from '../props/school.js';
import { plant } from '../props/home.js';
import { room, backyard } from './shell.js';
import * as THREE from 'three';

export default {
  title: 'Elementary classroom: whiteboard, desks in rows, US flag, clock, bookshelves, bulletin board',
  interior: true, lights: ['day', 'night'], plate: { w: 3240, cx: 0 }, center: 0, shadowBox: 16,
  build(K) {
    const m = K.mid, back = 5.2, h = 3.0;
    room(K, { half: 6.6, back, h, wall: (w, hh) => texMat(T.block('#efe6d2', 91), w / 1.2, hh / 1.0, { rough: 0.85 }), floor: texMat(T.tiles('#e8e2d4', '#cfc8b8', 8, 92, true), 13.2 / 2.4, 10 / 2.4, { rough: 0.35 }), holes: [{ x0: 3.2, x1: 6.2, y0: 1.0, y1: 2.5 }], ceiling: '#f4f2ec' });
    board(m, -1.0, 1.65, -back, 4.6, 1.35, { line1: 'Today: Fractions', line2: '1/2 + 1/4 = 3/4', line3: 'Homework: page 42' });
    alphabet(m, -1.0, 2.62, -back + 0.02, 6.2);
    wallClock(m, 1.9, 2.55, -back + 0.02);
    // US flag on a short pole, angled
    const fp = put(m, G(), -4.3, 2.3, -back + 0.1); const pole = cyl(fp, 0.015, 0.015, 1.2, '#d8b35a', 0.3, -0.1, 0.2, { seg: 6 }); pole.rotation.z = -0.6;
    poster(fp, 0.55, 0.15, 0.25, 0.7, 0.4, (c, W, H) => { for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#fff' : '#b22234'; c.fillRect(0, i * H / 13, W, H / 13 + 1); } c.fillStyle = '#3c3b6e'; c.fillRect(0, 0, W * 0.4, H * 7 / 13); c.fillStyle = '#fff'; for (let r = 0; r < 5; r++) for (let k = 0; k < 6; k++) c.fillRect(6 + k * 9, 6 + r * 9, 3, 3); }, 'smallflag');
    // windows with blinds
    for (const x of [3.95, 5.45]) { box(m, 1.4, 1.5, 0.03, new THREE.MeshStandardMaterial({ color: '#b8d8f0', roughness: 0.1, transparent: true, opacity: 0.25 }), x, 1.75, -back - 0.1, { r: 0, cast: false }); for (let i = 0; i < 9; i++) box(m, 1.36, 0.035, 0.03, '#f2efe6', x, 2.45 - i * 0.07, -back + 0.03, { r: 0 }); }
    for (const [w, hh, x, y] of [[3.1, 0.1, 4.7, 2.52], [3.1, 0.12, 4.7, 0.98], [0.1, 1.5, 3.2, 1.75], [0.1, 1.5, 4.7, 1.75], [0.1, 1.5, 6.2, 1.75]]) box(m, w, hh, 0.12, '#e8e2d4', x, y, -back + 0.04, { r: 0.01 });
    box(m, 3.1, 0.75, 0.45, mat('#e8e2d4'), 4.7, 0.48, -back + 0.25, { r: 0.01 }); // heater/counter under windows
    for (let i = 0; i < 4; i++) plant(m, 3.6 + i * 0.75, -back + 0.25, 0.5).position.y = 0.86;
    bulletin(m, -5.0, 1.55, -back + 0.02, 1.9, 1.15);
    bookshelf(m, -5.4, -back + 0.25, { w: 1.8, h: 1.0, shelves: 2, seed: 9 }).position.x = -4.9;
    bookshelf(m, 1.9, -back + 0.25, { w: 1.4, h: 1.1, shelves: 2, seed: 10, globe: true });
    // cubbies on the left side wall
    sign(m, 'CLASS 3B', 1.0, 0.28, -5.0, 2.35, -back + 0.03, { bg: '#2f6fb0', fg: '#fff' }); //, 1.2, 0.3, -1.0, 2.42 + 0.48, -back + 0.03, { bg: '#2f6fb0', fg: '#fff' });
    // desks in three rows (students face the board: -z), behind the stage
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) studentDesk(m, -4.6 + c * 1.55, -4.1 + r * 1.15, { ry: Math.PI });
    teacherDesk(m, 3.0, -2.2, { ry: 0 });
    for (const x of [-3.5, 0, 3.5]) for (const z of [-3.8, -1.2]) fluorescent(m, x, h - 0.04, z, K, 1.4);
    backyard(K, -9);
    if (K.night) K.fill(0, 1.7, 1.0, 4, '#f4f6ff', 14); else { K.fill(-2, 1.7, 2.0, 10, '#fbfaf2', 14); K.fill(3, 1.7, 0.0, 7, '#fbfaf2', 10); }
  },
};
