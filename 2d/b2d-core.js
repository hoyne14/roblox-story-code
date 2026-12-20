// ===== b2d-core.js: detailed 2D (vector) backgrounds for the Bridge / người-que-vip canvas engine. =====
// Everything is drawn with canvas paths, so it stays sharp at any zoom. Ink and fills follow the Bridge look
// (plum ink BINK, thick on the shadow side, flat colours, violet-blue shadows) and reuse bridgestyle.js
// (inkPoly / inkRect / inkLine). Load order: core.js, chars.js, bridgestyle.js, then b2d-core.js, b2d-cars.js,
// b2d-city.js, b2d-sports.js, b2d-scenes.js, then film.js.
// World units = engine px. Floor line (stage) GY = 930. A 1.7 m adult (s 0.66) is ~460 px tall, so 1 m ≈ 270 px.
// Light: B2D.setLight('day' | 'golden' | 'night'). Night darkens everything drawn between B2D.begin/B2D.end
// with a multiply tint, then redraws the registered glows (lit windows, lamps, neon) on top.
var B2D = (function () {
  const B = {};
  B.GY = 930; B.light = 'day';
  B.LIGHTS = {
    day:    { sky: ['#3e7fd2', '#b8d0ec'], tint: null, shadow: 'rgba(76,74,130,0.28)', sun: true },
    golden: { sky: ['#6f6aa8', '#ffc47c', '#ffdca8'], tint: ['#ffc89a', 0.32], shadow: 'rgba(68,67,128,0.34)', sun: true },
    night:  { sky: ['#0b1436', '#2c3a78'], tint: ['#2a3474', 0.7], shadow: 'rgba(10,12,40,0.3)', sun: false },
  };
  B.setLight = (n) => { B.light = B.LIGHTS[n] ? n : 'day'; };
  B.L = () => B.LIGHTS[B.light];
  B.night = () => B.light === 'night';

  // ---------- colour ----------
  const hx = (c) => { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const toHex = (a) => '#' + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  B.shade = (c, k) => toHex(hx(c).map((v) => v * k));
  B.mix = (a, b, t) => { const A = hx(a), C = hx(b); return toHex(A.map((v, i) => v + (C[i] - v) * t)); };
  B.dark = (c) => B.mix(B.shade(c, 0.78), '#3a3470', 0.18);     // shadow side of a colour: darker + violet, never brown

  // ---------- seeded random ----------
  B.rng = (seed) => { let s = (Math.abs(Math.floor(seed)) % 2147483646) + 1; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };

  // ---------- ink shapes (wrapping bridgestyle.js) ----------
  B.ink = () => (typeof BINK !== 'undefined' ? BINK : '#241726');
  B.rect = (x, X, Y, w, h, fill, lw = 4) => inkRect(x, X, Y, w, h, fill, lw);
  B.poly = (x, pts, fill, lw = 4) => inkPoly(x, pts, fill, lw);
  B.line = (x, pts, w = 3, c) => inkLine(x, pts, w, c || B.ink());
  B.rrect = (x, X, Y, w, h, r, fill, lw = 4) => { x.beginPath(); x.roundRect(X, Y, w, h, r); x.fillStyle = fill; x.fill(); if (lw) { x.lineWidth = lw; x.strokeStyle = B.ink(); x.lineJoin = 'round'; x.stroke(); } };
  B.circle = (x, cx, cy, r, fill, lw = 3) => { x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); if (fill) { x.fillStyle = fill; x.fill(); } if (lw) { x.lineWidth = lw; x.strokeStyle = B.ink(); x.stroke(); } };
  B.ellipse = (x, cx, cy, rx, ry, fill, lw = 3, rot = 0) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2); if (fill) { x.fillStyle = fill; x.fill(); } if (lw) { x.lineWidth = lw; x.strokeStyle = B.ink(); x.stroke(); } };
  /** translucent fill, no ink (shading, shadows, reflections) */
  B.soft = (x, pts, c, a = 1) => { x.save(); x.globalAlpha *= a; x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.closePath(); x.fillStyle = c; x.fill(); x.restore(); };
  B.softRect = (x, X, Y, w, h, c, a = 1) => B.soft(x, [[X, Y], [X + w, Y], [X + w, Y + h], [X, Y + h]], c, a);
  /** wobbly organic blob (foliage, clouds, bushes) */
  B.blob = (x, cx, cy, rx, ry, fill, lw = 4, seed = 1, n = 22, wob = 0.14) => { const R = B.rng(seed), pts = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, k = 1 + (R() - 0.5) * wob; pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); } if (lw) B.poly(x, pts, fill, lw); else B.soft(x, pts, fill, 1); return pts; };
  /** sign text, auto-fit to width */
  B.text = (x, txt, cx, cy, maxW, size, col = '#ffffff', o = {}) => { x.save(); let fs = size; const fam = o.font || 'Arial, Helvetica, sans-serif', wt = o.weight || 'bold';
    x.font = `${wt} ${fs}px ${fam}`; while (x.measureText(txt).width > maxW && fs > 6) { fs -= 1; x.font = `${wt} ${fs}px ${fam}`; }
    x.textAlign = o.align || 'center'; x.textBaseline = 'middle'; if (o.stroke) { x.lineWidth = o.stroke; x.strokeStyle = o.strokeCol || B.ink(); x.lineJoin = 'round'; x.strokeText(txt, cx, cy); } x.fillStyle = col; x.fillText(txt, cx, cy); x.restore(); };
  /** ground contact / cast shadow (soft ellipse, sun to the upper left -> shadow leans right) */
  B.shadow = (x, cx, cy, w, h = 10, lean = 0.35) => { x.save(); x.fillStyle = B.L().shadow; x.beginPath(); x.ellipse(cx + w * lean * 0.3, cy, w * 0.55, h, 0, 0, Math.PI * 2); x.fill(); x.restore(); };

  // ---------- light pass ----------
  let glows = [];
  B.begin = () => { glows = []; };
  /** register something that lights up at night (drawn after the tint). day: also drawn unless o.nightOnly */
  B.glow = (f) => { glows.push(f); };
  /** tint the region (world rect) for the current light, then draw the glows */
  B.end = (x, X0 = -5000, Y0 = -3000, X1 = 12000, Y1 = 3000) => {
    const t = B.L().tint; if (t) { x.save(); x.globalCompositeOperation = 'multiply'; x.globalAlpha = t[1]; x.fillStyle = t[0]; x.fillRect(X0, Y0, X1 - X0, Y1 - Y0); x.restore(); }
    for (const g of glows) { x.save(); g(x); x.restore(); } glows = [];
  };
  /** soft light halo (night lamps, neon). drawn with 'lighter' */
  B.halo = (x, cx, cy, r, col = '255,210,140', a = 0.5) => { x.save(); x.globalCompositeOperation = 'lighter'; const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(cx - r, cy - r, 2 * r, 2 * r); x.restore(); };
  /** light pool on the ground (trapezoid fade) */
  B.pool = (x, cx, top, bottom, w0, w1, col = '255,214,150', a = 0.35) => { x.save(); x.globalCompositeOperation = 'lighter'; const g = x.createLinearGradient(0, top, 0, bottom); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.beginPath(); x.moveTo(cx - w0 / 2, top); x.lineTo(cx + w0 / 2, top); x.lineTo(cx + w1 / 2, bottom); x.lineTo(cx - w1 / 2, bottom); x.closePath(); x.fill(); x.restore(); };

  /** darken an already-drawn layer (e.g. the people layer) to match the light; only touches drawn pixels */
  B.tintLayer = (x, k = 1) => { const t = B.L().tint; if (!t) return; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = t[1] * 0.55 * k; x.fillStyle = t[0]; x.fillRect(0, 0, x.canvas.width, x.canvas.height); x.restore(); };
  /** floodlight wash over an area at night (stadiums, courts) */
  B.flood = (x, pts, a = 0.32, col = '#fff6e0') => { if (!B.night()) return; B.glow((g) => { g.save(); g.globalCompositeOperation = 'soft-light'; B.soft(g, pts, col, 0.7); g.restore(); g.save(); g.globalCompositeOperation = 'lighter'; B.soft(g, pts, '#2a2818', a * 0.5); g.restore(); }); };
  // ---------- sky ----------
  B.sky = (x, X0, X1, Y0, Y1, seed = 3) => { const L = B.L(), g = x.createLinearGradient(0, Y0, 0, Y1); g.addColorStop(0, L.sky[0]); g.addColorStop(L.sky[2] ? 0.7 : 1, L.sky[1]); if (L.sky[2]) g.addColorStop(1, L.sky[2]); x.fillStyle = g; x.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
    const R = B.rng(seed);
    if (B.night()) { for (let i = 0; i < (X1 - X0) / 9; i++) { x.fillStyle = `rgba(255,255,255,${0.3 + R() * 0.6})`; const sx = X0 + R() * (X1 - X0), sy = Y0 + R() * (Y1 - Y0) * 0.6, r = 0.8 + R() * 1.6; x.beginPath(); x.arc(sx, sy, r, 0, 7); x.fill(); }
      const mx = X0 + (X1 - X0) * 0.72, my = Y0 + 150; B.halo(x, mx, my, 160, '200,215,255', 0.35); B.circle(x, mx, my, 46, '#f4f0d8', 3); B.circle(x, mx - 14, my - 8, 9, '#e2dcc0', 0); B.circle(x, mx + 12, my + 14, 6, '#e2dcc0', 0); return; }
    const cc = B.light === 'golden' ? ['#ffe2cc', '#e8b8b0'] : ['#ffffff', '#cfdcf2'];
    for (let i = 0; i < (X1 - X0) / 600; i++) { const cx = X0 + R() * (X1 - X0), cy = Y0 + 80 + R() * (Y1 - Y0) * 0.35, s = 0.5 + R() * 0.7;
      for (const [dx, dy, rx, ry] of [[-60, 10, 55, 38], [-10, -12, 62, 48], [50, 4, 58, 40], [100, 16, 40, 28], [-100, 22, 38, 26]]) B.blob(x, cx + dx * s, cy + dy * s, rx * s, ry * s, cc[0], 0, i * 9 + dx, 18, 0.05);
      B.soft(x, [[cx - 130 * s, cy + 30 * s], [cx + 130 * s, cy + 30 * s], [cx + 110 * s, cy + 44 * s], [cx - 110 * s, cy + 44 * s]], cc[1], 0.9); }
  };

  // ---------- offscreen cache (keeps long scenes fast; scale 2 = sharp up to 2x zoom) ----------
  const cache = new Map();
  B.makeCanvas = (w, h) => { if (typeof document !== 'undefined') { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; } return B.nodeCanvas(w, h); };
  /** draw(fn) into a cached bitmap covering world rect [X0,Y0,X1,Y1] at `scale`, then blit into x. key must include anything that changes the picture. */
  B.cached = (x, key, X0, Y0, X1, Y1, scale, fn) => { const k = key + '|' + B.light + '|' + scale; let c = cache.get(k);
    if (!c) { c = B.makeCanvas(Math.ceil((X1 - X0) * scale), Math.ceil((Y1 - Y0) * scale)); const cx = c.getContext('2d'); cx.setTransform(scale, 0, 0, scale, -X0 * scale, -Y0 * scale); fn(cx); cache.set(k, c); }
    x.drawImage(c, X0, Y0, X1 - X0, Y1 - Y0); };
  B.clearCache = () => cache.clear();
  return B;
})();
if (typeof module !== 'undefined') module.exports = B2D;
