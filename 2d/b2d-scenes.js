// ===== b2d-scenes.js: complete 2D worlds built from the kit, drawn in parallax layers. =====
//   const SC = B2D.scenes.mainstreet;           // mainstreet | suburb | court | field | gasstation
//   B2D.setLight('night');
//   draw(t,cam){ B2D.back(SC, cam); ...people on layer 'people'...; B2D.front(SC, cam);
//                comp([['b2d_sky'],['b2d_far'],['b2d_mid'],['people'],['b2d_fg']]) }
// World: x 0..SC.W (px), floor line y 930 (stage). cam {x,y,z}: x from 960 to SC.W-960 at z 1; z < 1 zooms out
// (the worlds are drawn from y -1400 to 1500, so z down to ~0.6 still fills the frame).
// Static layers are cached as bitmaps (o.cache scale, default 1); pass {live:true} for very close zooms (always sharp).
(function (B) {
  const GY = 930, SKY = [-1600, 1500];
  const S = {};
  const wrap = (fn) => (x, sc) => { B.begin(); fn(x, sc); B.end(x, -2000, -2000, sc.W + 2000, 2400); };

  // ---------- MAIN STREET: row of shops behind the stage sidewalk ----------
  S.mainstreet = { title: 'Main Street: 11 storefronts, street lamps, trees, bus stop, benches, news boxes', W: 4400,
    sky: (x, sc) => B.sky(x, -1500, sc.W + 1500, SKY[0], 900, 11),
    far: wrap((x, sc) => { const R = B.rng(21); for (let X = -900; X < sc.W + 900; X += 260 + R() * 160) { const h = 520 + R() * 520, w = 220 + R() * 200, top = 640 - h; B.rect(x, X, top, w, h, ['#c9b8a8', '#b8c4d0', '#d8c8b0', '#a8b4c4'][Math.floor(R() * 4)], 3); for (let wy = top + 30; wy < 600; wy += 54) for (let wx = X + 22; wx < X + w - 30; wx += 48) B.window(x, wx, wy, 26, 32, { s: 0.25, muntins: false, lit: R() < 0.45, seed: wx * 3 + wy }); }
      const wt = sc.W * 0.7; B.line(x, [[wt - 60, 380], [wt - 40, 220]], 4); B.line(x, [[wt + 60, 380], [wt + 40, 220]], 4); B.rrect(x, wt - 90, 120, 180, 110, 30, '#8a9aa8', 3); B.poly(x, [[wt - 100, 125], [wt, 70], [wt + 100, 125]], '#6a7a88', 3); B.text(x, 'MAPLE', wt, 175, 150, 34, '#f2f0ea'); }),
    mid: wrap((x, sc) => { x.fillStyle = '#d8d0c2'; x.fillRect(-1500, 600, sc.W + 3000, 330); B.ground(x, -1500, sc.W + 1500, { kind: 'plaza', back: 905 });
      const types = ['diner', 'coffee', 'pizza', 'books', 'pharmacy', 'bakery', 'barber', 'grocery', 'laundry', 'hardware', 'icecream']; let X = -500; const s = 0.6;
      types.forEach((t, i) => { const r = B.shop(x, t, X, 905, { s, seed: i * 3 + 1, w: 5.6 + (i % 3) * 0.8, stories: 2 + (i % 2), fireEscape: i % 4 === 2, blade: i % 3 === 0 }); X += r.w; if (i === 4) { B.rect(x, X, 905 - 0.6 * 270 * 6.7, 1.6 * 162, 0.6 * 270 * 6.7, '#8a7a6a', 3); B.rect(x, X + 40, 905 - 0.6 * 270 * 2.4, 1.6 * 162 - 80, 0.6 * 270 * 2.4, '#4a4048', 3); X += 1.6 * 162; } });
      for (const lx of [260, 1620, 2980, 4200]) B.antiqueLamp(x, lx, 922, { s: 0.75 });
      for (const tx of [940, 3620]) { B.tree(x, tx, 922, { s: 0.55, h: 5.2, seed: tx }); B.rect(x, tx - 60, 910, 120, 14, '#6a5a4a', 2); }
      B.bench(x, 600, 924, { s: 0.85 }); B.newsBoxes(x, 1260, 924, { s: 0.85 }); B.hydrant(x, 1820, 926, { s: 0.85 }); B.parkingMeter(x, 2250, 924, { s: 0.85 }); B.parkingMeter(x, 2700, 924, { s: 0.85 }); B.mailbox(x, 2420, 925, { s: 0.85 });
      B.busStop(x, 3250, 924, { s: 0.8 }); B.planter(x, 2000, 924, { s: 0.85 }); B.planter(x, 3880, 924, { s: 0.85 }); B.bikeRack(x, 4050, 924, { s: 0.8 }); B.bike(x, 4020, 924, { s: 0.8, color: '#2f6fb0' }); B.trashCan(x, 2560, 924, { s: 0.85 });
      B.streetSign(x, 60, 926, 'MAIN ST', { s: 0.8 }); }),
    fg: wrap((x, sc) => { if (sc.fgCars) { B.car(x, 'taxi', 1450, 1215, { s: 1.0, flip: true, seed: 1 }); B.car(x, 'suv', 3150, 1215, { s: 1.0, color: '#7a2e3a', seed: 2 }); } }),
  };

  // ---------- SUBURB: houses across the road, parked cars, near grass strip + sidewalk ----------
  S.suburb = { title: 'Suburb: houses across the street, parked cars, trees, mailboxes, hoop, fences', W: 4000,
    sky: (x, sc) => B.sky(x, -1500, sc.W + 1500, SKY[0], 760, 5),
    far: wrap((x, sc) => { const R = B.rng(31); for (let X = -800; X < sc.W + 800; X += 120) B.blob(x, X, 560 + R() * 40, 110 + R() * 40, 90 + R() * 30, R() < 0.5 ? '#7fae8a' : '#8bb894', 2.5, X, 18, 0.2); x.fillStyle = '#8bb894'; x.fillRect(-1000, 590, sc.W + 2000, 140); }),
    mid: wrap((x, sc) => { x.fillStyle = '#7cbf4e'; x.fillRect(-1500, 640, sc.W + 3000, 120); const s = 0.3;
      const H = [['#e8d4d0', '#56505a', '#355a8a', true, false, null], ['#cfe0ea', '#5c5767', '#2f4f7a', true, false, '#2f4f6a'], ['#f4e3c2', '#7a4a3a', '#8a2f2a', false, true, '#5a3a2a'], ['#cfe3c8', '#4b4b55', '#7a2e2a', true, false, '#2f5a3a'], ['#e8d4d0', '#56505a', '#355a8a', false, true, null], ['#e6e0d2', '#5a4a44', '#2f2f35', true, false, '#1f2f3f'], ['#d8e3ea', '#4d4a55', '#2f4f7a', false, true, '#2f4f6a']];
      H.forEach(([sid, roof, door, porch, garage, sh], i) => { const X = -100 + i * 700; B.house(x, X, 735, { s, siding: sid, roof, doorC: door, porch, garage, shutter: sh, seed: i + 2, chimney: i % 2 === 0, flowers: true, w: 8.5 }); B.houseMailbox(x, X + 400, 752, { s: 0.42, color: ['#1f3f6f', '#2b2b30', '#7a2e2a'][i % 3] }); B.picketFence(x, X - 40, X + 140, 752, { s: 0.38 }); if (garage) B.poly(x, [[X + 450, 735], [X + 680, 735], [X + 695, 760], [X + 435, 760]], '#cfc8bb', 2); });
      B.hoop(x, 2260, 752, { s: 0.38, side: 1 }); for (const tx of [600, 1300, 2000, 2700, 3400]) B.tree(x, tx, 752, { s: 0.36, h: 8, seed: tx });
      B.rect(x, -1500, 752, sc.W + 3000, 20, '#ddd6ca', 3); B.rect(x, -1500, 772, sc.W + 3000, 10, '#c9c2b6', 2); x.fillStyle = '#4d4d55'; x.fillRect(-1500, 782, sc.W + 3000, 118); const R = B.rng(3); for (let i = 0; i < sc.W; i++) { x.fillStyle = R() < 0.5 ? 'rgba(0,0,0,.18)' : 'rgba(255,255,255,.08)'; x.fillRect(-1500 + R() * (sc.W + 3000), 783 + R() * 115, 2, 2); }
      for (let X = -1500; X < sc.W + 1500; X += 160) B.line(x, [[X, 842], [X + 90, 842]], 4, '#f2c23a');
      B.car(x, 'minivan', 500, 838, { s: 0.6, color: '#7a8a96', flip: true }); B.car(x, 'pickup', 1750, 838, { s: 0.6, color: '#2f5f9e', flip: true }); B.car(x, 'hatchback', 2900, 838, { s: 0.6, color: '#d8a33a', flip: true }); B.car(x, 'sedan', 3700, 895, { s: 0.68, color: '#c0392b' });
      B.ground(x, -1500, sc.W + 1500, { back: 900 }); for (const lx of [200, 2200]) B.streetLamp(x, lx, 910, { s: 0.9, dir: 1 }); for (const tx of [1150, 3200]) B.tree(x, tx, 912, { s: 0.85, h: 6.8, seed: tx + 7 });
      B.hydrant(x, 1600, 925); B.wheelieBin(x, 2750, 925, { color: '#2f6a3a' }); B.wheelieBin(x, 2930, 925, { color: '#2a5aa8' }); B.stopSign(x, 3850, 925); }),
    fg: wrap((x) => { B.bush(x, 80, 1120, { s: 1.0 }); B.bush(x, 3900, 1130, { s: 1.0, flowers: ['#f2c84b', '#e05a6a'] }); }),
  };

  // ---------- BASKETBALL COURT ----------
  S.court = { title: 'Outdoor basketball court: two hoops, painted lines, fence, bleachers, light towers, city behind', W: 3840,
    sky: (x, sc) => B.sky(x, -1500, sc.W + 1500, SKY[0], 720, 8),
    far: wrap((x, sc) => { const R = B.rng(41); for (let X = -800; X < sc.W + 800; X += 300 + R() * 140) { const h = 380 + R() * 420, w = 240 + R() * 140, top = 560 - h; B.rect(x, X, top, w, h, ['#c9a898', '#b8c4d0', '#d8c8b0'][Math.floor(R() * 3)], 3); for (let wy = top + 26; wy < 530; wy += 50) for (let wx = X + 20; wx < X + w - 26; wx += 44) B.window(x, wx, wy, 24, 30, { s: 0.22, muntins: false, lit: R() < 0.5, seed: wx + wy }); }
      for (let X = -800; X < sc.W + 800; X += 150) B.blob(x, X, 600, 120, 70, R() < 0.5 ? '#6fa86a' : '#7cb474', 2.5, X, 18, 0.2); }),
    mid: wrap((x, sc) => { x.fillStyle = '#6f9a5a'; x.fillRect(-1500, 600, sc.W + 3000, 120); const c = B.court(x, 160, sc.W - 160, 720, 1150, {});
      B.chainFence(x, -400, sc.W + 400, 722, { s: 0.75, h: 3.0 }); B.bleachers(x, 1250, 718, 1350, { s: 0.6, rows: 4, crowd: 0.3, seed: 5 }); for (const tx of [450, 3400]) B.lightTower(x, tx, 718, { s: 0.6, h: 11 });
      B.flood(x, [[0, 720], [sc.W, 720], [sc.W, 1300], [0, 1300]], 0.4); B.hoop(x, 150, 930, { s: 0.95, side: -1 }); B.hoop(x, sc.W - 150, 930, { s: 0.95, side: 1 }); B.ball(x, 2400, 1000, 'basket', 1); B.bench(x, 900, 735, { s: 0.6 }); B.trashCan(x, 3000, 735, { s: 0.6 }); }),
    fg: wrap(() => {}),
  };

  // ---------- FOOTBALL FIELD (high school stadium) ----------
  S.field = { title: 'High-school football field: yard lines, end zones, goalposts, bleachers with crowd, press box, scoreboard, light towers, track', W: 4400,
    sky: (x, sc) => B.sky(x, -1500, sc.W + 1500, SKY[0], 500, 4),
    far: wrap((x, sc) => { const R = B.rng(51); for (let X = -800; X < sc.W + 800; X += 140) B.blob(x, X, 380, 120, 90, R() < 0.5 ? '#6fa86a' : '#7cb474', 2.5, X, 18, 0.2);
      B.bleachers(x, 700, 560, 3000, { s: 0.4, rows: 9, crowd: 0.55, seed: 7 }); B.flood(x, [[600, 100], [3800, 100], [3800, 560], [600, 560]], 0.25); B.pressBox(x, 1650, 560 - 9 * 0.42 * 108 - 30, 1100, { s: 0.4 }); B.scoreboard(x, 3950, 600, { s: 0.42 }); for (const tx of [450, 2200, 3900 - 400]) B.lightTower(x, tx, 560, { s: 0.42, h: 16 }); }),
    mid: wrap((x, sc) => { x.fillStyle = '#4f9a3c'; x.fillRect(-1500, 540, sc.W + 3000, 380); const f = B.footballField(x, -300, sc.W + 300, 580, 900, {});
      B.goalpost(x, f.P(f.g0, 740)[0] - 40, 740, { s: 0.5, dir: -1 }); B.goalpost(x, f.P(f.g1, 740)[0] + 40, 740, { s: 0.5, dir: 1 });
      B.flood(x, [[-1500, 560], [sc.W + 1500, 560], [sc.W + 1500, 1100], [-1500, 1100]], 0.38); B.track(x, -1500, sc.W + 1500, 900, 1000); x.fillStyle = '#4f9a3c'; x.fillRect(-1500, 1000, sc.W + 3000, 600); B.teamBench(x, 500, 925, 900, { s: 0.9 }); B.teamBench(x, 3000, 925, 900, { s: 0.9 }); B.ball(x, 2300, 990, 'foot', 1); }),
    fg: wrap(() => {}),
  };

  // ---------- GAS STATION ----------
  S.gasstation = { title: 'Gas station: canopy, pumps, mini mart, price sign, cars at the pumps, air pump', W: 4000,
    sky: (x, sc) => B.sky(x, -1500, sc.W + 1500, SKY[0], 760, 9),
    far: wrap((x, sc) => { const R = B.rng(61); for (let X = -800; X < sc.W + 800; X += 130) B.blob(x, X, 560 + R() * 30, 120, 90, R() < 0.5 ? '#7fae8a' : '#8bb894', 2.5, X, 18, 0.2); for (const px of [300, 1900, 3500]) B.palm(x, px, 640, { s: 0.45, h: 8 }); x.fillStyle = '#9bbf8a'; x.fillRect(-1000, 600, sc.W + 2000, 120); }),
    mid: wrap((x, sc) => { x.fillStyle = '#d8d0c2'; x.fillRect(-1500, 700, sc.W + 3000, 230); B.ground(x, -1500, sc.W + 1500, { kind: 'plaza', back: 700 }); B.line(x, [[-1500, 882], [sc.W + 1500, 882]], 2, '#a9a295');
      B.gasStation(x, 300, 880, { s: 0.55, w: 17 }); B.car(x, 'sedan', 900, 880, { s: 0.55, color: '#2f6fb0' }); B.car(x, 'pickup', 1630, 880, { s: 0.55, color: '#c0392b', flip: true }); B.car(x, 'icecream', 3300, 880, { s: 0.55 });
      B.streetLamp(x, 3820, 925, { s: 0.8 }); B.trashCan(x, 2500, 925, { s: 0.9 }); B.newsBoxes(x, 2900, 925, { s: 0.85 }); B.tree(x, 200, 925, { s: 0.6, h: 6, seed: 9 }); B.bench(x, 2150, 925, { s: 0.85 }); }),
    fg: wrap(() => {}),
  };

  // ---------- ACROSS THE STREET (reverse angle / over-the-shoulder): looking from our sidewalk at the shops opposite ----------
  // Foreground: our sidewalk (bottom). Road y 690..860 (far lane ~760, near lane ~840) for live traffic. Shops opposite at s 0.34.
  S.acrossstreet = { title: 'Across the street (reverse angle): shops opposite, far sidewalk, two-lane road, near sidewalk', W: 3400, lanes: { far: 770, near: 852 },
    sky: (x, sc) => B.sky(x, -1500, sc.W + 1500, SKY[0], 700, 14),
    far: wrap((x, sc) => { const R = B.rng(71); for (let X = -900; X < sc.W + 900; X += 240 + R() * 150) { const h = 300 + R() * 380, w = 200 + R() * 180, top = 420 - h; B.rect(x, X, top, w, h, ['#c9b8a8', '#b8c4d0', '#d8c8b0'][Math.floor(R() * 3)], 2.5); for (let wy = top + 24; wy < 400; wy += 44) for (let wx = X + 18; wx < X + w - 24; wx += 40) B.window(x, wx, wy, 20, 26, { s: 0.2, muntins: false, lit: R() < 0.45, seed: wx + wy }); } }),
    mid: wrap((x, sc) => { const s = 0.34, types = ['bakery', 'books', 'coffee', 'pizza', 'diner', 'grocery', 'barber', 'icecream', 'pharmacy', 'laundry']; let X = -600;
      x.fillStyle = '#d8d0c2'; x.fillRect(-1500, 560, sc.W + 3000, 100);
      types.forEach((t, i) => { const r = B.shop(x, t, X, 652, { s, seed: i * 5 + 3, w: 6 + (i % 3) * 0.8, stories: 2 + (i % 2), blade: i % 4 === 1, fireEscape: i % 3 === 2 }); X += r.w; });
      B.rect(x, -1500, 650, sc.W + 3000, 34, '#ddd6ca', 3); for (let xx = -1500; xx < sc.W + 1500; xx += 95) B.line(x, [[xx, 652], [xx - 6, 682]], 1.6, '#a9a295'); B.rect(x, -1500, 684, sc.W + 3000, 8, '#c9c2b6', 2);
      for (const lx of [150, 1150, 2150, 3150]) B.antiqueLamp(x, lx, 664, { s: 0.36 }); for (const tx of [650, 1650, 2650]) B.tree(x, tx, 664, { s: 0.3, h: 6, seed: tx }); B.bench(x, 900, 664, { s: 0.36 }); B.hydrant(x, 1900, 666, { s: 0.36 }); B.mailbox(x, 2400, 665, { s: 0.36 }); B.newsBoxes(x, 2950, 664, { s: 0.34 });
      x.fillStyle = '#4d4d55'; x.fillRect(-1500, 692, sc.W + 3000, 172); const R = B.rng(13); for (let i = 0; i < sc.W * 1.5; i++) { x.fillStyle = R() < 0.5 ? 'rgba(0,0,0,.18)' : 'rgba(255,255,255,.08)'; x.fillRect(-1500 + R() * (sc.W + 3000), 693 + R() * 170, 2, 2); }
      B.line(x, [[-1500, 700], [sc.W + 1500, 700]], 2.5, '#eeeeea'); B.line(x, [[-1500, 788], [sc.W + 1500, 788]], 3.5, '#f2c23a'); B.line(x, [[-1500, 796], [sc.W + 1500, 796]], 3.5, '#f2c23a'); B.line(x, [[-1500, 856], [sc.W + 1500, 856]], 4, '#eeeeea');
      for (let k = 0; k < 7; k++) B.soft(x, [[2320 + k * 52, 702], [2348 + k * 52, 702], [2368 + k * 60, 854], [2334 + k * 60, 854]], '#f2f2ee', 0.9);
      B.rect(x, -1500, 862, sc.W + 3000, 22, '#c9c2b6', 3); x.fillStyle = '#ddd6ca'; x.fillRect(-1500, 884, sc.W + 3000, 700); const vx = sc.W / 2; for (let xx = -1500; xx < sc.W + 1500; xx += 260) B.line(x, [[xx, 884], [vx + (xx - vx) * 1.9, 1400]], 2.5, '#a9a295'); B.line(x, [[-1500, 1010], [sc.W + 1500, 1010]], 2.5, '#a9a295');
      for (let i = 0; i < sc.W / 25; i++) { x.fillStyle = `rgba(80,70,60,${0.06 + R() * 0.08})`; x.beginPath(); x.arc(-1000 + R() * (sc.W + 2000), 890 + R() * 300, 1.5 + R() * 2.5, 0, 7); x.fill(); } }),
    fg: wrap(() => {}),
  };
  B.scenes = S;
  const layers = [['sky', 0.25], ['far', 0.6], ['mid', 1]];
  const off = (sc, pf) => ((typeof W !== 'undefined' ? W : 1920) / 2 - sc.W / 2) * (1 - pf);
  function paint(x, sc, name, pf, o) { const f = sc[name]; if (!f) return; x.save(); x.translate(off(sc, pf), 0);
    if (o.live || name === 'fg') f(x, sc); else B.cached(x, sc.title + name, -800, -1000, sc.W + 800, 1400, name === 'sky' ? 0.5 : (o.cache ?? 1), (c) => f(c, sc)); x.restore(); }
  /** sky + far + mid layers (engine layer names b2d_sky, b2d_far, b2d_mid) */
  B.back = (sc, cam, o = {}) => { for (const [n, pf] of layers) paint(layer('b2d_' + n, cam, o.pf?.[n] ?? pf), sc, n, o.pf?.[n] ?? pf, o); };
  /** foreground layer (b2d_fg), drawn over the people */
  B.front = (sc, cam, o = {}) => paint(layer('b2d_fg', cam, o.pf?.fg ?? 1.12), sc, 'fg', o.pf?.fg ?? 1.12, o);
  /** pan helper: camera x for u 0..1 across the world at zoom z */
  B.camX = (sc, u, z = 1) => { const half = (typeof W !== 'undefined' ? W : 1920) / 2 / z; return half + (sc.W - 2 * half) * u; };
})(B2D);
