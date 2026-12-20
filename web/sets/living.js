// Open-plan living room + kitchen (US). Left: sofa, coffee table, TV, floor lamp. Right: kitchen run, fridge, island, pendants. Dining between.
import * as T from '../tex.js';
import { box, mat } from '../util.js';
import { texMat } from '../props/common.js';
import { sofa, coffeeTable, tvUnit, floorLamp, kitchen, island, pendant, diningSet, frame, paintings, rug, curtainWindow, plant, ceilingFan } from '../props/home.js';
import { wallClock } from '../props/school.js';
import { room, backyard } from './shell.js';

export default {
  title: 'Open living room + kitchen: sofa, TV, dining table, kitchen with island and fridge',
  interior: true, lights: ['day', 'night'], plate: { w: 3840, cx: 0 }, center: 0, shadowBox: 18,
  build(K) {
    const m = K.mid, back = 3.6;
    room(K, { half: 9.0, back, h: 2.8, wallColor: '#f0e2c2', holes: [{ x0: -6.4, x1: -4.2, y0: 0.9, y1: 2.3 }, { x0: 3.1, x1: 4.5, y0: 1.25, y1: 2.2 }, { x0: -0.7, x1: 0.7, y0: 0, y1: 2.2 }], chair_rail: false });
    // living (left)
    curtainWindow(m, -5.3, 1.6, -back, 2.2, 1.4, K, { curtain: '#3f6f9a' });
    tvUnit(m, -7.6, -back + 0.3, K, { ry: 0 }); // TV against back-left
    sofa(m, -5.2, -1.8, { color: '#c86a4a', pillow: '#f0b52a', w: 2.4, ry: 0 });
    coffeeTable(m, -5.2, -0.6);
    floorLamp(m, -3.6, -2.6, K); plant(m, -8.4, -back + 0.5, 1.1);
    rug(m, -5.4, -1.1, 3.8, 2.6, ['#2f5a7a', '#efe2c8', '#c86a4a'], 'livrug');
    frame(m, -2.6, 1.7, -back + 0.01, 1.0, 0.7, paintings.mountains, 'lv-mnt'); frame(m, -1.6, 1.85, -back + 0.01, 0.5, 0.65, paintings.family, 'lv-fam');
    // back door (glass) in the middle
    box(m, 1.4, 2.2, 0.04, new K.THREE.MeshStandardMaterial({ color: '#b8d8f0', roughness: 0.1, transparent: true, opacity: 0.3 }), 0, 1.1, -back - 0.05, { r: 0, cast: false });
    for (const [w, h, x, y] of [[1.56, 0.1, 0, 2.25], [0.1, 2.2, -0.75, 1.1], [0.1, 2.2, 0.75, 1.1], [0.06, 2.2, 0, 1.1]]) box(m, w, h, 0.1, '#f8f5ee', x, y, -back + 0.02, { r: 0.01 });
    wallClock(m, 1.6, 2.1, -back + 0.02);
    // dining
    diningSet(m, 1.7, -2.3); pendant(m, 1.7, 2.2, -2.3, K, '#2f5a7a');
    // kitchen (right)
    kitchen(m, 2.6, 8.8, -back, K, { cab: '#f2efe6', skip: [[3.1, 4.5]] });
    curtainWindow(m, 3.8, 1.72, -back, 1.4, 0.95, K, { curtain: '#d8e8d0' });
    island(m, 5.6, -1.4, { w: 2.4, cab: '#2f5a7a' });
    for (const x of [4.9, 6.3]) pendant(m, x, 2.1, -1.4, K, '#c9ccd2');
    // floor: wood living, tiles kitchen
    box(m, 6.6, 0.012, 7.5, texMat(T.tiles('#e9e4d8', '#d8d0c0', 8, 84, true), 6.6 / 2.4, 7.5 / 2.4, { rough: 0.4 }), 5.7, 0.006, 0.15, { r: 0, cast: false });
    ceilingFan(m, -5.2, 2.8, -1.2);
    backyard(K, -7);
    if (K.night) { K.fill(-4, 1.7, 2.0, 2.5, '#ffd9a8', 10); K.fill(5, 1.7, 2.0, 2.5, '#ffe9c8', 10); } else { K.fill(-4, 1.7, 2.5, 9, '#fff4e6', 12); K.fill(5, 1.7, 2.5, 9, '#fff4e6', 12); }
  },
};
