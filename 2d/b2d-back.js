// ===== b2d-back.js: Bridge stickman seen from BEHIND (for over-the-shoulder / back shots). =====
// drawPersonBridgeBack(x, ch, p): same pose object as drawPersonBridge (x, y, s, breath, hands, feet, bend, tilt, seed),
// face is ignored (the head is turned away). Draws: legs, back of the torso with spine seam and shoulder seams,
// folded hood lying on the upper back (ch.hoodie), back of the head with a soft nape shadow, optional hair (ch.hair).
// Load after bridgestyle.js. With actor(): pass {draw: drawPersonBridgeBack} is not supported by the engine, so call it
// directly on a layer and use report() yourself if you need the audit.
function drawPersonBridgeBack(x, ch, p) {
  const INKC = ch.ink || BINK, shade = ch.shade || bShadeCloth(ch.cloth), br = Math.sin(p.breath || 0) * 3, top = -8 + br, TH = BRIDGE_TH, HR = BRIDGE_HR;
  const q = Object.assign({}, p, { noFace: true, face: 1, showH: {} });
  drawPersonBridge(x, Object.assign({}, ch, { hair: null }), q); p._h = q._h; p._e = q._e;
  x.save(); x.translate(p.x, p.y); x.scale(p.s, p.s); if (p.bend) { x.translate(0, TH - 14); x.rotate(p.bend); x.translate(0, -(TH - 14)); }
  // back seams: spine + shoulder blades, rib cuff
  inkLine(x, [[0, top + 40], [0, TH - 30]], 3.5, INKC);
  for (const s of [-1, 1]) inkLine(x, [[s * 30, top + 22], [s * 62, top + 46], [s * 70, top + 70]], 3, INKC);
  x.save(); x.globalAlpha = 0.35; for (let i = 0; i < 9; i++) inkLine(x, [[-60 + i * 15, TH - 28], [-60 + i * 15, TH - 12]], 2.5, INKC); x.restore();
  // folded hood on the upper back (only for hoodies)
  if (ch.hoodie) { const hd = [[-62, top + 4], [62, top + 4], [52, top + 52], [20, top + 92], [-20, top + 92], [-52, top + 52]];
    _bpath(x, hd); const g = x.createLinearGradient(0, top, 0, top + 92); g.addColorStop(0, shade); g.addColorStop(1, ch.cloth); x.fillStyle = g; x.fill(); bInkOutline(x, hd, 7, 1.1, INKC);
    inkLine(x, [[-34, top + 12], [0, top + 60], [34, top + 12]], 4, INKC); x.save(); x.globalAlpha = .3; _bpath(x, [[-30, top + 14], [30, top + 14], [0, top + 52]]); x.fillStyle = '#1a1230'; x.fill(); x.restore(); }
  // back of the head: nape shadow + optional hair
  const seed = p.seed || (ch.seed || 1); x.translate(p.headX || 0, -HR - 20 + br + (p.headY || 0)); x.rotate((p.tilt || 0) + (p.noTilt ? 0 : (_brnd(seed, 1) - .5) * .05));
  const rx = HR * 1.02, ry = HR * .95, hp = bHeadPts(rx, ry, seed, 1);
  x.save(); _bpath(x, hp); x.clip(); x.globalAlpha = .12; x.fillStyle = '#2a2466'; x.beginPath(); x.ellipse(0, ry * 1.05, rx * .8, ry * .35, 0, 0, 7); x.fill(); x.restore();
  if (ch.hair) { x.save(); _bpath(x, hp); x.clip(); x.fillStyle = ch.hair; x.beginPath(); x.moveTo(-rx - 6, ry * .25); x.quadraticCurveTo(-rx, -ry - 14, 0, -ry - 10); x.quadraticCurveTo(rx, -ry - 14, rx + 6, ry * .25); x.quadraticCurveTo(0, ry * .55, -rx - 6, ry * .25); x.fill(); x.restore(); bInkOutline(x, hp, 10, 1.1, INKC); x.save(); x.globalAlpha = .4; for (let i = -2; i <= 2; i++) inkLine(x, [[i * 18, -ry + 4], [i * 22, ry * .2]], 2.5, INKC); x.restore(); }
  x.restore();
}
