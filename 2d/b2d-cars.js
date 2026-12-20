// ===== b2d-cars.js: 12 US vehicles in side view (Bridge ink look). Real scale: s = 1 is stage scale (270 px/m). =====
//   B2D.car(x, 'sedan', X, baseY, {s, color, flip, seed})   X = centre, baseY = ground line under the wheels
// Models: sedan, hatchback, suv, pickup, minivan, sports, taxi, police, ambulance, boxtruck, icecream, schoolbus.
// Vehicles face right (+x); flip:true faces left. Headlights / tail lights glow at night.
(function (B) {
  const M = {
    sedan:   { L: 4.7, body: [[0, .35], [0, .86], [.18, .96], [1.3, 1.0], [1.82, 1.42], [3.0, 1.44], [3.62, 1.02], [4.55, .92], [4.7, .74], [4.7, .35]], wheels: [.95, 3.85], r: .34,
               wins: [[[1.92, 1.04], [2.06, 1.34], [2.58, 1.36], [2.58, 1.04]], [[2.68, 1.04], [2.68, 1.36], [2.98, 1.36], [3.44, 1.04]]], doors: [2.62, 1.75, 3.5] },
    hatchback: { L: 4.1, body: [[0, .35], [0, .92], [.08, 1.3], [.55, 1.46], [2.4, 1.46], [3.0, 1.02], [3.95, .9], [4.1, .7], [4.1, .35]], wheels: [.78, 3.35], r: .32,
               wins: [[[.62, 1.06], [.68, 1.38], [1.35, 1.4], [1.35, 1.06]], [[1.45, 1.06], [1.45, 1.4], [2.35, 1.4], [2.85, 1.06]]], doors: [1.4, 2.9] },
    suv:     { L: 4.85, body: [[0, .42], [0, 1.7], [.22, 1.82], [3.2, 1.83], [3.78, 1.16], [4.72, 1.06], [4.85, .82], [4.85, .42]], wheels: [1.0, 3.92], r: .41,
               wins: [[[.3, 1.24], [.3, 1.7], [1.25, 1.72], [1.25, 1.24]], [[1.36, 1.24], [1.36, 1.72], [2.3, 1.72], [2.3, 1.24]], [[2.42, 1.24], [2.42, 1.72], [3.12, 1.72], [3.6, 1.24]]], doors: [1.3, 2.36, 3.62], rack: true },
    pickup:  { L: 5.6, body: [[0, .48], [0, 1.18], [2.1, 1.18], [2.12, 1.88], [3.55, 1.9], [3.98, 1.26], [5.48, 1.16], [5.6, .92], [5.6, .48]], wheels: [1.1, 4.5], r: .43,
               wins: [[[2.24, 1.3], [2.24, 1.78], [2.9, 1.78], [2.9, 1.3]], [[3.0, 1.3], [3.0, 1.78], [3.45, 1.78], [3.82, 1.3]]], doors: [2.95, 3.95], bed: true },
    minivan: { L: 5.1, body: [[0, .38], [0, 1.6], [.32, 1.76], [3.55, 1.77], [4.3, 1.1], [5.0, 1.0], [5.1, .76], [5.1, .38]], wheels: [.98, 4.15], r: .36,
               wins: [[[.42, 1.16], [.42, 1.62], [1.6, 1.65], [1.6, 1.16]], [[1.7, 1.16], [1.7, 1.65], [2.9, 1.66], [2.9, 1.16]], [[3.0, 1.16], [3.0, 1.66], [3.48, 1.66], [4.12, 1.16]]], doors: [1.65, 2.95, 4.2], slide: true },
    sports:  { L: 4.4, body: [[0, .3], [0, .8], [.4, .9], [1.4, .96], [2.0, 1.22], [2.9, 1.2], [3.42, .88], [4.3, .72], [4.4, .55], [4.4, .3]], wheels: [.85, 3.58], r: .33,
               wins: [[[2.05, 1.0], [2.12, 1.16], [2.86, 1.15], [3.25, .98]]], doors: [2.0, 3.3], spoiler: true },
    boxtruck:{ L: 7.1, body: [[5.1, .5], [5.1, 2.62], [6.15, 2.62], [6.85, 1.62], [7.1, 1.25], [7.1, .5]], box: [0, .55, 5.0, 3.35], wheels: [1.2, 3.9, 6.0], r: .46,
               wins: [[[5.25, 1.75], [5.25, 2.45], [6.08, 2.45], [6.62, 1.75]]], doors: [6.2] },
    van:     { L: 5.6, body: [[3.95, .45], [3.95, 2.0], [4.6, 2.0], [5.18, 1.22], [5.6, 1.06], [5.6, .45]], box: [0, .45, 3.9, 2.62], wheels: [1.05, 4.6], r: .4,
               wins: [[[4.05, 1.4], [4.05, 1.9], [4.55, 1.9], [5.02, 1.4]]], doors: [4.6] },
  };
  M.taxi = { ...M.sedan, color: '#f4c21c', taxi: true };
  M.police = { ...M.sedan, color: '#1f2433', police: true };
  M.ambulance = { ...M.van, color: '#f6f4ee', amb: true };
  M.icecream = { ...M.van, color: '#f8f2e6', ice: true };

  const DEF = { sedan: '#c0392b', hatchback: '#3a8fd0', suv: '#e8e6df', pickup: '#2f5f9e', minivan: '#7a8a96', sports: '#e8562a', boxtruck: '#f2f0ea', van: '#f2f0ea' };

  B.car = function (x, type, X, baseY, o = {}) {
    if (type === 'schoolbus') return B.schoolBus(x, X, baseY, o);
    const m = M[type] || M.sedan, s = o.s ?? 1, K = 270 * s, dir = o.flip ? -1 : 1, col = o.color || m.color || DEF[type] || '#c0392b', lw = Math.max(2, 5 * Math.sqrt(s)), R = B.rng(o.seed ?? 3);
    const P = ([u, v]) => [X + (u - m.L / 2) * K * dir, baseY - v * K], PS = (pts) => pts.map(P);
    B.shadow(x, X, baseY + 2, m.L * K * 0.95, 10 * s, 0.1);
    // wheel arches (dark) behind the body
    for (const w of m.wheels) { const [cx, cy] = P([w, m.r]); B.circle(x, cx, cy, (m.r + 0.07) * K, '#2a2630', 0); }
    // cargo box (trucks / vans)
    if (m.box) { const [u0, v0, u1, v1] = m.box, bp = PS([[u0, v0], [u0, v1], [u1, v1], [u1, v0]]); B.poly(x, bp, col, lw);
      B.soft(x, PS([[u0, v0], [u0, v0 + (v1 - v0) * 0.28], [u1, v0 + (v1 - v0) * 0.28], [u1, v0]]), B.dark(col), 0.5);
      if (type === 'boxtruck') { for (let u = u0 + 0.6; u < u1; u += 0.6) { x.globalAlpha = 0.25; B.line(x, [P([u, v0 + .1]), P([u, v1 - .1])], 2); x.globalAlpha = 1; } B.rect(x, Math.min(P([u0 + .5, 2.6])[0], P([u0 + 4.5, 2.6])[0]), P([0, 2.6])[1], 4.0 * K, 0.9 * K, '#2f6fb0', lw * .7); B.text(x, o.text || 'CITY MOVERS', P([u0 + 2.5, 2.15])[0], P([0, 2.15])[1], 3.6 * K, 0.5 * K, '#fff'); }
      if (m.amb) { B.soft(x, PS([[u0, 1.25], [u0, 1.5], [u1 + 1.6, 1.5], [u1 + 1.6, 1.25]]), '#e2572a', 1); B.text(x, 'AMBULANCE', P([u0 + 1.95, 1.95])[0], P([0, 1.95])[1], 3.2 * K, 0.42 * K, '#c8302a'); for (const u of [0.5, 3.2]) { const [lx, ly] = P([u, 2.68]); B.rect(x, lx - 0.18 * K, ly - 0.12 * K, 0.36 * K, 0.14 * K, '#e23a2a', lw * .6); if (B.night()) B.glow((g) => B.halo(g, lx, ly - 0.05 * K, 60 * s, '255,80,60', 0.6)); } }
      if (m.ice) { const st = ['#f49ac1', '#8fd3f0', '#f9e27a']; for (let i = 0; i < 3; i++) B.soft(x, PS([[u0, 0.75 + i * 0.12], [u0, 0.85 + i * 0.12], [u1 + 1.6, 0.85 + i * 0.12], [u1 + 1.6, 0.75 + i * 0.12]]), st[i], 1);
        const [wx, wy] = P([u0 + 1.0, 2.25]); B.rect(x, Math.min(wx, P([u0 + 2.9, 0])[0]), wy - 0.15 * K, 1.9 * K, 0.95 * K, '#3a3f52', lw * .7); B.soft(x, PS([[u0 + .9, 2.43], [u0 + 3.0, 2.43], [u0 + 3.0, 2.58], [u0 + .9, 2.58]]), '#e2572a', 1);
        B.text(x, 'ICE CREAM', P([u0 + 1.95, 1.0])[0] , P([0, 1.15])[1], 2.4 * K, 0.38 * K, '#e2572a', { stroke: 4 * s, strokeCol: '#fff' });
        const [cx, cy] = P([u0 + 1.8, 3.15]); B.poly(x, [[cx - 0.18 * K, cy - 0.15 * K], [cx + 0.18 * K, cy - 0.15 * K], [cx, cy + 0.5 * K]], '#d9a95a', lw * .6); B.circle(x, cx, cy - 0.22 * K, 0.2 * K, '#f49ac1', lw * .6); B.rect(x, cx - 0.05 * K, cy + 0.45 * K, 0.1 * K, 0.15 * K, '#9aa0a8', 2);
        for (let i = 0; i < 3; i++) { const [px, py] = P([u0 + 0.4 + i * 1.15, 1.55]); B.rrect(x, Math.min(px, px + 0.9 * K * dir), py - 0.3 * K, 0.9 * K, 0.55 * K, 6, '#fff7e8', 2); B.circle(x, px + 0.45 * K * dir, py - 0.05 * K, 0.14 * K, st[i], 2); } }
    }
    // body + shading
    const bp = PS(m.body); B.poly(x, bp, col, lw);
    x.save(); x.beginPath(); bp.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.closePath(); x.clip();
    B.softRect(x, X - 10 * K, baseY - 0.62 * K, 20 * K, 0.3 * K, B.dark(col), 0.55);  // lower body shade
    B.softRect(x, X - 10 * K, baseY - 0.9 * K, 20 * K, 0.05 * K, '#ffffff', 0.25);    // shoulder highlight
    if (m.taxi) { for (let i = 0; i < 12; i++) B.softRect(x, P([1.1 + i * 0.24, 0])[0] - (dir < 0 ? 0.12 * K : 0), baseY - 0.82 * K + (i % 2) * 0.06 * K, 0.12 * K, 0.06 * K, '#1b1b1f', 1); }
    if (m.police) { B.soft(x, PS([[1.25, .35], [1.25, 1.0], [3.55, 1.0], [3.55, .35]]), '#f6f4ee', 1); }
    x.restore(); B.line(x, bp.concat([bp[0]]), lw);
    // windows with reflections
    for (const w of m.wins) { const wp = PS(w); B.poly(x, wp, B.night() ? '#1f2546' : '#7fa9cc', lw * 0.7); const [a, b2] = [wp[0], wp[2]]; B.soft(x, [[a[0] + (b2[0] - a[0]) * 0.25, a[1]], [a[0] + (b2[0] - a[0]) * 0.45, a[1]], [a[0] + (b2[0] - a[0]) * 0.65, b2[1]], [a[0] + (b2[0] - a[0]) * 0.45, b2[1]]], '#ffffff', 0.35); }
    // door seams, handles, mirror
    for (const d of m.doors || []) { const top = m.body.reduce((mx, p) => (Math.abs(p[0] - d) < 1.2 ? Math.max(mx, p[1]) : mx), 1.1); B.line(x, [P([d, .42]), P([d, Math.min(1.04, top - .05)])], lw * 0.45); const [hx, hy] = P([d - 0.32, 0.88]); B.rect(x, hx - 0.07 * K, hy - 0.02 * K, 0.14 * K, 0.04 * K, B.shade(col, 0.7), 1.5); }
    if (m.slide) B.line(x, [P([1.7, 1.12]), P([2.9, 1.12])], lw * 0.5);
    if (m.doors && !m.box) { const fw = m.wins[m.wins.length - 1]; const [mx, my] = P([fw[0][0] + 0.15, fw[0][1] - 0.02]); B.rrect(x, mx - 0.09 * K, my - 0.1 * K, 0.18 * K, 0.12 * K, 3, col, 2); }
    // lights + bumpers
    const fr = P([m.L - 0.06, m.box ? 1.0 : 0.72]), rr = P([0.05, m.box ? 1.0 : 0.76]);
    B.rrect(x, fr[0] - 0.12 * K * (dir > 0 ? 1 : 0), fr[1] - 0.08 * K, 0.12 * K, 0.16 * K, 3, B.night() ? '#fff6d8' : '#f6f2e4', 2);
    B.rrect(x, rr[0] - 0.1 * K * (dir > 0 ? 0 : 1), rr[1] - 0.08 * K, 0.1 * K, 0.18 * K, 3, '#c8302a', 2);
    if (B.night()) { B.glow((g) => { B.halo(g, fr[0], fr[1], 110 * s, '255,240,200', 0.55); g.save(); g.translate(fr[0] + dir * 260 * s, baseY); g.scale(1, 0.16); B.halo(g, 0, 0, 340 * s, '255,240,200', 0.3); g.restore(); B.halo(g, rr[0], rr[1], 45 * s, '255,60,40', 0.55); B.rrect(g, fr[0] - 0.12 * K * (dir > 0 ? 1 : 0), fr[1] - 0.08 * K, 0.12 * K, 0.16 * K, 3, '#fff8e0', 0); }); }
    for (const [u, w] of [[m.L - 0.25, 0.55], [0.22, 0.5]]) { const [bx, by] = P([u, 0.42]); B.rrect(x, bx - 0.28 * K, by - 0.08 * K, 0.56 * K, 0.16 * K, 0.06 * K, '#2b2b32', 2); }
    if (!m.box) { const [gx, gy] = P([m.L - 0.03, 0.6]); B.rect(x, gx - 0.04 * K, gy - 0.08 * K, 0.06 * K, 0.16 * K, '#2b2b32', 1.5); }
    const [lx, ly] = P([0.03, 0.6]); B.rect(x, lx - 0.04 * K, ly - 0.06 * K, 0.06 * K, 0.12 * K, '#f2f0e8', 1.5); // license plate
    // extras
    if (m.rack) { const a = P([.4, 1.88]), b = P([2.9, 1.88]); B.line(x, [a, b], lw * 0.9); for (const u of [.6, 2.7]) B.line(x, [P([u, 1.83]), P([u, 1.9])], lw * 0.7); }
    if (m.bed) { B.line(x, [P([0.05, 1.18]), P([2.05, 1.18])], lw * 1.2, B.shade(col, 0.7)); B.line(x, [P([0.2, .55]), P([0.2, 1.12])], lw * 0.4); }
    if (m.spoiler) { B.poly(x, PS([[0.05, .9], [0.05, 1.02], [0.55, 1.04], [0.55, .96]]), col, lw * 0.7); B.line(x, [P([0.3, .9]), P([0.3, .96])], lw * 0.6); B.soft(x, PS([[1.2, .5], [3.0, .5], [3.0, .56], [1.2, .56]]), '#ffffff', 0.4); }
    if (m.taxi) { const [tx, ty] = P([2.4, 1.44]); B.rrect(x, tx - 0.32 * K, ty - 0.22 * K, 0.64 * K, 0.22 * K, 4, '#f6f2e4', 2); B.text(x, 'TAXI', tx, ty - 0.11 * K, 0.55 * K, 0.17 * K, '#1b1b1f'); if (B.night()) B.glow((g) => B.halo(g, tx, ty - 0.1 * K, 70 * s, '255,230,150', 0.5)); }
    if (m.police) { const [px, py] = P([2.4, 1.44]); B.rrect(x, px - 0.42 * K, py - 0.14 * K, 0.84 * K, 0.14 * K, 4, '#2b2b32', 2); B.rrect(x, px - 0.4 * K, py - 0.13 * K, 0.38 * K, 0.11 * K, 3, '#d0302a', 1); B.rrect(x, px + 0.02 * K, py - 0.13 * K, 0.38 * K, 0.11 * K, 3, '#2a6ad8', 1);
      B.text(x, 'POLICE', P([2.4, .7])[0], P([0, .7])[1], 1.5 * K, 0.24 * K, '#1f2433'); if (B.night()) B.glow((g) => { B.halo(g, px - 0.2 * K * dir, py - 0.07 * K, 120 * s, '255,60,60', 0.55); B.halo(g, px + 0.2 * K * dir, py - 0.07 * K, 120 * s, '60,120,255', 0.55); }); }
    // wheels
    for (const w of m.wheels) { const [cx, cy] = P([w, m.r]), r = m.r * K; B.circle(x, cx, cy, r, '#1d1b22', lw * 0.8); B.circle(x, cx, cy, r * 0.6, '#9aa0aa', lw * 0.5); B.circle(x, cx, cy, r * 0.18, '#5d626c', 1.5);
      x.save(); x.strokeStyle = '#6d727c'; x.lineWidth = Math.max(1.5, r * 0.07); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + w; x.beginPath(); x.moveTo(cx + Math.cos(a) * r * 0.2, cy + Math.sin(a) * r * 0.2); x.lineTo(cx + Math.cos(a) * r * 0.55, cy + Math.sin(a) * r * 0.55); x.stroke(); } x.restore(); }
  };

  /** yellow US school bus, side view */
  B.schoolBus = function (x, X, baseY, o = {}) { const s = o.s ?? 1, K = 270 * s, dir = o.flip ? -1 : 1, L = 10.6, lw = Math.max(2, 5 * Math.sqrt(s)), Y = '#f2b51c';
    const P = ([u, v]) => [X + (u - L / 2) * K * dir, baseY - v * K], PS = (a) => a.map(P);
    B.shadow(x, X, baseY + 2, L * K, 12 * s, 0.1);
    for (const w of [2.0, 8.6]) { const [cx, cy] = P([w, .5]); B.circle(x, cx, cy, .62 * K, '#2a2630', 0); }
    const body = PS([[0, .5], [0, 2.95], [.15, 3.05], [8.85, 3.05], [9.05, 2.9], [9.15, 1.7], [10.5, 1.6], [10.6, 1.3], [10.6, .5]]); B.poly(x, body, Y, lw);
    x.save(); x.beginPath(); body.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.closePath(); x.clip(); B.softRect(x, X - 8 * K, baseY - 1.05 * K, 16 * K, 0.5 * K, B.dark(Y), 0.5); x.restore();
    for (const v of [1.35, .95]) B.line(x, [P([0.02, v]), P([10.58, v])], lw * 1.3, '#1b1b1f');
    for (let i = 0; i < 8; i++) { const u = 0.45 + i * 0.98; B.poly(x, PS([[u, 1.95], [u, 2.72], [u + .82, 2.72], [u + .82, 1.95]]), B.night() ? '#1f2546' : '#6f8fa8', lw * 0.6); B.line(x, [P([u + .41, 2.33]), P([u + .82, 2.33])], lw * .4); }
    B.poly(x, PS([[8.4, .6], [8.4, 2.75], [8.95, 2.75], [8.95, .6]]), B.night() ? '#1f2546' : '#6f8fa8', lw * 0.6); B.line(x, [P([8.67, .6]), P([8.67, 2.75])], lw * .5);
    B.text(x, o.text || 'SCHOOL BUS', P([4.2, 1.65])[0], P([0, 1.65])[1], 4.2 * K, 0.4 * K, '#1b1b1f');
    const [sx, sy] = P([7.9, 1.9]); B.poly(x, [[sx, sy - .22 * K], [sx + dir * .22 * K, sy - .3 * K], [sx + dir * .44 * K, sy - .22 * K], [sx + dir * .44 * K, sy + .05 * K], [sx + dir * .22 * K, sy + .13 * K], [sx, sy + .05 * K]], '#c8202a', lw * .6); B.text(x, 'STOP', sx + dir * .22 * K, sy - .08 * K, .4 * K, .12 * K, '#fff');
    for (const u of [9.3, 0.3]) { const [lx, ly] = P([u, 3.12]); B.circle(x, lx, ly, .09 * K, '#e2572a', 2); if (B.night()) B.glow((g) => B.halo(g, lx, ly, 50 * s, '255,120,60', .5)); }
    const fr = P([10.55, 1.25]); B.rrect(x, fr[0] - .1 * K * (dir > 0 ? 1 : 0), fr[1] - .1 * K, .1 * K, .2 * K, 3, '#f6f2e4', 2); if (B.night()) B.glow((g) => B.halo(g, fr[0], fr[1], 110 * s, '255,240,200', .55));
    for (const w of [2.0, 8.6]) { const [cx, cy] = P([w, .5]), r = .5 * K; B.circle(x, cx, cy, r, '#1d1b22', lw * .8); B.circle(x, cx, cy, r * .6, '#9aa0aa', lw * .5); B.circle(x, cx, cy, r * .2, '#5d626c', 1.5); }
  };
  B.CAR_TYPES = ['sedan', 'hatchback', 'suv', 'pickup', 'minivan', 'sports', 'taxi', 'police', 'ambulance', 'boxtruck', 'icecream', 'schoolbus'];
})(B2D);
