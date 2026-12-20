// ===== b2d-back.js: Bridge stickman seen from BEHIND + detailed hoodie (front and back), Bridge ink look. =====
// drawPersonBridgeBack(x, ch, p)  the figure from behind (head turned away, hood on the back, detailed hoodie back).
// hoodieDetailFront(x, ch, p)     call right after actor()/drawPerson() of a hoodie character facing the camera:
//                                 adds seams, stitching, pocket edges, eyelets + aglets, ribbed hem, folds, fleece grain.
// Same pose object as drawPersonBridge (x, y, s, breath, hands, feet, bend, tilt, seed). Load after bridgestyle.js.
// Character keys used: cloth, shade, ink, hoodie ('down'), lining (inside of the hood), strings, hair.
(function (G) {
  const TW = () => BRIDGE_TW, TH = () => BRIDGE_TH;
  function torsoPts(br) { const top = -8 + br, tp = [], N = 48; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), X = Math.sign(c) * Math.pow(Math.abs(c), 2 / 2.6), Y = Math.sign(s) * Math.pow(Math.abs(s), 2 / 2.6); tp.push([X * (TW() / 2) * (1 + .1 * Y), (TH() + top) / 2 + Y * (TH() - top) / 2 * (Y > 0 ? .96 : 1)]); } return tp; }
  const enter = (x, p) => { x.save(); x.translate(p.x, p.y); x.scale(p.s, p.s); if (p.bend) { x.translate(0, TH() - 14); x.rotate(p.bend); x.translate(0, -(TH() - 14)); } };
  const dashed = (x, pts, col, w = 2.2, dash = [7, 6]) => { x.save(); x.setLineDash(dash); x.strokeStyle = col; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); pts.forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.stroke(); x.restore(); };
  const curve = (x, a, c, b, w, col, alpha = 1) => { x.save(); x.globalAlpha = alpha; x.strokeStyle = col; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(a[0], a[1]); x.quadraticCurveTo(c[0], c[1], b[0], b[1]); x.stroke(); x.restore(); };
  const lighter = (c, k) => { const n = parseInt(c.slice(1), 16), f = (v) => Math.min(255, Math.round(v + (255 - v) * k)).toString(16).padStart(2, '0'); return '#' + f(n >> 16 & 255) + f(n >> 8 & 255) + f(n & 255); };

  /** fabric details inside the torso outline (shared by front and back) */
  function torsoDetail(x, ch, p, back) { const INKC = ch.ink || BINK, shade = ch.shade || bShadeCloth(ch.cloth), br = Math.sin(p.breath || 0) * 3, top = -8 + br, tp = torsoPts(br), T = TH(), R = (k) => { const v = Math.sin((p.seed || 3) * 91.7 + k * 12.9) * 43758.5; return v - Math.floor(v); };
    x.save(); _bpath(x, tp); x.clip();
    let g = x.createLinearGradient(-90, 0, 90, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.62, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(30,22,70,.28)'); x.fillStyle = g; x.fillRect(-120, top - 10, 240, T - top + 20);
    g = x.createRadialGradient(-38, top + 40, 4, -38, top + 40, 70); g.addColorStop(0, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(-120, top - 10, 240, 160);
    x.save(); x.globalAlpha = .12; x.strokeStyle = INKC; x.lineWidth = 1.6; for (let i = 0; i < 70; i++) { const gx = -80 + R(i) * 160, gy = top + 10 + R(i + 99) * (T - top - 40); x.beginPath(); x.moveTo(gx, gy); x.lineTo(gx + 4, gy + 1); x.stroke(); } x.restore();
    for (const s of [-1, 1]) { curve(x, [s * 34, top + 6], [s * 52, top + 30], [s * 82, top + 84], 4, INKC, .85); dashed(x, [[s * 40, top + 10], [s * 56, top + 34], [s * 78, top + 74]], lighter(shade, .25), 1.8, [5, 5]); }
    for (const s of [-1, 1]) { curve(x, [s * 78, top + 96], [s * 60, top + 108], [s * 48, top + 104], 2.6, INKC, .3); curve(x, [s * 70, T - 60], [s * 46, T - 50], [s * 30, T - 56], 2.4, INKC, .22); }
    if (back) curve(x, [-20, top + 120], [0, top + 132], [22, top + 118], 2.6, INKC, .3);
    const hb = T - 34; x.fillStyle = shade; x.globalAlpha = .9; x.fillRect(-120, hb, 240, 60); x.globalAlpha = 1;
    x.save(); x.globalAlpha = .45; x.strokeStyle = INKC; x.lineWidth = 2; for (let rx = -110; rx < 110; rx += 8) { x.beginPath(); x.moveTo(rx, hb + 4); x.lineTo(rx, T + 10); x.stroke(); } x.restore();
    curve(x, [-110, hb + 1], [0, hb + 7], [110, hb + 1], 4, INKC, .9); dashed(x, [[-96, hb - 8], [0, hb - 3], [96, hb - 8]], lighter(shade, .35), 1.8, [6, 5]);
    for (const s of [-1, 1]) dashed(x, [[s * 84, top + 90], [s * 80, hb - 6]], lighter(shade, .2), 1.6, [5, 6]);
    x.restore();
    bInkOutline(x, tp, 8, 1.1, INKC);
  }
  /** redraw the arms on top (details must not cover them); uses the elbow/hand results of drawPersonBridge */
  function arms(x, ch, p) { if (!p._h || !p._e) return; const INKC = ch.armInk || ch.ink || BINK, br = Math.sin(p.breath || 0) * 3; x.strokeStyle = INKC; x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = 11;
    for (const k of ['l', 'r']) { const sx = (k === 'l' ? -1 : 1) * (TW() / 2 - 26), sy = 30 + br; x.beginPath(); x.moveTo(sx, sy); x.lineTo(p._e[k][0], p._e[k][1]); x.lineTo(p._h[k][0], p._h[k][1]); x.stroke(); }
    for (const k of ['l', 'r']) { const e = p._e[k], h = p._h[k], t = .72, cx = e[0] + (h[0] - e[0]) * t, cy = e[1] + (h[1] - e[1]) * t, ang = Math.atan2(h[1] - e[1], h[0] - e[0]) + Math.PI / 2; x.lineWidth = 5; x.strokeStyle = ch.cloth; x.beginPath(); x.moveTo(cx - Math.cos(ang) * 9, cy - Math.sin(ang) * 9); x.lineTo(cx + Math.cos(ang) * 9, cy + Math.sin(ang) * 9); x.stroke(); }
  }

  G.drawPersonBridgeBack = function (x, ch, p) {
    const INKC = ch.ink || BINK, shade = ch.shade || bShadeCloth(ch.cloth), br = Math.sin(p.breath || 0) * 3, top = -8 + br, HR = BRIDGE_HR, lining = ch.lining || '#2a2840';
    const q = Object.assign({}, p, { noFace: true, face: 1, showH: {} });
    drawPersonBridge(x, Object.assign({}, ch, { hair: null }), q); p._h = q._h; p._e = q._e;
    enter(x, p); torsoDetail(x, ch, p, true);
    if (ch.hoodie) {
      const topArc = [], inner = []; for (let i = 0; i <= 16; i++) { const a = Math.PI - Math.PI * i / 16; topArc.push([74 * Math.cos(a), top + 6 - 13 * Math.sin(a)]); } for (let i = 0; i <= 16; i++) { const a = Math.PI * i / 16; inner.push([58 * Math.cos(a), top + 10 + 9 * Math.sin(a)]); }
      const open = topArc.concat(inner);
      const hood = topArc.concat([[71, top + 30], [62, top + 60], [42, top + 90], [15, top + 110], [0, top + 114], [-15, top + 110], [-42, top + 90], [-62, top + 60], [-71, top + 30]]);
      x.save(); x.globalAlpha = .28; x.fillStyle = '#1a1230'; x.beginPath(); x.ellipse(6, top + 86, 60, 38, 0, 0, 7); x.fill(); x.restore();
      _bpath(x, hood); const g = x.createLinearGradient(-70, top, 70, top + 110); g.addColorStop(0, lighter(ch.cloth, .12)); g.addColorStop(.6, ch.cloth); g.addColorStop(1, shade); x.fillStyle = g; x.fill();
      _bpath(x, open); x.fillStyle = lining; x.fill(); bInkOutline(x, open, 4, 1.1, INKC);
      bInkOutline(x, hood, 8, 1.1, INKC);
      inkLine(x, [[0, top + 18], [0, top + 112]], 3.5, INKC); dashed(x, [[-6, top + 24], [-6, top + 104]], lighter(shade, .35), 1.6, [5, 5]); dashed(x, [[6, top + 24], [6, top + 104]], lighter(shade, .35), 1.6, [5, 5]);
      dashed(x, [[-62, top + 12], [-58, top + 42], [-38, top + 80], [-12, top + 102]], lighter(ch.cloth, .35), 1.8); dashed(x, [[62, top + 12], [58, top + 42], [38, top + 80], [12, top + 102]], lighter(ch.cloth, .35), 1.8);
      for (const s of [-1, 1]) curve(x, [s * 52, top + 34], [s * 40, top + 60], [s * 18, top + 70], 2.4, INKC, .35);
    }
    arms(x, ch, p);
    const seed = p.seed || (ch.seed || 1); x.translate(p.headX || 0, -HR - 20 + br + (p.headY || 0)); x.rotate((p.tilt || 0) + (p.noTilt ? 0 : (_brnd(seed, 1) - .5) * .05));
    const rx = HR * 1.02, ry = HR * .95, hp = bHeadPts(rx, ry, seed, 1);
    x.save(); _bpath(x, hp); x.clip(); x.globalAlpha = .12; x.fillStyle = '#2a2466'; x.beginPath(); x.ellipse(0, ry * 1.05, rx * .8, ry * .35, 0, 0, 7); x.fill(); x.restore();
    if (ch.hair) { x.save(); _bpath(x, hp); x.clip(); x.fillStyle = ch.hair; x.beginPath(); x.moveTo(-rx - 6, ry * .25); x.quadraticCurveTo(-rx, -ry - 14, 0, -ry - 10); x.quadraticCurveTo(rx, -ry - 14, rx + 6, ry * .25); x.quadraticCurveTo(0, ry * .55, -rx - 6, ry * .25); x.fill(); x.restore(); bInkOutline(x, hp, 10, 1.1, INKC); x.save(); x.globalAlpha = .4; for (let i = -2; i <= 2; i++) inkLine(x, [[i * 18, -ry + 4], [i * 22, ry * .2]], 2.5, INKC); x.restore(); }
    x.restore();
  };

  G.hoodieDetailFront = function (x, ch, p) { if (!ch.hoodie) return; const INKC = ch.ink || BINK, shade = ch.shade || bShadeCloth(ch.cloth), br = Math.sin(p.breath || 0) * 3, top = -8 + br, str = ch.strings || '#f1ebdf';
    enter(x, p); torsoDetail(x, ch, p, false);
    const pk = [[-58, 128], [58, 128], [72, 196], [-72, 196]]; x.save(); _bpath(x, pk); x.fillStyle = shade; x.globalAlpha = .55; x.fill(); x.restore();
    for (const s of [-1, 1]) { x.save(); x.globalAlpha = .35; x.fillStyle = '#1a1230'; _bpath(x, [[s * 58, 128], [s * 72, 196], [s * 62, 196], [s * 50, 134]]); x.fill(); x.restore(); }
    inkLine(x, [[-72, 196], [-58, 128], [58, 128], [72, 196]], 6, INKC); dashed(x, [[-64, 192], [-52, 136], [52, 136], [64, 192]], lighter(shade, .4), 1.8, [5, 5]);
    inkLine(x, [[0, top + 34], [0, 124]], 3.5, INKC);
    if (ch.hoodie === 'down') { x.save(); _bpath(x, [[-56, top + 2], [-30, top - 6], [0, top - 8], [30, top - 6], [56, top + 2], [44, top + 12], [0, top + 22], [-44, top + 12]]); x.fillStyle = ch.lining || '#2a2840'; x.globalAlpha = .9; x.fill(); x.restore(); inkLine(x, [[-56, top + 2], [-28, top + 18], [0, top + 26], [28, top + 18], [56, top + 2]], 5, INKC); dashed(x, [[-48, top + 8], [0, top + 30], [48, top + 8]], lighter(ch.cloth, .35), 1.6, [5, 5]); }
    for (const s of [-1, 1]) { const ex = s * 20, ey = top + 24; x.fillStyle = '#c9ccd2'; x.beginPath(); x.arc(ex, ey, 5.5, 0, 7); x.fill(); x.lineWidth = 2.5; x.strokeStyle = INKC; x.stroke(); x.fillStyle = INKC; x.beginPath(); x.arc(ex, ey, 2, 0, 7); x.fill();
      inkLine(x, [[ex, ey + 2], [s * 26, top + 60], [s * 27, top + 88]], 5, str); x.fillStyle = '#b9bcc4'; x.fillRect(s * 27 - 3.5, top + 86, 7, 12); x.lineWidth = 2; x.strokeStyle = INKC; x.strokeRect(s * 27 - 3.5, top + 86, 7, 12); }
    arms(x, ch, p); x.restore();
  };
})(typeof window !== 'undefined' ? window : globalThis);
