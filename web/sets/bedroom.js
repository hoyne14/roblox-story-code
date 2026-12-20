// Kid's bedroom / game room (US). Back wall: window with curtains, bed, nightstand, desk with PC, shelves, posters.
import * as T from '../tex.js';
import { texMat, put, G } from '../props/common.js';
import { bed, nightstand, deskPC, frame, paintings, rug, dresser, curtainWindow, ceilingFan, plant } from '../props/home.js';
import { bookshelf, poster } from '../props/school.js';
import { room, backyard } from './shell.js';

export default {
  title: "Kid's bedroom: bed, gaming desk + PC, window with curtains, shelves, posters",
  interior: true, lights: ['day', 'night'], plate: { w: 2400, cx: 0 }, center: 0, shadowBox: 14,
  build(K) {
    const m = K.mid, back = 3.2;
    room(K, { half: 3.9, back, h: 2.75, wallColor: '#a9cbe8', holes: [{ x0: -1.15, x1: 0.55, y0: 0.95, y1: 2.25 }], chair_rail: true });
    curtainWindow(m, -0.3, 1.6, -back, 1.7, 1.3, K, { curtain: '#f0b52a' });
    bed(m, -2.6, -back + 1.08, { quilt: ['#2f6fb0', '#9fd3f0', '#f4f1ea', '#d33a2c'] });
    nightstand(m, -1.45, -back + 0.3, K);
    deskPC(m, 2.3, -back + 0.38, K, { chair: '#c8302a' });
    bookshelf(m, 3.55, -back + 0.25, { w: 0.6, h: 1.8, shelves: 4, wood: '#f2efe6', seed: 4 });
    dresser(m, 0.85, -back + 0.28, { color: '#f2efe6' });
    plant(m, 1.5, -back + 0.3, 0.8);
    frame(m, -2.6, 1.85, -back + 0.01, 0.8, 0.55, paintings.space, 'p-space'); frame(m, 1.6, 1.95, -back + 0.01, 0.6, 0.8, paintings.game, 'p-game'); frame(m, 3.15, 2.05, -back + 0.01, 0.5, 0.5, paintings.mountains, 'p-mnt');
    poster(m, -1.85, 1.95, -back + 0.02, 0.5, 0.35, (c, W, H) => { c.fillStyle = '#3a9a5a'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; c.font = `bold ${H * .3}px Arial`; c.textAlign = 'center'; c.fillText('GO TEAM!', W / 2, H * .62); }, 'p-team');
    for (let i = 0; i < 6; i++) put(m, G(), 0.65 + i * 0.09, 1.04, -back + 0.28).add(new K.THREE.Mesh(new K.THREE.BoxGeometry(0.06, 0.08, 0.06), new K.THREE.MeshStandardMaterial({ color: ['#d33a2c', '#2f6fb0', '#f0b52a'][i % 3], roughness: 0.4 }))); // toy blocks on dresser
    rug(m, 0, -0.6, 3.2, 2.2, ['#2f6fb0', '#f4f1ea', '#f0b52a'], 'bedrug');
    ceilingFan(m, 0, 2.75, -0.8);
    backyard(K, -6);
    if (K.night) { K.fill(0, 1.6, 2, 2.2, '#ffd9a8', 9); } else { K.fill(0, 1.6, 2.5, 10, '#fff4e6', 12); K.fill(-2.5, 1.4, 0, 3, '#fff4e6', 6); }
  },
};
