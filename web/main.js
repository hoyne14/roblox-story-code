// Page entry. Driven headless by cli/render.mjs:  await window.renderPass({set, light, pass, W, H, S, floorY, d, x0})
// pass: 'full' | 'nofg' | 'far' | 'maskMid' | 'maskFg'  -> PNG data URL of the canvas.
import { makeRenderer, buildSet, plateCamera, renderColor, renderMask } from './core.js';
import { SETS } from './sets/index.js';

const { renderer, env } = await makeRenderer(16, 16);
let cur = null;
window.SET_NAMES = Object.keys(SETS);
window.setInfo = (n) => { const s = SETS[n]; return { name: n, interior: !!s.interior, lights: s.lights, plate: s.plate, title: s.title }; };
window.renderPass = (o) => {
  window.DBG = o.dbg || {};
  const SET = SETS[o.set]; if (!SET) throw new Error('unknown set ' + o.set);
  const key = o.set + '|' + o.light;
  if (!cur || cur.key !== key) { if (cur) cur.K.scene.traverse((o) => { o.geometry?.dispose?.(); const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach((m) => { if (!m) return; m.map?.dispose?.(); m.dispose?.(); }); }); cur = { key, K: buildSet(SET, o.light, env, { seed: o.seed }) }; }
  const K = cur.K, cam = plateCamera(o);
  const vis = (far, mid, fg) => { K.far.visible = !!far; K.mid.visible = !!mid; K.fg.visible = !!fg; };
  if (o.pass === 'full') { vis(1, 1, 1); renderColor(renderer, K.scene, cam, o.W, o.H, K.P, SET); }
  else if (o.pass === 'nofg') { vis(1, 1, 0); renderColor(renderer, K.scene, cam, o.W, o.H, K.P, SET); }
  else if (o.pass === 'far') { vis(1, 0, 0); renderColor(renderer, K.scene, cam, o.W, o.H, K.P, SET); }
  else if (o.pass === 'maskMid') { vis(1, 1, 0); renderMask(renderer, K.scene, cam, o.W, o.H, [K.mid]); }
  else if (o.pass === 'maskFg') { vis(1, 1, 1); renderMask(renderer, K.scene, cam, o.W, o.H, [K.fg]); }
  vis(1, 1, 1);
  return { url: renderer.domElement.toDataURL('image/png'), hasFg: K.fg.children.length > 0 };
};
window.__ready = true;
