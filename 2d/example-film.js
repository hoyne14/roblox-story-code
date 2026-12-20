// 8 s demo: 2D vector backgrounds (B2D) with Bridge stickmen. Shot 1 pans Main Street (day), shot 2 zooms 2.2x
// (live vector drawing, stays sharp), shot 3 is the basketball court at night.
enableBridgeStyle();
const MS = B2D.scenes.mainstreet, CT = B2D.scenes.court, s = 0.66;
const w1 = makeWalk({ pts: [[1650, 930], [2250, 930]], t0: 0.2, t1: 5.4, steps: 9, s });
const w2 = makeWalk({ pts: [[1450, 930], [2050, 930]], t0: 0.4, t1: 5.4, steps: 9, s });
const walker = (w, t, seed) => { const q = w.at(t), p = { x: q.c[0], y: standY(q.c[1], q.s), s: q.s, face: 1, breath: t * 2, seed, look: .3 }; return walkPose(p, q); };
FILM = { dur: 8, cuts: [0, 90, 165, 240], fadeIn: .3, fadeOut: .4,
  cam(sh, u, t) { if (sh === 0) return { x: lerp(1700, 2000, ease(u)), y: 540, z: 1 }; if (sh === 1) { const p = walker(w1, t, 3); return { x: p.x + 60, y: 640, z: lerp(2.0, 2.25, ease(u)) }; } return { x: CT.W / 2, y: 560, z: lerp(1.0, 1.08, u) }; },
  draw(t, cam, sh) { const night = sh === 2; B2D.setLight(night ? 'night' : 'day'); const SC = night ? CT : MS;
    B2D.back(SC, cam, { live: sh === 1 });
    const a = layer('people', cam);
    if (!night) { actor(a, 'a', HOODIE_VANG, walker(w1, t, 3), cam); actor(a, 'b', HOODIE_DEN, walker(w2, t, 8), cam); }
    else { actor(a, 'a', HOODIE_VANG, { x: CT.W / 2 - 180, y: standY(930, s), s, face: 1, breath: t * 2, seed: 3, look: .4, mouth: .5 }, cam); actor(a, 'b', HOODIE_DEN, { x: CT.W / 2 + 180, y: standY(930, s), s, face: -1, breath: t * 2.3, seed: 8, look: -.4 }, cam); B2D.ball(a, CT.W / 2 + 120, 930 - 230 * s, 'basket', s * 1.4); }
    B2D.tintLayer(a);
    B2D.front(SC, cam);
    comp([['b2d_sky'], ['b2d_far'], ['b2d_mid'], ['people'], ['b2d_fg']]); },
  plants() { return { a: w1.plants(), b: w2.plants() }; } };
