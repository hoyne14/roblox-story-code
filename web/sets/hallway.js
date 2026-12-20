// School hallway (US): rows of lockers, classroom doors with windows, trophy case, bulletin boards, water fountain,
// exit sign, fluorescent ceiling panels, checker tile floor, school spirit banner.
import * as T from '../tex.js';
import { box, mat } from '../util.js';
import { texMat } from '../props/common.js';
import { door } from '../props/common.js';
import { lockers, trophyCase, bulletin, fountain, exitSign, fluorescent, sign, poster } from '../props/school.js';
import { room } from './shell.js';

export default {
  title: 'School hallway: lockers, classroom doors, trophy case, banner, fluorescent lights',
  interior: true, lights: ['day', 'night'], plate: { w: 3840, cx: 0 }, center: 0, shadowBox: 18,
  build(K) {
    const m = K.mid, back = 2.6, h = 3.0;
    room(K, { half: 12, back, h, wall: (w, hh) => texMat(T.block('#e8e2d0', 93), w / 1.2, hh / 1.0, { rough: 0.85 }), floor: texMat(T.tiles('#ece6d8', '#2f5a9a', 6, 94, true), 24 / 1.8, 8 / 1.8, { rough: 0.25 }) });
    box(m, 24, 0.9, 0.03, texMat(T.block('#2f5a9a', 95), 20, 1), 0, 0.45, -back + 0.015, { r: 0, cast: false }); // painted lower band
    lockers(m, -10.8, -back + 0.02, 14, { color: '#2d5fa8' }); lockers(m, -2.6, -back + 0.02, 10, { color: '#c8302a' }); lockers(m, 5.8, -back + 0.02, 12, { color: '#2d5fa8' });
    for (const x of [-4.1, 4.6]) { door(m, x, 0, -back + 0.03, { w: 0.95, h: 2.15, color: '#b5793f', trim: '#8a8f96', glassTop: true, night: false }); sign(m, x < 0 ? 'ROOM 104' : 'ROOM 106', 0.55, 0.18, x + 0.75, 1.6, -back + 0.03, { bg: '#2f3a4a', fg: '#fff' }); }
    trophyCase(m, 1.7, -back + 0.27);
    bulletin(m, -8.0, 2.45, -back + 0.03, 2.2, 0.75); bulletin(m, 8.6, 2.45, -back + 0.03, 2.4, 0.75);
    fountain(m, 10.9, -back + 0.02);
    exitSign(m, -0.8, 2.75, -back + 0.02);
    poster(m, 1.7, 2.55, -back + 0.03, 3.4, 0.5, (c, W, H) => { c.fillStyle = '#f0b52a'; c.fillRect(0, 0, W, H); c.fillStyle = '#1f3a6a'; c.font = `bold ${H * .62}px Arial Black, Arial`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('GO TIGERS!', W / 2, H / 2 + 3); c.fillStyle = '#1f3a6a'; for (let i = 0; i < 2; i++) { c.beginPath(); c.arc(i ? W - 50 : 50, H / 2, 26, 0, 7); c.fill(); } }, 'tigers');
    for (let x = -10.5; x <= 10.5; x += 3) fluorescent(m, x, h - 0.04, -0.8, K, 1.3);
    if (K.night) { K.fill(-6, 1.7, 2.0, 5, '#f4f6ff', 10); K.fill(6, 1.7, 2.0, 5, '#f4f6ff', 10); }
    else { K.fill(-6, 1.7, 2.5, 10, '#fbfaf2', 12); K.fill(6, 1.7, 2.5, 10, '#fbfaf2', 12); K.fill(0, 1.7, 2.5, 8, '#fbfaf2', 10); }
  },
};
