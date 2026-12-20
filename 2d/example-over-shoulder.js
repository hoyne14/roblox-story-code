// 4 s over-the-shoulder shot: Bridge stickman seen from behind (foreground, sharp), looking across the street at the
// shops opposite (background, slightly soft). A taxi passes on the far lane, a pickup on the near lane.
enableBridgeStyle();
const SC = B2D.scenes.acrossstreet, CX = SC.W / 2;
FILM = { dur: 4, cuts: [0, 120], fadeIn: .25, fadeOut: .3,
  cam(sh, u, t) { return { x: CX + lerp(-20, 20, ease(u)), y: 540, z: lerp(1.0, 1.045, ease(u)) }; },
  draw(t, cam) { B2D.setLight('day'); B2D.back(SC, cam);
    const tr = layer('traffic', cam); B2D.begin();
    B2D.car(tr, 'taxi', lerp(-300, 3900, t / 4), SC.lanes.far, { s: 0.42, seed: 2 });
    B2D.car(tr, 'pickup', lerp(4200, -900, seg(t, 0.8, 4) ), SC.lanes.near, { s: 0.5, color: '#2f6f5a', flip: true, seed: 4 });
    B2D.end(tr);
    const a = layer('people', cam), p = { x: CX - 470, y: 700, s: 2.25, breath: t * 2, seed: 3, tilt: lerp(0.02, -0.05, ease(seg(t, 1.2, 2.2))) };
    drawPersonBridgeBack(a, Object.assign({}, HOODIE_VANG, { lining: '#26324f' }), p);
    comp([['b2d_sky', 2], ['b2d_far', 2], ['b2d_mid', 1.4], ['traffic', 1.4], ['people', 0]]); },
  plants() { return {}; } };
