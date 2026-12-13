// rbx.js - blocky R6 story engine drawn with three.js (runs in headless Chrome).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { OBB } from 'three/addons/math/OBB.js';
export { THREE };

// ---------------------------------------------------------------- helpers
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = {
  lin: t => t, out: t => 1 - Math.pow(1 - t, 3), in: t => t * t * t,
  io: t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  back: t => { const c = 2.2; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
};
const hash = n => { const s = Math.sin(n * 127.1 + 11.3) * 43758.5453; return s - Math.floor(s); };
export const noise = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u) * 2 - 1; };
export function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const strHash = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const V = a => (a instanceof THREE.Vector3 ? a.clone() : new THREE.Vector3(a[0], a[1], a[2]));
const mix = (a, b, t) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], t)) : lerp(a, b, t));

// keys = [[t, value], ...] (sorted). Holds each value; moves to the next over `dur` with easing `e`.
export function stepTrack(keys, t, dur = .22, e = ease.back, blend = mix) {
  if (!keys || !keys.length) return undefined;
  let i = 0; while (i + 1 < keys.length && keys[i + 1][0] <= t) i++;
  if (t < keys[0][0] || i === 0 && keys.length === 1) return keys[0][1];
  if (i === 0) return keys[0][1];
  const k = clamp((t - keys[i][0]) / dur);
  return blend(keys[i - 1][1], keys[i][1], e(k));
}
// keys = [[t, value], ...] smooth interpolation between keys (paths).
export function pathTrack(keys, t, e = ease.io) {
  if (!keys || !keys.length) return undefined;
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i + 1 < keys.length; i++) {
    const [ta, va] = keys[i], [tb, vb] = keys[i + 1];
    if (t <= tb) return mix(va, vb, e(clamp((t - ta) / Math.max(1e-4, tb - ta))));
  }
  return keys[keys.length - 1][1];
}

// ---------------------------------------------------------------- materials & textures
const matCache = new Map();
export function mat(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (!o.map && matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? .55, metalness: o.metal ?? 0,
    emissive: o.emissive ?? 0x000000, emissiveIntensity: o.glow ?? 1, map: o.map ?? null,
    transparent: !!o.opacity && o.opacity < 1, opacity: o.opacity ?? 1, side: o.side ?? THREE.FrontSide });
  if (!o.map) matCache.set(key, m);
  return m;
}
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}
const FONT = '"Montserrat", "Arial Black", sans-serif';
function fitText(g, text, maxW, size, weight = 900) {
  let s = size; g.font = `${weight} ${s}px ${FONT}`;
  while (g.measureText(text).width > maxW && s > 8) { s -= 2; g.font = `${weight} ${s}px ${FONT}`; }
  return s;
}
const STYLES = {
  sign:    { bg: '#2f7d32', fg: '#ffffff', accent: '#ffffff' },
  poster:  { bg: '#ffd54a', fg: '#1d1d1d', accent: '#e53935' },
  chalk:   { bg: '#24463a', fg: '#f3f3e8', accent: '#8b5a2b' },
  screen:  { bg: '#0d1b2a', fg: '#7fe7ff', accent: '#ff4d6d' },
  banner:  { bg: '#e53935', fg: '#ffffff', accent: '#ffd54a' },
  paper:   { bg: '#fbf6e9', fg: '#2a2a2a', accent: '#c62828' },
  neon:    { bg: '#140a24', fg: '#ff4fd8', accent: '#44f1ff' },
  warning: { bg: '#ffcc00', fg: '#111111', accent: '#111111' },
};
// "HEADLINE|smaller line" -> texture
export function textTex(text, style = 'sign', aspect = 16 / 9, o = {}) {
  const st = { ...STYLES[style] || STYLES.sign, ...o };
  const w = 1024, h = Math.round(1024 / aspect);
  return canvasTex(w, h, (g) => {
    g.fillStyle = st.bg; g.fillRect(0, 0, w, h);
    const b = Math.max(10, h * .05);
    if (style === 'warning') { for (let x = -h; x < w; x += 80) { g.fillStyle = '#111'; g.beginPath(); g.moveTo(x, h); g.lineTo(x + 40, h); g.lineTo(x + 40 + 30, h - 30); g.lineTo(x + 30, h - 30); g.fill(); } }
    g.lineWidth = b * .5; g.strokeStyle = st.accent; g.strokeRect(b, b, w - 2 * b, h - 2 * b);
    if (style === 'chalk') { g.fillStyle = st.accent; g.fillRect(0, h - b * 1.4, w, b * 1.4); }
    const [head, sub] = String(text).split('|');
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = st.fg;
    if (style === 'neon') { g.shadowColor = st.fg; g.shadowBlur = 30; }
    const hs = fitText(g, head, w * .86, sub ? h * .34 : h * .46, style === 'chalk' ? 700 : 900);
    g.fillText(head, w / 2, sub ? h * .4 : h / 2);
    if (sub) { g.fillStyle = style === 'neon' ? st.accent : st.fg; fitText(g, sub, w * .84, hs * .5, 700); g.fillText(sub, w / 2, h * .72); }
  });
}

// ---------------------------------------------------------------- faces (decals drawn on canvas)
const faceCache = new Map();
function faceTex(style, expr, open, blink, lookX, extras, beardColor) {
  const key = [style, expr, open, blink, lookX.toFixed(1), extras.join(','), beardColor].join('|');
  if (faceCache.has(key)) return faceCache.get(key);
  const tex = canvasTex(256, 256, (g) => drawFace(g, style, expr, open, blink, lookX, extras, beardColor));
  faceCache.set(key, tex); return tex;
}
function drawFace(g, style, expr, open, blink, lookX, extras, beardColor) {
  const ink = '#1b1b1b'; g.translate(128, 140); g.scale(1.18, 1.18); g.translate(-128, -140);
  g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = ink; g.fillStyle = ink;
  const EY = 118, EX = 52, girl = style === 'girl', vill = style === 'villain';
  const E = { // eye kind, brow tilt (+ = angry), brow lift, mouth kind
    neutral: ['oval', 0, 0, 'smile'], happy: ['oval', 0, 4, 'grin'], laugh: ['arc', 0, 6, 'laugh'],
    shock: ['wide', 0, 14, 'o'], scared: ['wide', -.5, 10, 'wobble'], scream: ['wide', -.3, 16, 'scream'],
    angry: ['oval', .6, -4, 'frown'], sad: ['oval', -.55, 2, 'frown'], cry: ['shut', -.55, 2, 'wail'],
    smug: ['half', .15, 0, 'smirk'], squint: ['line', .2, -2, 'flat'], think: ['side', -.2, 8, 'side'],
    love: ['heart', 0, 4, 'grin'], dizzy: ['spiral', 0, 4, 'wobble'], wink: ['wink', 0, 4, 'grin'],
  }[expr] || ['oval', 0, 0, 'smile'];
  let [eye, tilt, lift, mouth] = E;
  if (vill && expr === 'neutral') { tilt = .5; mouth = 'smirk'; }
  if (blink && !['arc', 'shut', 'line', 'spiral', 'heart'].includes(eye)) eye = 'blink';
  const lx = lookX * 9;
  for (const s of [-1, 1]) {
    const x = 128 + s * EX;
    g.save();
    if (eye === 'oval') { g.beginPath(); g.ellipse(x + lx, EY, 13, 21, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x + lx - 4, EY - 8, 4.5, 6, 0, 0, 7); g.fill(); }
    else if (eye === 'wide') { g.fillStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.ellipse(x, EY - 2, 23, 28, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = ink; g.beginPath(); g.arc(x + lx, EY, 7, 0, 7); g.fill(); }
    else if (eye === 'half') { g.beginPath(); g.ellipse(x + lx, EY + 4, 14, 14, 0, 0, Math.PI); g.fill(); g.lineWidth = 6; g.beginPath(); g.moveTo(x - 17, EY + 2); g.lineTo(x + 17, EY + 2); g.stroke(); }
    else if (eye === 'arc') { g.lineWidth = 8; g.beginPath(); g.arc(x, EY + 8, 15, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    else if (eye === 'shut') { g.lineWidth = 7; g.beginPath(); g.arc(x, EY - 6, 15, Math.PI * .15, Math.PI * .85); g.stroke(); g.fillStyle = '#5ab4ff'; g.fillRect(x - 6, EY + 10, 12, 70); }
    else if (eye === 'line' || eye === 'blink') { g.lineWidth = 7; g.beginPath(); g.moveTo(x - 15, EY + 4); g.lineTo(x + 15, EY + 4); g.stroke(); }
    else if (eye === 'side') { g.beginPath(); g.ellipse(x + 9, EY, 12, 19, 0, 0, 7); g.fill(); }
    else if (eye === 'heart') { g.fillStyle = '#e8243c'; g.beginPath(); g.moveTo(x, EY + 18); g.bezierCurveTo(x - 30, EY - 4, x - 12, EY - 26, x, EY - 8); g.bezierCurveTo(x + 12, EY - 26, x + 30, EY - 4, x, EY + 18); g.fill(); }
    else if (eye === 'spiral') { g.lineWidth = 4; g.beginPath(); for (let a = 0; a < 14; a += .3) g.lineTo(x + Math.cos(a) * a * 1.5, EY + Math.sin(a) * a * 1.5); g.stroke(); }
    else if (eye === 'wink') { if (s < 0) { g.beginPath(); g.ellipse(x, EY, 13, 21, 0, 0, 7); g.fill(); } else { g.lineWidth = 7; g.beginPath(); g.arc(x, EY + 8, 14, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } }
    if (girl && ['oval', 'wide', 'half', 'blink', 'side'].includes(eye)) { g.lineWidth = 4; g.strokeStyle = ink; for (const k of [0, 1]) { g.beginPath(); g.moveTo(x + s * (8 + k * 7), EY - 18 + k * 4); g.lineTo(x + s * (16 + k * 9), EY - 27 + k * 3); g.stroke(); } }
    g.restore();
    if (style !== 'plain') { // brows: inner end moves down when tilt > 0 (angry)
      const by = EY - 40 - lift; g.lineWidth = vill ? 10 : 8;
      g.beginPath(); g.moveTo(x - s * 20, by + tilt * 16); g.lineTo(x + s * 20, by - tilt * 4); g.stroke();
    }
  }
  if (girl) { g.fillStyle = 'rgba(255,120,140,.45)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(128 + s * 70, 160, 16, 9, 0, 0, 7); g.fill(); } }
  // mouth
  g.fillStyle = ink; g.strokeStyle = ink; g.lineWidth = 7; const my = 182;
  const openShape = (w, h) => { g.beginPath(); g.ellipse(128, my, w, h, 0, 0, 7); g.fill(); g.fillStyle = '#e0505a'; g.beginPath(); g.ellipse(128, my + h * .45, w * .6, h * .4, 0, 0, 7); g.fill(); g.fillStyle = ink; };
  if (open && !['o', 'scream', 'wail', 'laugh'].includes(mouth)) { if (mouth === 'frown' || mouth === 'wobble') openShape(20, 14); else { g.beginPath(); g.moveTo(96, my - 8); g.quadraticCurveTo(128, my + 40, 160, my - 8); g.closePath(); g.fill(); } }
  else if (mouth === 'smile') { g.beginPath(); g.arc(128, my - 22, 30, Math.PI * .22, Math.PI * .78); g.stroke(); }
  else if (mouth === 'grin') { g.beginPath(); g.moveTo(90, my - 10); g.quadraticCurveTo(128, my + 34, 166, my - 10); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.fillRect(100, my - 9, 56, 8); g.fillStyle = ink; }
  else if (mouth === 'laugh') { g.beginPath(); g.moveTo(88, my - 14); g.quadraticCurveTo(128, my + 52, 168, my - 14); g.closePath(); g.fill(); g.fillStyle = '#e0505a'; g.beginPath(); g.ellipse(128, my + 14, 20, 10, 0, 0, 7); g.fill(); }
  else if (mouth === 'o') openShape(15, open ? 24 : 18);
  else if (mouth === 'scream') openShape(28, open ? 36 : 30);
  else if (mouth === 'wail') openShape(30, 22);
  else if (mouth === 'frown') { g.beginPath(); g.arc(128, my + 26, 26, Math.PI * 1.22, Math.PI * 1.78); g.stroke(); }
  else if (mouth === 'wobble') { g.lineWidth = 6; g.beginPath(); for (let x = 98; x <= 158; x += 3) g.lineTo(x, my + Math.sin((x - 98) / 7) * 5); g.stroke(); }
  else if (mouth === 'smirk') { g.beginPath(); g.moveTo(104, my); g.quadraticCurveTo(140, my + 6, 160, my - 14); g.stroke(); }
  else if (mouth === 'flat') { g.beginPath(); g.moveTo(108, my); g.lineTo(148, my); g.stroke(); }
  else if (mouth === 'side') { g.beginPath(); g.moveTo(120, my + 2); g.quadraticCurveTo(140, my - 2, 158, my - 8); g.stroke(); }
  if (style === 'mustache' || extras.includes('beard')) { g.fillStyle = beardColor; g.beginPath(); g.ellipse(108, my - 20, 24, 10, .2, 0, 7); g.ellipse(148, my - 20, 24, 10, -.2, 0, 7); g.fill(); }
  if (extras.includes('beard')) { g.fillStyle = beardColor; g.beginPath(); g.moveTo(50, 150); g.quadraticCurveTo(128, 300, 206, 150); g.lineTo(206, 170); g.quadraticCurveTo(128, 210, 50, 170); g.fill(); }
  if (extras.includes('glasses')) { g.strokeStyle = '#222'; g.lineWidth = 7; for (const s of [-1, 1]) { g.beginPath(); g.roundRect(128 + s * EX - 30, EY - 28, 60, 52, 12); g.stroke(); } g.beginPath(); g.moveTo(106, EY - 6); g.lineTo(150, EY - 6); g.stroke(); }
}

// ---------------------------------------------------------------- characters (R6)
const RB = (w, h, d, r = .08) => new RoundedBoxGeometry(w, h, d, 2, r);
const mesh = (geo, m, shadow = true) => { const o = new THREE.Mesh(geo, m); o.castShadow = shadow; o.receiveShadow = true; return o; };
function patternTex(base, kind, c2, front, spec) {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    if (kind === 'stripes') { g.fillStyle = c2 || '#fff'; for (let y = 0; y < h; y += 64) g.fillRect(0, y, w, 30); }
    if (kind === 'checker') { g.fillStyle = c2 || '#fff'; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if ((x + y) % 2) g.fillRect(x * 64, y * 64, 64, 64); }
    if (!front) return;
    if (spec.vneck) { g.fillStyle = spec.vneck; g.beginPath(); g.moveTo(80, 0); g.lineTo(128, 70); g.lineTo(176, 0); g.fill(); }
    if (spec.bolt) { g.fillStyle = spec.bolt; g.beginPath(); [[140, 40], [92, 132], [124, 132], [104, 220], [168, 112], [134, 112], [160, 40]].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); }
    if (spec.logo) { g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; fitText(g, spec.logo, 200, 90); g.fillText(spec.logo, 128, 128); }
  });
}
export const POSES = {
  idle: {}, stand: {},
  shock: { aL: [-.35, 2.2], aR: [-.35, -2.2], head: [-.18, 0, 0], lean: -.08 },
  hands_head: { aL: [-2.55, .75], aR: [-2.55, -.75], head: [.05, 0, 0] },
  hands_face: { aL: [-2.15, .42], aR: [-2.15, -.42], head: [.12, 0, 0] },
  point: { aR: [-1.57, -.05], head: [0, -.1, 0] }, point_l: { aL: [-1.57, .05], head: [0, .1, 0] },
  point_up: { aR: [-2.9, -.15] },
  shrug: { aL: [-.5, .65], aR: [-.5, -.65], head: [0, 0, .18] },
  recoil: { aL: [-.95, .55], aR: [-.95, -.55], lean: -.24, head: [-.2, 0, 0] },
  lean: { lean: .26, aL: [-.25, .1], aR: [-.25, -.1] },
  slump: { lean: .32, head: [.42, 0, 0], aL: [.12, .05], aR: [.12, -.05] },
  think: { aR: [-2.35, -.35], aL: [-.6, -.45], head: [-.1, 0, .14] },
  cross: { aL: [-1.25, -.75], aR: [-1.25, .75] },
  reach: { aL: [-1.45, .12], aR: [-1.45, -.12], lean: .14 },
  push: { aL: [-1.55, -.05], aR: [-1.55, .05], lean: .25, lL: [.35], lR: [-.45] },
  hold: { aL: [-1.05, -.25], aR: [-1.05, .25] },
  cheer: { aL: [-.1, 2.75], aR: [-.1, -2.75], head: [-.15, 0, 0] },
  fists: { aL: [-1.4, .3], aR: [-1.1, -.25], lean: .12 },
  facepalm: { aR: [-2.35, -.1], head: [.3, 0, 0], lean: .1 },
  brace: { aL: [-1.95, -.35], aR: [-1.95, .35], lean: -.1, head: [.15, 0, 0] },
  float: { aL: [-.15, 1.25], aR: [-.15, -1.25], lL: [.35], lR: [-.2] },
  sit: { lL: [-1.57], lR: [-1.57], aL: [-.5, .05], aR: [-.5, -.05] },
  lie: { aL: [0, .1], aR: [0, -.1] },
  // cyclic (animated in Char.update)
  run: { lean: .2 }, walk: {}, wave: { aR: [0, -2.6] }, panic: { aL: [-.3, 2.5], aR: [-.3, -2.5] }, dance: {}, wiggle: {},
};
const CYCLIC = new Set(['run', 'walk', 'wave', 'panic', 'dance', 'wiggle']);
const poseVec = (p) => { const P = POSES[p] || {}; return [...(P.aL || [0, .07]), ...(P.aR || [0, -.07]), ...(P.lL || [0]), ...(P.lR || [0]), P.lean || 0, ...(P.head || [0, 0, 0])]; };

export class Char {
  constructor(S, spec = {}) {
    this.S = S; this.spec = spec = { skin: '#f1d7b5', shirt: '#4f8fe0', pants: '#2f4a7a', hair: 'short', hair_color: '#3b2a1e', face: 'kid', sleeves: 'short', extras: [], ...spec };
    this.seed = strHash(spec.name || Math.random());
    const root = this.root = new THREE.Group(); const body = this.body = new THREE.Group(); root.add(body);
    const skin = mat(spec.skin), shirtC = spec.shirt, pantsC = spec.pants;
    const shirtM = spec.shirt_kind ? mat('#ffffff', { map: patternTex(shirtC, spec.shirt_kind, spec.shirt_c2, false, spec) }) : mat(shirtC);
    const front = (spec.vneck || spec.bolt || spec.logo || spec.shirt_kind) ? mat('#ffffff', { map: patternTex(shirtC, spec.shirt_kind, spec.shirt_c2, true, spec) }) : shirtM;
    const pantsM = spec.pants_kind ? mat('#ffffff', { map: patternTex(pantsC, spec.pants_kind, spec.pants_c2, false, spec) }) : mat(pantsC);
    // torso pivot at hip height (y=2)
    const torso = this.torso = new THREE.Group(); torso.position.y = 2; body.add(torso);
    const tm = mesh(new THREE.BoxGeometry(2, 2, 1), [shirtM, shirtM, shirtM, shirtM, front, shirtM]); tm.position.y = 1; torso.add(tm);
    const neck = this.neck = new THREE.Group(); neck.position.y = 2; torso.add(neck);
    const head = this.head = mesh(RB(1.25, 1.2, 1.25, .16), skin); head.position.y = .62; neck.add(head);
    this.face = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 1.02), new THREE.MeshStandardMaterial({ transparent: true, roughness: .6, polygonOffset: true, polygonOffsetFactor: -2 }));
    this.face.position.set(0, -.02, .628); head.add(this.face);
    buildHair(head, spec);
    if (spec.extras.includes('collar') || spec.extras.some(e => String(e).startsWith('collar:'))) { const c = (spec.extras.find(e => String(e).startsWith('collar:')) || 'collar:#ffffff').split(':')[1]; const co = mesh(new THREE.BoxGeometry(1.5, .18, 1.1), mat(c)); co.position.y = 2.02; torso.add(co); }
    const bp = spec.extras.find(e => String(e).startsWith('backpack'));
    if (bp) { const b = mesh(RB(1.5, 1.6, .6, .12), mat(spec.backpack_color || '#d84a3a')); b.position.set(0, 1.05, -.8); torso.add(b); const txt = bp.split(':')[1]; if (txt) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .6), mat('#fff', { map: textTex(txt, 'banner', 2) })); p.position.set(0, 1.05, -1.13); p.rotation.y = Math.PI; torso.add(p); } }
    const limb = (x, y, parent, upper, lower) => {
      const piv = new THREE.Group(); piv.position.set(x, y, 0); parent.add(piv);
      const a = mesh(RB(.98, 1.0, .98, .06), upper); a.position.y = -.5; piv.add(a);
      const b = mesh(RB(.98, 1.0, .98, .06), lower); b.position.y = -1.5; piv.add(b); return piv;
    };
    const sleeve = spec.sleeves === 'long' ? shirtM : skin;
    this.aL = limb(1.5, 1.95, torso, shirtM, sleeve); this.aR = limb(-1.5, 1.95, torso, shirtM, sleeve);
    this.aL.children.forEach(c => c.position.y += .05); this.aR.children.forEach(c => c.position.y += .05);
    this.lL = limb(.5, 2, body, pantsM, pantsM); this.lR = limb(-.5, 2, body, pantsM, pantsM);
    const shoe = mat(spec.shoes || '#2a2a2a'); for (const l of [this.lL, this.lR]) { const s = mesh(RB(1.0, .28, 1.08, .06), shoe); s.position.set(0, -1.86, .04); l.add(s); }
    root.scale.setScalar(spec.scale || 1);
    this.poses = [[0, 'idle']]; this.faces = [[0, spec.expr || 'neutral']]; this.moves = null; this.lifts = null; this.turns = null;
    this.looks = null; this.talks = []; this.blinkOff = hash(this.seed) * 3; this.extraUpdate = [];
    S.scene.add(root); S.chars.push(this);
  }
  at(x, z, ry = 0, y = 0) { this.root.position.set(x, y, z); this.root.rotation.y = ry; return this; }
  // [[t,'pose'],...] pose pops with overshoot
  do(keys) { this.poses = typeof keys === 'string' ? [[0, keys]] : keys; return this; }
  expr(keys) { this.faces = typeof keys === 'string' ? [[0, keys]] : keys; return this; }
  move(keys) { this.moves = keys; return this; }       // [[t, x, z], ...] smooth path
  turn(keys) { this.turns = keys; return this; }       // [[t, ry], ...] pops
  lift(keys) { this.lifts = keys; return this; }       // [[t, y], ...] smooth
  look(keys) { this.looks = keys; return this; }       // [[t, yaw, pitch], ...] head turn pops
  talk(t0, t1) { this.talks.push([t0, t1]); return this; }
  // sit exactly on a seat: sitOn(chairGroup) or sitOn(seatTopY). Hips land on the seat whatever the character's scale.
  sitOn(seat, pose = 'sit') { const s = this.spec.scale || 1; let y = seat;
    if (seat && seat.isObject3D) { y = seat.userData.seatTop ?? 2; this.root.position.x = seat.position.x; this.root.position.z = seat.position.z; this.root.rotation.y = seat.rotation.y; }
    this.lifts = [[0, y - 2 * s]]; if (!String(this.poses[this.poses.length - 1][1]).startsWith('sit')) this.poses = [[0, pose]]; return this; }
  poseAt(t) { let i = 0; while (i + 1 < this.poses.length && this.poses[i + 1][0] <= t) i++; return this.poses[i][1]; }
  face2(target) { return Math.atan2(target[0] - this.root.position.x, target[2] - this.root.position.z); }
  on(fn) { this.extraUpdate.push(fn); return this; }
  headPos() { this.root.updateMatrixWorld(true); return this.head.getWorldPosition(new THREE.Vector3()); }
  update(t) {
    const S = this.S;
    if (this.moves) { const m = pathTrack(this.moves.map(k => [k[0], [k[1], k[2]]]), t, ease.io); this.root.position.x = m[0]; this.root.position.z = m[1]; }
    if (this.lifts) this.root.position.y = pathTrack(this.lifts, t, ease.io);
    if (this.turns) this.root.rotation.y = stepTrack(this.turns.map(k => [k[0], k[1]]), t, .25, ease.back);
    const pv = stepTrack(this.poses.map(k => [k[0], poseVec(k[1])]), t, .2, ease.back);
    let [aLx, aLz, aRx, aRz, lLx, lRx, lean, hx, hy, hz] = pv;
    let i = 0; while (i + 1 < this.poses.length && this.poses[i + 1][0] <= t) i++;
    const cur = this.poses[i][1], ph = (t - this.poses[i][0]), sp = this.spec.speed || 1;
    let bob = 0, by = 0, twist = 0;
    if (cur === 'run') { const w = Math.sin(ph * 15 * sp); aLx += w * 1.3; aRx -= w * 1.3; lLx = -w * 1.2; lRx = w * 1.2; bob = Math.abs(Math.cos(ph * 15 * sp)) * .35; }
    if (cur === 'walk') { const w = Math.sin(ph * 8 * sp); aLx += w * .6; aRx -= w * .6; lLx = -w * .6; lRx = w * .6; bob = Math.abs(Math.cos(ph * 8 * sp)) * .12; }
    if (cur === 'wave') aRz += Math.sin(ph * 14) * .35;
    if (cur === 'panic') { aLz += Math.sin(ph * 19) * .5; aRz += Math.sin(ph * 17 + 1) * .5; aLx += Math.cos(ph * 13) * .4; bob = Math.abs(Math.sin(ph * 12)) * .4; hy += Math.sin(ph * 10) * .3; }
    if (cur === 'dance') { const w = Math.sin(ph * 9); aLz = 1.6 + w * .9; aRz = -1.6 + w * .9; twist = w * .3; bob = Math.abs(w) * .3; }
    if (cur === 'wiggle') { twist = Math.sin(ph * 16) * .25; hz += Math.sin(ph * 16) * .12; }
    if (cur === 'cheer') bob = Math.abs(Math.sin(ph * 9)) * .5;
    if (cur === 'idle' || cur === 'stand') { const b = Math.sin((t + this.blinkOff) * 2.2); by = b * .02; aLz += b * .02; aRz -= b * .02; }
    this.aL.rotation.set(aLx, 0, aLz); this.aR.rotation.set(aRx, 0, aRz); this.lL.rotation.x = lLx; this.lR.rotation.x = lRx;
    this.torso.rotation.set(lean, twist, 0);
    let lyaw = 0, lpitch = 0; if (this.looks) { const l = stepTrack(this.looks.map(k => [k[0], [k[1], k[2] || 0]]), t, .18, ease.back); lyaw = l[0]; lpitch = l[1]; }
    this.neck.rotation.set(hx + lpitch, hy + lyaw, hz);
    this.body.position.y = bob + by + (cur === 'lie' ? .5 : 0); this.body.rotation.x = cur === 'lie' ? -Math.PI / 2 : 0;
    // face
    let fi = 0; while (fi + 1 < this.faces.length && this.faces[fi + 1][0] <= t) fi++;
    const ex = this.faces[fi][1];
    const talking = this.talks.some(([a, b]) => t >= a && t <= b);
    const open = talking ? (Math.sin((t) * 2 * Math.PI * 5.5) > -.2) : false;
    const bt = (t + this.blinkOff) % 3.1; const blink = bt < .1;
    this.face.material.map = faceTex(this.spec.face, ex, open, blink, clamp(-lyaw, -1, 1), this.spec.extras, this.spec.beard_color || (['cap', 'pilot', 'helmet', 'tophat', 'bald', 'none'].includes(this.spec.hair) ? '#3b2a1e' : this.spec.hair_color));
    this.face.material.needsUpdate = true;
    for (const f of this.extraUpdate) f(t, this);
  }
}
function buildHair(head, s) {
  const H = s.hair, m = mat(s.hair_color), g = new THREE.Group(); head.add(g);
  const add = (geo, x, y, z, rx = 0, ry = 0, rz = 0, mm = m) => { const o = mesh(geo, mm); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o; };
  const cap = () => { add(RB(1.36, .34, 1.36, .12), 0, .5, -.02); add(RB(1.36, .78, .3, .1), 0, .18, -.56); };
  if (['short', 'spiky', 'messy', 'slick', 'bun'].includes(H)) cap();
  if (H === 'spiky') for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; add(new THREE.ConeGeometry(.26, .62, 4), Math.cos(a) * .38, .78, Math.sin(a) * .38 - .05, Math.sin(a) * .55, 0, -Math.cos(a) * .55); }
  if (H === 'messy') for (let i = 0; i < 6; i++) add(RB(.42, .3, .42, .08), (hash(i) - .5) * 1.0, .72 + hash(i + 9) * .08, (hash(i + 3) - .5) * 1.0, hash(i + 4) - .5, hash(i + 5), hash(i + 6) - .5);
  if (H === 'slick') add(RB(1.0, .32, .5, .14), 0, .74, .38, -.3);
  if (H === 'bun') add(new THREE.SphereGeometry(.34, 12, 10), 0, .78, -.42);
  if (H === 'buzz') add(RB(1.3, .2, 1.3, .08), 0, .54, -.02);
  if (H === 'bob') { add(RB(1.4, .38, 1.4, .14), 0, .5, 0); add(RB(.22, 1.05, 1.38, .08), .7, .05, -.02); add(RB(.22, 1.05, 1.38, .08), -.7, .05, -.02); add(RB(1.4, 1.05, .25, .08), 0, .05, -.64); add(RB(1.3, .2, .2, .06), 0, .4, .66); }
  if (H === 'cap' || H === 'pilot') { add(RB(1.36, .42, 1.36, .16), 0, .52, 0); add(new THREE.BoxGeometry(1.1, .08, .7), 0, .38, .9); if (H === 'pilot') add(RB(.3, .25, .06, .03), 0, .55, .7, 0, 0, 0, mat('#ffd54a', { metal: .5, rough: .3 })); }
  if (H === 'helmet') { add(RB(1.5, 1.0, 1.5, .3), 0, .3, -.02); }
  if (H === 'tophat') { add(new THREE.CylinderGeometry(.95, .95, .08, 20), 0, .6, 0); add(new THREE.CylinderGeometry(.62, .62, 1.0, 20), 0, 1.1, 0); }
}

// ---------------------------------------------------------------- built-in background cast
const PAL = { skin: ['#f1d7b5', '#e8c39e', '#c68e63', '#8d5a3b', '#f6e1c6'], shirt: ['#e53935', '#43a047', '#1e88e5', '#fdd835', '#8e24aa', '#fb8c00', '#00acc1', '#f06292', '#ffffff', '#6d4c41'], pants: ['#263238', '#3949ab', '#5d4037', '#455a64', '#1a237e', '#2e7d32'], hair: ['spiky', 'short', 'messy', 'bob', 'bun', 'cap', 'buzz', 'slick'], hc: ['#2b1d14', '#5b3f2e', '#d9a441', '#111111', '#8a3b1c', '#ece0c8'] };
export function randomSpec(seed, o = {}) { const r = rng(seed * 977 + 3), p = a => a[Math.floor(r() * a.length)]; const hair = p(PAL.hair); return { name: 'extra' + seed, skin: p(PAL.skin), shirt: p(PAL.shirt), pants: p(PAL.pants), hair, hair_color: hair === 'cap' ? p(PAL.shirt) : p(PAL.hc), face: ['bob', 'bun'].includes(hair) ? 'girl' : 'kid', sleeves: r() > .5 ? 'long' : 'short', ...o }; }

// ---------------------------------------------------------------- camera
// lens like the Blender kit: horizontal half-width = distance * 6.75 / lens
export class Cam {
  constructor(S) { this.S = S; this.cam = new THREE.PerspectiveCamera(40, S.W / S.H, .3, 900); this.base = null; this.fx = []; }
  _vfov(lens) { const hw = 6.75 / lens; return THREE.MathUtils.radToDeg(2 * Math.atan(hw * this.S.H / this.S.W)); }
  _tgt(a) { return typeof a === 'function' ? a : (a && a.headPos ? () => a.headPos() : () => V(a)); }
  // from/to camera positions, look/lookTo targets (point, or a Char = its head), lens/lensTo
  move({ from, to = null, look, lookTo = null, lens = 30, lensTo = null, e = ease.io, t0 = 0, t1 = null }) {
    const lk = this._tgt(look), lk2 = lookTo ? this._tgt(lookTo) : lk;
    this.base = (t) => { const T = t1 ?? this.S.dur, k = e(clamp((t - t0) / Math.max(.01, T - t0)));
      return { pos: V(from).lerp(V(to || from), k), look: lk().lerp(lk2(), k), lens: lerp(lens, lensTo ?? lens, k) }; };
    return this;
  }
  push(o) { const f = V(o.from), l = o.look.headPos ? o.look.headPos() : V(o.look); const amt = o.amt ?? .18; return this.move({ ...o, to: o.to || f.clone().lerp(l, amt).toArray() }); }
  pull(o) { const f = V(o.from), l = o.look.headPos ? o.look.headPos() : V(o.look); const amt = o.amt ?? .2; return this.move({ ...o, to: f.clone().sub(l).multiplyScalar(1 + amt).add(l).toArray() }); }
  orbit({ center, r = 10, h = 3, a0 = 0, a1 = .6, lens = 30, look = null, e = ease.io }) {
    const c = this._tgt(center), lk = look ? this._tgt(look) : c;
    this.base = (t) => { const a = lerp(a0, a1, e(clamp(t / this.S.dur))), p = c(); return { pos: new THREE.Vector3(p.x + Math.sin(a) * r, p.y + h, p.z + Math.cos(a) * r), look: lk(), lens }; };
    return this;
  }
  track(obj, { offset = [0, 3, 9], lens = 30, lookOff = [0, 0, 0], drift = .5 }) {
    this.base = (t) => { const p = obj.headPos ? obj.headPos() : V(obj); return { pos: p.clone().add(V(offset)).add(new THREE.Vector3(t * drift * .3, 0, 0)), look: p.clone().add(V(lookOff)), lens }; };
    return this;
  }
  crash(at = 0, mult = 1.8, frames = 4) { this.fx.push({ k: 'crash', at, mult, d: frames / this.S.FPS }); return this; }
  whip(at = 0, dir = 1, frames = 6) { this.fx.push({ k: 'whip', at, dir, d: frames / this.S.FPS }); return this; }
  shake(amp = .15, t0 = 0, t1 = 99) { this.fx.push({ k: 'shake', amp, t0, t1 }); return this; }
  handheld(amp = .05) { return this.shake(amp); }
  update(t) {
    if (!this.base) { // nothing set: slow push on the first character or the origin
      const c = this.S.chars[0]; const l = c ? c.headPos() : new THREE.Vector3(0, 3, 0);
      this.push({ from: [l.x + 2, l.y + 1.5, l.z + 14], look: l, lens: 28, amt: .15 });
    }
    let { pos, look, lens } = this.base(t);
    let yaw = 0;
    for (const f of this.fx) {
      if (f.k === 'crash' && t >= f.at) lens *= lerp(1, f.mult, ease.out(clamp((t - f.at) / f.d)));
      if (f.k === 'whip' && t < f.at + f.d && t >= f.at - .001) yaw += f.dir * .9 * Math.pow(1 - clamp((t - f.at) / f.d), 2);
      if (f.k === 'shake' && t >= f.t0 && t <= f.t1) { pos = pos.clone().add(new THREE.Vector3(noise(t * 9) * f.amp, noise(t * 11 + 7) * f.amp, 0)); look = look.clone().add(new THREE.Vector3(noise(t * 8 + 3) * f.amp, noise(t * 10 + 5) * f.amp, 0)); }
    }
    this.cam.position.copy(pos); this.cam.fov = this._vfov(lens); this.cam.updateProjectionMatrix(); this.cam.lookAt(look);
    if (yaw) this.cam.rotateY(yaw);
    this.motion = { pos: pos.clone(), lens }; this.lookPt = look.clone();
  }
}

// ---------------------------------------------------------------- shot scene ("S")
export class Shot {
  constructor(ctx, def, t0, t1, words) {
    this.ctx = ctx; this.def = def; this.t0 = t0; this.t1 = t1; this.dur = t1 - t0; this.words = words; this.W = ctx.W; this.H = ctx.H; this.FPS = ctx.FPS;
    this.scene = new THREE.Scene(); this.props = []; this.chars = []; this.updaters = []; this.cues = []; this.overlays = [];
    this.rand = rng(def.id * 7919 + 17); this.cam = new Cam(this); this.CH = ctx.CHARS;
    this.scene.fog = null; this.sky('day');
    const hemi = this.hemi = new THREE.HemisphereLight(0xdfefff, 0x8a7a5a, 1.6); this.scene.add(hemi);
    const sun = this.sunLight = new THREE.DirectionalLight(0xffffff, 2.4); sun.position.set(18, 30, 22); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 140 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .06; this.sunOff = new THREE.Vector3(18, 30, 22); this.shadowCentred = false;
    this.scene.add(sun, sun.target);
  }
  w(i) { const wd = this.words[i]; return wd ? wd.s - this.t0 : 0; }        // local time of script word i
  sfx(t, name, gain = 1) { this.cues.push({ t: this.t0 + t, name, gain }); return this; }
  on(fn) { this.updaters.push(fn); return this; }
  rnd(a = 0, b = 1) { return lerp(a, b, this.rand()); }
  // ---- cast
  char(spec, x = 0, z = 0, ry = 0) {
    if (typeof spec === 'string') { const s = this.CH[spec]; if (!s) throw new Error('no character ' + spec); spec = s; }
    return new Char(this, spec).at(x, z, ry);
  }
  extra(seed, x = 0, z = 0, ry = 0, o = {}) { return new Char(this, randomSpec(seed, o)).at(x, z, ry); }
  crowd(n, { x = 0, z = 0, w = 16, d = 10, ry = 0, pose = 'cheer', seed = 1, expr = 'happy', scale = 1 } = {}) {
    const r = rng(seed * 31 + n), out = [];
    const placed = [], gap = 2.6 * scale;
    for (let i = 0; i < n; i++) { let px = 0, pz = 0, k = 0; do { px = x + (r() - .5) * w; pz = z + (r() - .5) * d; k++; } while (k < 60 && placed.some(([a, b]) => Math.hypot(a - px, b - pz) < gap)); placed.push([px, pz]);
      const c = this.extra(seed * 100 + i, px, pz, ry + (r() - .5) * .5, { scale }); c.do([[r() * .3, pose]]).expr(expr); c.blinkOff = r() * 3; out.push(c); }
    return out;
  }
  // ---- environment
  sky(kind = 'day') {
    const P = { day: ['#3f8fe8', '#8cc8ff', '#d9f0ff'], sunset: ['#3b2a6b', '#ff7a59', '#ffd29a'], night: ['#050816', '#14204a', '#2a3a6e'], space: ['#000004', '#050515', '#0b0b25'], indoor: ['#cfd8dc', '#eceff1', '#ffffff'] }[kind] || kind;
    this.scene.background = canvasTex(4, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, P[0]); gr.addColorStop(.55, P[1]); gr.addColorStop(1, P[2]); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    if (this.hemi) { if (kind === 'night' || kind === 'space') { this.hemi.intensity = .5; this.sunLight.intensity = .9; this.sunLight.color.set('#9fb4ff'); } else if (kind === 'sunset') { this.sunLight.color.set('#ffb070'); } }
    return this;
  }
  fog(color = '#cfe8ff', near = 40, far = 160) { this.scene.fog = new THREE.Fog(color, near, far); return this; }
  box(w, h, d, color, pos = [0, 0, 0], o = {}) { const m = mesh(o.round ? RB(w, h, d, o.round) : new THREE.BoxGeometry(w, h, d), o.mat || mat(color, o)); m.position.set(pos[0], pos[1] + (o.center ? 0 : h / 2), pos[2]); m.rotation.y = o.ry || 0; (o.parent || this.scene).add(m); if (!o.noAudit) this.props.push(m); return m; }
  ground(color = '#5fb544', size = 400) { const g = mesh(new THREE.PlaneGeometry(size, size), mat(color, { rough: .9 }), false); g.rotation.x = -Math.PI / 2; this.scene.add(g); return g; }
  sign(text, { pos = [0, 3, 0], w = 4, h = null, style = 'sign', ry = 0, post = false, aspect = null } = {}) {
    const a = aspect || (h ? w / h : 16 / 9); h = h || w / a; const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = ry; this.scene.add(g);
    const back = mesh(new THREE.BoxGeometry(w + .2, h + .2, .16), mat('#3a3a3a')); g.add(back);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: textTex(text, style, a), roughness: .7, emissive: style === 'neon' || style === 'screen' ? 0xffffff : 0, emissiveMap: style === 'neon' || style === 'screen' ? textTex(text, style, a) : null, emissiveIntensity: .6 })); p.position.z = .11; g.add(p);
    if (post) { const pl = mesh(new THREE.BoxGeometry(.25, pos[1], .25), mat('#6d6d6d')); pl.position.set(0, -pos[1] / 2, -.1); g.add(pl); }
    return g;
  }
  tree(x, z, s = 1) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); this.scene.add(g); const t = mesh(new THREE.BoxGeometry(.8, 3, .8), mat('#7a4e2d')); t.position.y = 1.5; g.add(t); const c = mesh(RB(3.4, 3, 3.4, .5), mat('#3f9b3a')); c.position.y = 4.2; g.add(c); const c2 = mesh(RB(2.2, 1.6, 2.2, .4), mat('#4cb246')); c2.position.y = 6; g.add(c2); return g; }
  house(x, z, { w = 8, d = 8, h = 6, color = '#f4e3c1', roof = '#c0392b', ry = 0 } = {}) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; this.scene.add(g);
    const b = mesh(new THREE.BoxGeometry(w, h, d), mat(color)); b.position.y = h / 2; g.add(b);
    const rg = new THREE.Group(); rg.position.y = h + h * .27; rg.scale.set((w + .8) / Math.SQRT2, 1, (d + .8) / Math.SQRT2); g.add(rg); const r = mesh(new THREE.ConeGeometry(1, h * .55, 4), mat(roof)); r.rotation.y = Math.PI / 4; rg.add(r); this.props.push(b);
    const door = mesh(new THREE.BoxGeometry(1.6, 3, .1), mat('#6d4c41')); door.position.set(0, 1.5, d / 2 + .05); g.add(door);
    for (const s of [-1, 1]) { const wdw = mesh(new THREE.BoxGeometry(1.6, 1.6, .1), mat('#9fd6ff', { rough: .15, emissive: 0x223344 })); wdw.position.set(s * w * .28, h * .6, d / 2 + .05); g.add(wdw); }
    return g;
  }
  car(x, z, color = '#e53935', ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; this.scene.add(g); const b = mesh(RB(3.2, 1.2, 6, .3), mat(color, { rough: .3 })); b.position.y = 1.1; g.add(b); const t = mesh(RB(2.8, 1.1, 3.2, .3), mat(color, { rough: .3 })); t.position.set(0, 2.1, -.3); g.add(t); const gl = mesh(new THREE.BoxGeometry(2.9, .8, 3.0), mat('#a8dcff', { rough: .1 })); gl.position.set(0, 2.15, -.3); g.add(gl); for (const [a, b2] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const wh = mesh(new THREE.CylinderGeometry(.6, .6, .5, 16), mat('#222')); wh.rotation.z = Math.PI / 2; wh.position.set(a * 1.55, .6, b2 * 1.9); g.add(wh); } return g; }
  cloud(x, y, z, s = 1) { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); this.scene.add(g); const m = mat('#ffffff', { rough: 1 }); [[0, 0, 0, 4], [3, -.5, .5, 3], [-3, -.6, 0, 3.2], [1, 1.2, 0, 2.8]].forEach(([a, b, c, r]) => { const o = mesh(RB(r * 1.4, r, r, r * .3), m, false); o.position.set(a, b, c); g.add(o); }); return g; }
  // ---- sets (centre of each set is open floor around the origin; characters face +Z toward camera)
  town({ sky = 'day' } = {}) {
    this.sky(sky); this.ground('#6cc04a'); this.fog(sky === 'night' ? '#14204a' : '#cfe8ff', 60, 220);
    const road = mesh(new THREE.PlaneGeometry(14, 400), mat('#4a4f57', { rough: .95 }), false); road.rotation.x = -Math.PI / 2; road.position.y = .012; this.scene.add(road);
    const cross = mesh(new THREE.PlaneGeometry(400, 12), mat('#4a4f57', { rough: .95 }), false); cross.rotation.x = -Math.PI / 2; cross.position.set(0, .03, -30); this.scene.add(cross);
    for (let z = -200; z < 200; z += 8) if (Math.abs(z + 30) > 7) this.box(.4, .03, 3, '#f5f5f5', [0, .012, z]);
    for (const s of [-1, 1]) { const sw = mesh(new THREE.BoxGeometry(5, .3, 400), mat('#c9c4b8')); sw.position.set(s * 9.5, .15, 0); sw.receiveShadow = true; this.scene.add(sw); }
    const cols = ['#f4e3c1', '#ffd3b0', '#cfe6ff', '#e7f5d0', '#ffe9a8', '#f8c8d8'], roofs = ['#c0392b', '#2e5c8a', '#4e7a3a', '#8e44ad', '#6d4c41'];
    let k = 0; for (const s of [-1, 1]) for (let z = -90; z <= 30; z += 14) { if (z > -38 && z < -22) continue; this.house(s * 19, z, { color: cols[k % 6], roof: roofs[k % 5], ry: s > 0 ? -Math.PI / 2 : Math.PI / 2, h: 5 + (k % 3) }); this.tree(s * 13, z + 7, .8); k++; }
    const school = this.house(0, -62, { w: 26, d: 10, h: 8, color: '#e8d6b5', roof: '#8b3a2a' }); this.sign('SCHOOL', { pos: [0, 7, -56.8], w: 8, h: 2, style: 'banner' });
    return this;
  }
  classroom({ board = 'TODAY: SCIENCE|Do not laugh', wall = '#f6e7c8', floor = '#c8945a', desks = true } = {}) {
    this.sky('indoor'); this.hemi.intensity = 1.9; this.sunLight.position.set(10, 20, 14);
    this.box(30, .2, 30, floor, [0, -.2, 0], { rough: .8 });
    this.box(30, 14, .4, wall, [0, 0, -10]); this.box(.4, 14, 30, wall, [-12, 0, 2]); this.box(.4, 14, 30, wall, [12, 0, 2]);
    for (const z of [-4, 4]) this.box(.1, 3.5, 4, '#9fd6ff', [-11.75, 4, z], { emissive: 0x335577, rough: .1 });
    const b = mesh(new THREE.PlaneGeometry(14, 5.5), new THREE.MeshStandardMaterial({ map: textTex(board, 'chalk', 14 / 5.5), roughness: .9 })); b.position.set(0, 6.2, -9.58); this.scene.add(b);
    this.box(14.6, 6.1, .2, '#8b5a2b', [0, 3.15, -9.7]);
    this.box(5, 2.6, 2.2, '#8d6e63', [-6, 0, -6]);
    if (desks) for (let r = 0; r < 3; r++) for (let c = -1; c <= 1; c++) this.desk(c * 6, 1 + r * 6);
    return this;
  }
  // chair: seat top at y = seat (2.0 = hip height of a scale-1 character). Returns the group; group.userData.seatTop
  chair(x, z, ry = 0, { color = '#8d6e63', seat = 2 } = {}) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; this.scene.add(g); const o = { parent: g };
    this.box(2, .25, 2, color, [0, seat - .25, 0], o); this.box(2, 2.4, .25, color, [0, seat, -.9], o); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) this.box(.22, seat - .25, .22, '#5d4037', [a * .8, 0, b * .8], o);
    g.userData.seatTop = seat; return g; }
  desk(x, z) { this.box(3.4, .25, 2.2, '#d7a86e', [x, 2.6, z]); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) this.box(.2, 2.6, .2, '#555', [x + a * 1.5, 0, z + b * .9]); }
  room({ wall = '#cfe3f2', floor = '#b98a5e', tv = null, bed = true, sofa = false } = {}) {
    this.sky('indoor'); this.hemi.intensity = 1.8;
    this.box(30, .2, 30, floor, [0, -.2, 0], { rough: .8 }); this.box(30, 14, .4, wall, [0, 0, -9]); this.box(.4, 14, 30, wall, [-11, 0, 2]); this.box(.4, 14, 30, wall, [11, 0, 2]);
    this.box(4, 3.4, .1, '#9fd6ff', [6, 4.2, -8.75], { emissive: 0x335577, rough: .1 }); this.box(8, .1, 6, '#e57373', [0, 0, 0]);
    if (bed) { this.box(5, 1.6, 8, '#fafafa', [-7, 0, -4]); this.box(5.2, 3, .5, '#8d6e63', [-7, 0, -8.2]); this.box(4.6, .3, 5, '#5c9ded', [-7, 1.6, -2.5]); }
    if (sofa) { this.box(8, 1.8, 3, '#7e57c2', [0, 0, 5]); this.box(8, 2, .8, '#6a45b0', [0, 1.8, 6.2]); }
    if (tv) { this.box(7.4, 4.4, .3, '#111', [0, 3, -8.6]); const s = new THREE.Mesh(new THREE.PlaneGeometry(7, 4), new THREE.MeshBasicMaterial({ map: textTex(tv, 'screen', 7 / 4) })); s.position.set(0, 5.2, -8.38); this.scene.add(s); }
    return this;
  }
  space() { this.sky('space'); const pts = []; const r = rng(5); for (let i = 0; i < 1500; i++) { const v = new THREE.Vector3(r() - .5, r() - .5, r() - .5).normalize().multiplyScalar(400); pts.push(v.x, v.y, v.z); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); this.scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false }))); return this; }
  planet(pos, r = 20, color = '#2f7de1', land = '#3fae4a') { const t = canvasTex(512, 256, (g, w, h) => { g.fillStyle = color; g.fillRect(0, 0, w, h); g.fillStyle = land; const q = rng(r * 13); for (let i = 0; i < 14; i++) { g.beginPath(); g.ellipse(q() * w, h * .15 + q() * h * .7, 20 + q() * 60, 12 + q() * 30, q() * 3, 0, 7); g.fill(); } }); const m = mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshStandardMaterial({ map: t, roughness: .8 }), false); m.position.set(...pos); this.scene.add(m); return m; }
  skyScene() { this.sky('day'); for (let i = 0; i < 16; i++) this.cloud(this.rnd(-60, 60), this.rnd(-12, 10), this.rnd(-90, 10), this.rnd(.8, 2)); return this; }
  // ---- fx
  poof(t, pos, s = 1, color = '#ffffff') {
    const g = new THREE.Group(); g.position.set(...(pos.headPos ? pos.headPos().toArray() : pos)); this.scene.add(g); const m = mat(color, { rough: 1, opacity: .95 }); const parts = [];
    for (let i = 0; i < 12; i++) { const o = mesh(RB(.7, .7, .7, .22), m.clone(), false); const a = i / 12 * Math.PI * 2; o.userData.dir = new THREE.Vector3(Math.cos(a), this.rnd(-.4, .9), Math.sin(a)); g.add(o); parts.push(o); }
    this.on(lt => { const k = (lt - t) / .55; g.visible = k >= 0 && k <= 1; if (!g.visible) return; for (const o of parts) { o.position.copy(o.userData.dir).multiplyScalar(ease.out(k) * 2.2 * s); o.scale.setScalar(s * (1 - k * .85) * (k < .15 ? k / .15 : 1)); o.material.opacity = 1 - k * k; } });
    this.sfx(t, 'poof'); return g;
  }
  confetti(t, pos = [0, 8, 0], n = 160, spread = 10) {
    const cols = ['#e53935', '#fdd835', '#43a047', '#1e88e5', '#ff6ec7', '#ffffff'], g = new THREE.Group(); this.scene.add(g); const ps = [];
    for (let i = 0; i < n; i++) { const o = new THREE.Mesh(new THREE.PlaneGeometry(.3, .18), new THREE.MeshBasicMaterial({ color: cols[i % 6], side: THREE.DoubleSide })); o.userData = { p: new THREE.Vector3(pos[0] + this.rnd(-spread, spread), pos[1] + this.rnd(0, 4), pos[2] + this.rnd(-spread, spread) * .5), v: this.rnd(1.5, 3), s: this.rnd(2, 8) }; g.add(o); ps.push(o); }
    this.on(lt => { const k = lt - t; g.visible = k >= 0; for (const o of ps) { const u = o.userData; o.position.set(u.p.x + Math.sin(k * u.s) * .4, u.p.y - k * u.v, u.p.z); o.rotation.set(k * u.s, k * u.s * .7, 0); } });
    this.sfx(t, 'confetti'); return g;
  }
  stars(t, target, n = 5, r = .9) { const g = new THREE.Group(); this.scene.add(g); const m = mat('#ffd54a', { emissive: 0x665500 }); for (let i = 0; i < n; i++) { const o = mesh(new THREE.OctahedronGeometry(.18), m, false); g.add(o); } this.on(lt => { g.visible = lt >= t; const p = target.headPos ? target.headPos() : V(target); g.children.forEach((o, i) => { const a = lt * 6 + i / n * Math.PI * 2; o.position.set(p.x + Math.cos(a) * r, p.y + .85, p.z + Math.sin(a) * r); }); }); return g; }
  flash(t, color = '#ffffff', d = .12) { this.overlays.push({ kind: 'flash', t, color, d }); return this; }
  speedlines(t0 = 0, t1 = 99) { this.overlays.push({ kind: 'speed', t0, t1 }); return this; }
  // visibility keys: [[t, true/false], ...]
  show(obj, keys) { this.on(lt => { let v = keys[0][1]; for (const [t, s] of keys) if (lt >= t) v = s; obj.visible = v; }); return obj; }
  // shadow box follows the shot's subject, fixed for the whole shot and snapped to whole units (no crawling)
  centreShadow() {
    const a = (this.cam.update(0), this.cam.lookPt.clone()), b = (this.cam.update(Math.max(0, this.dur - .01)), this.cam.lookPt.clone());
    const c = a.add(b).multiplyScalar(.5); c.set(Math.round(c.x), 0, Math.round(c.z));
    this.sunLight.target.position.copy(c); this.sunLight.position.copy(c).add(this.sunOff); this.sunLight.target.updateMatrixWorld(); this.shadowCentred = true;
  }
  // physical-sense check: bodies passing through each other or through props, sitting on air, floating
  audit(samples = [.05, .3, .55, .8, .97]) {
    const B = THREE.Box3, out = new Map(), vis = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
    const chars = this.chars.filter(c => c.root.parent === this.scene), nm = c => (c.spec.name || 'char').replace(/^extra/, 'extra#');
    for (const f of samples) {
      const t = this.dur * f; this.update(t); this.scene.updateMatrixWorld(true);
      const core = chars.filter(c => vis(c.root)).map(c => { const b = new B().setFromObject(c.torso.children[0]).union(new B().setFromObject(c.head)); b.expandByScalar(-.2 * (c.spec.scale || 1)); return { c, b }; });
      const roots = new Set(this.chars.map(c => c.root)), held = m => { for (let p = m.parent; p; p = p.parent) if (roots.has(p)) return true; return false; };
      const props = this.props.filter(m => vis(m) && !held(m)).map(m => { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); return { m, b: new B().setFromObject(m), o: new OBB().fromBox3(m.geometry.boundingBox).applyMatrix4(m.matrixWorld) }; })
        .filter(p => !p.b.isEmpty() && p.b.max.y > .3); // rugs, road marks and floors are not obstacles
      const add = (key, msg) => { if (!out.has(key)) out.set(key, msg); };
      for (let i = 0; i < core.length; i++) for (let j = i + 1; j < core.length; j++) if (core[i].b.intersectsBox(core[j].b)) add('cc' + i + '_' + j, `${nm(core[i].c)} and ${nm(core[j].c)} pass through each other (t=${t.toFixed(1)})`);
      for (const k of core) for (const p of props) if (p.o.intersectsBox3(k.b)) { const sz = p.b.getSize(new THREE.Vector3()), c = p.b.getCenter(new THREE.Vector3()); add('cp' + k.c.root.id + '_' + p.m.id, `${nm(k.c)} is inside a prop ${sz.x.toFixed(1)}x${sz.y.toFixed(1)}x${sz.z.toFixed(1)} at (${c.x.toFixed(1)}, ${c.y.toFixed(1)}, ${c.z.toFixed(1)}) (t=${t.toFixed(1)})`); }
      for (const k of core) { const c = k.c, s = c.spec.scale || 1, P = c.root.position, pose = String(c.poseAt(t));
        const top = (y, tol, pad = .35) => props.some(p => P.x > p.b.min.x - pad && P.x < p.b.max.x + pad && P.z > p.b.min.z - pad && P.z < p.b.max.z + pad && Math.abs(p.b.max.y - y) < tol);
        if (pose.startsWith('sit')) { const hip = P.y + 2 * s; if (!top(hip, .22)) add('sit' + c.root.id, `${nm(c)} sits on air: hips at y=${hip.toFixed(2)}, no seat top there - use sitOn(chair) (t=${t.toFixed(1)})`); }
        else if (!['float', 'lie', 'fall'].includes(pose) && P.y > .15 && !top(P.y, .25, .1)) add('fl' + c.root.id, `${nm(c)} floats: feet at y=${P.y.toFixed(2)} with nothing under them (t=${t.toFixed(1)})`); }
    }
    this.shadowCentred = false; return [...out.values()];
  }
  update(lt) { for (const c of this.chars) c.update(lt); for (const f of this.updaters) f(lt, this); if (!this.shadowCentred) this.centreShadow(); this.cam.update(lt); }
}

// ---------------------------------------------------------------- 2D overlays (captions etc.)
export function drawOverlays(g, S, lt, W, H) {
  for (const o of S.overlays) {
    if (o.kind === 'fn') { g.save(); o.fn(g, lt, W, H); g.restore(); }
    if (o.kind === 'flash' && lt >= o.t && lt < o.t + o.d) { g.globalAlpha = 1 - (lt - o.t) / o.d; g.fillStyle = o.color; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    if (o.kind === 'speed' && lt >= o.t0 && lt <= o.t1) { g.strokeStyle = 'rgba(255,255,255,.55)'; const r = rng(Math.floor(lt * 30)); for (let i = 0; i < 40; i++) { const a = r() * Math.PI * 2, r0 = W * (.45 + r() * .2); g.lineWidth = 2 + r() * 6; g.beginPath(); g.moveTo(W / 2 + Math.cos(a) * r0, H / 2 + Math.sin(a) * r0); g.lineTo(W / 2 + Math.cos(a) * W * 1.2, H / 2 + Math.sin(a) * W * 1.2); g.stroke(); } }
  }
}
export function drawCaption(g, word, W, H, pop = 1) {
  if (!word) return; const text = word.toUpperCase().replace(/[.,]+$/, ''); const y = W > H ? H * .87 : H * 1607 / 1920;
  g.save(); g.translate(W / 2, y); g.scale(pop, pop); g.textAlign = 'center'; g.textBaseline = 'middle';
  let s = W > H ? H * .085 : W * .12; g.font = `900 ${s}px ${FONT}`; while (g.measureText(text).width > W * .86) { s -= 4; g.font = `900 ${s}px ${FONT}`; }
  g.lineJoin = 'round'; g.lineWidth = s * .22; g.strokeStyle = '#000'; g.strokeText(text, 0, 0); g.fillStyle = '#fff'; g.fillText(text, 0, 0); g.restore();
}
