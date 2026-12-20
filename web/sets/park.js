// City park (US): paved path (stage), lawn, big trees, benches, picnic table, playground (slide, swings, climber),
// pond, park lamps, park sign, flower beds, tree line.
import { G, put, tree, pine, bush, rock, treeLine, ground } from '../props/common.js';
import * as T from '../tex.js';
import { lawn } from '../props/urban.js';
import { bench, picnicTable, parkLamp, slide, swings, climber, parkBin, chainFence, pond, parkSign, path, flowerBed } from '../props/park.js';
import { box } from '../util.js';
import { texMat } from '../props/common.js';

export default {
  title: 'Park: path, benches, playground, pond, big trees, lamps',
  lights: ['day', 'golden', 'night'], plate: { w: 3840, cx: 0 }, center: 0, shadowBox: 30,
  build(K) {
    const m = K.mid, f = K.far, n = K.fg;
    lawn(m, -40, 40, 4, -45, 0.02, { seed: 65, color: '#62a040' }); path(m, -40, 40, 1.0, -1.0);
    // behind the path: benches, lamps, bin, flower bed
    bench(m, -3.2, -1.7); bench(m, 4.6, -1.7); parkBin(m, -1.6, -1.6); flowerBed(m, 1.2, -2.0, 2.6, 0.9);
    for (const x of [-8, 0.0, 8]) parkLamp(m, x === 0 ? -0.2 : x, -1.45, K);
    parkSign(m, -11.5, -1.9, 'MAPLE GROVE PARK');
    tree(m, -6.0, -3.8, { h: 8.5, seed: 21 }); tree(m, 8.5, -4.2, { h: 9, seed: 22 }); tree(m, -15, -3.5, { h: 9, seed: 23 }); tree(m, 15.5, -3.0, { h: 8, seed: 24 });
    // playground on wood chips
    box(m, 11, 0.04, 6, texMat(T.dirt(55, '#b07a4a'), 6, 3), 1.5, 0.02, -8.5, { r: 0, cast: false });
    slide(m, -1.2, -8.2); swings(m, 3.8, -9.2); climber(m, 0.8, -6.6);
    picnicTable(m, -9.5, -6.5, { ry: 0.3 }); picnicTable(m, 11.5, -7.5, { ry: -0.2 });
    chainFence(f, -4.5, 7.5, -12, 1.1);
    pond(f, -12, -16, 6, 2.6); for (let i = 0; i < 6; i++) rock(f, -18 + i * 2.3, -13.6 + (i % 2) * 0.3, 0.35);
    for (const [x, z] of [[-20, -10], [12, -15], [20, -12], [-4, -20], [6, -22]]) tree(f, x, z, { h: 9 + (Math.abs(x) % 3), seed: x * 3 + z });
    for (const [x, z] of [[-26, -14], [26, -18]]) pine(f, x, z, { h: 10 });
    treeLine(f, -50, 50, -32, { h: 12, pines: 0.35 });
    for (const x of [-10, -6.5, 12, 16]) bush(m, x, -2.4, { s: 0.6, flowers: x > 0 ? ['#e05a6a'] : null });
    // foreground occluders
    bush(n, -5.6, 1.5, { s: 0.6, n: 6 }); bush(n, 5.8, 1.55, { s: 0.55, n: 6, flowers: ['#f2c84b', '#ffffff'] });
  },
};
