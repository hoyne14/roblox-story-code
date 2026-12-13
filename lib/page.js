// Runs inside headless Chrome. Node (tools/render.mjs) drives it through window.* functions.
import * as R from '/lib/rbx.js';
const { THREE } = R;
let ctx, renderer, out, og, shots = [], cur = null, curIdx = -1, SS = 1;

function makeRenderer(W, H, ss = 1) {
  if (renderer) renderer.dispose(); SS = ss;
  renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(ss); renderer.setSize(W, H, false); // ss > 1 = supersampling: render big, average down
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
  out = document.createElement('canvas'); out.width = W; out.height = H; og = out.getContext('2d'); og.imageSmoothingEnabled = true; og.imageSmoothingQuality = 'high';
}
function dispose(S) { if (!S) return; S.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }

window.setup = async (o) => {
  await document.fonts.load('900 40px Montserrat'); await document.fonts.load('700 40px Montserrat');
  const mod = await import(o.shotsUrl + '?v=' + Date.now());
  ctx = { W: o.W, H: o.H, FPS: o.FPS, CHARS: o.chars, words: o.words, captions: o.captions, labels: o.labels, mod };
  makeRenderer(o.W, o.H, o.ss || 1);
  const defs = mod.shots.slice().sort((a, b) => a.id - b.id);
  shots = defs.map((d, i) => ({ d, t0: i === 0 ? 0 : (o.words[d.w[0]]?.s ?? 0) }));
  shots.forEach((s, i) => s.t1 = i + 1 < shots.length ? shots[i + 1].t0 : o.end);
  for (const s of shots) if (s.t1 - s.t0 < .2) console.warn(`shot ${s.d.id} is only ${(s.t1 - s.t0).toFixed(2)}s`);
  curIdx = -1; cur = null;
  return shots.map(s => ({ id: s.d.id, t0: s.t0, t1: s.t1, note: s.d.note || '' }));
};
function build(i) {
  dispose(cur); const s = shots[i];
  const S = new R.Shot(ctx, s.d, s.t0, s.t1, ctx.words);
  s.d.build(S, S.dur); cur = S; curIdx = i; return S;
}
window.cues = () => { const all = []; for (let i = 0; i < shots.length; i++) { const S = build(i); all.push(...S.cues); } curIdx = -1; return all.sort((a, b) => a.t - b.t); };

window.renderAt = (t, o = {}) => {
  let i = shots.findIndex(s => t >= s.t0 && t < s.t1); if (i < 0) i = t < 0 ? 0 : shots.length - 1;
  if (o.shot != null) i = shots.findIndex(s => s.d.id === o.shot);
  if (i !== curIdx) build(i);
  const S = cur, lt = o.shot != null ? t : t - S.t0;
  S.update(lt); renderer.render(S.scene, S.cam.cam);
  og.drawImage(renderer.domElement, 0, 0, out.width, out.height); R.drawOverlays(og, S, lt, out.width, out.height);
  const gt = o.shot != null ? S.t0 + t : t;
  if (ctx.captions) { const w = ctx.words; let k = -1; for (let j = 0; j < w.length; j++) if (w[j].s <= gt + 1e-3) k = j; if (k >= 0 && gt < (w[k + 1]?.s ?? w[k].e + .3)) R.drawCaption(og, w[k].w, out.width, out.height, 1 + .06 * (1 - Math.min(1, (gt - w[k].s) / .1))); }
  if (o.label) { og.fillStyle = 'rgba(0,0,0,.6)'; og.fillRect(0, 0, out.width, out.height * .07); og.fillStyle = '#ffeb3b'; og.font = `900 ${out.height * .045}px Montserrat`; og.textBaseline = 'top'; og.fillText(o.label, out.width * .03, out.height * .012); }
  if (o.title) drawTitle(og, o.title, out.width, out.height);
  return out.toDataURL('image/jpeg', o.q ?? .9);
};
window.audit = (ids) => { const all = []; for (let i = 0; i < shots.length; i++) { if (ids && !ids.includes(shots[i].d.id)) continue; const S = build(i); for (const m of S.audit()) all.push(`#${shots[i].d.id} ${m}`); } curIdx = -1; return all; };
window.shotInfo = () => shots.map(s => ({ id: s.d.id, t0: s.t0, t1: s.t1 }));

function drawTitle(g, title, W, H) {
  const lines = title.toUpperCase().split('|'); let s = W > H ? H * .17 : W * .15;
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  for (const L of lines) { g.font = `900 ${s}px Montserrat`; while (g.measureText(L).width > W * .9) { s -= 4; g.font = `900 ${s}px Montserrat`; } }
  lines.forEach((L, i) => { const y = (W > H ? H * .93 - (lines.length - 1) * s * 1.05 - s * .5 : H * .2) + i * s * 1.05; g.font = `900 ${s}px Montserrat`; g.lineWidth = s * .2; g.strokeStyle = '#000'; g.strokeText(L, W / 2, y); g.fillStyle = i % 2 ? '#ffe14d' : '#fff'; g.fillText(L, W / 2, y); });
}

// character turnaround: front / side / back + swatches, one labelled panel
window.design = async (spec, label) => {
  await document.fonts.load('900 40px Montserrat'); await document.fonts.load('700 40px Montserrat');
  const W = 1620, H = 900; makeRenderer(W, H, 2);
  const S = new R.Shot({ W, H, FPS: 30, CHARS: {}, words: [] }, { id: 1 }, 0, 1, []);
  S.sky(['#dfe9f5', '#eef3f9', '#ffffff']); S.ground('#e6e1d6');
  const xs = [-7, 0, 7], rys = [0, Math.PI / 2, Math.PI];
  xs.forEach((x, i) => S.char(spec, x, 0, rys[i]).do('idle').expr(i === 0 ? 'happy' : 'neutral'));
  S.cam.move({ from: [0, 3.4, 26], look: [0, 2.9, 0], lens: 15 }); S.update(.5);
  renderer.render(S.scene, S.cam.cam); og.drawImage(renderer.domElement, 0, 0, W, H);
  og.fillStyle = '#111'; og.font = '900 64px Montserrat'; og.textBaseline = 'top'; og.fillText(label, 30, 24);
  og.font = '700 30px Montserrat'; og.fillText(`${spec.name || ''}  hair: ${spec.hair}  face: ${spec.face}`, 30, 100);
  const sw = ['skin', 'hair_color', 'shirt', 'pants'].filter(k => spec[k]);
  sw.forEach((k, i) => { og.fillStyle = spec[k]; og.fillRect(30 + i * 110, H - 110, 90, 70); og.strokeStyle = '#111'; og.lineWidth = 3; og.strokeRect(30 + i * 110, H - 110, 90, 70); og.fillStyle = '#111'; og.font = '700 20px Montserrat'; og.fillText(k.replace('_color', ''), 30 + i * 110, H - 36); });
  dispose(S);
  return out.toDataURL('image/jpeg', .92);
};
window.ready = true;
