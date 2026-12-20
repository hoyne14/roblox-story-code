// ===== set3d.js: 3D background plates for the Bridge / người-que-vip canvas engine. =====
// Load after core.js (and after the plate files), before film.js:
//   <script src=set3d.js></script> <script src=s3d-street-day.js></script> ... <script src=film.js></script>
//   and boot with:  <script>S3D.ready.then(()=>{renderAt(0);renderAt(1);bootFilm()})</script>
//   (when fonts.js is also used: Promise.all([fontsReady,S3D.ready]).then(...))
// Plate files are made by cli/embed.py (data URLs: a file:// page can read them without tainting the canvas).
//
// World units are plate pixels: x 0..meta.W, floor line y = meta.floorY (930 in 16:9 = the engine's GY).
// One metre on the stage = meta.S px (270). A Bridge adult (1.7 m) is s ≈ 0.66: S3D.s(1.7).
//
//   const P = S3D.use('street-day');           // pick a plate (name = '<set>-<light>')
//   cam: {x: P.camX(u), y: 540, z: 1}          // u 0..1 pans across the plate; P.camX clamps to the plate
//   draw: S3D.back(P, cam)                     // far (parallax .6) + mid layers
//         ... draw people on your own layer at y: standY(P.GY, s) ...
//         S3D.front(P, cam)                    // foreground occluders (parallax 1.12), over the people
//         comp([['s3d_far'],['s3d_mid'],['people'],['s3d_fg']])
const S3D = (() => {
  const P = {}, pend = [];
  const img = (url) => new Promise((res, rej) => { if (!url) return res(null); const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
  function add(name, data) { pend.push(Promise.all([img(data.far), img(data.mid), img(data.fg)]).then(([far, mid, fg]) => {
    const m = data.meta, Wp = m.W;
    P[name] = { name, meta: m, far, mid, fg, W: Wp, H: m.H, S: m.S, GY: m.floorY,
      x: (metres) => (metres - m.x0) * m.S,                     // stage metres -> world px
      camX: (u) => Math.max(W / 2, Math.min(Wp - W / 2, W / 2 + (Wp - W) * u)),
      camCenter: Wp / 2 };
  })); }
  const s = (heightM, S = 270) => heightM * S / 692;            // Bridge rig is ~692 px tall at s = 1
  function drawAt(name, p, im, cam, pf) { if (!im) return; const x = layer(name, cam, pf); const off = (W / 2 - p.camCenter) * (1 - pf); x.drawImage(im, off, 0); }
  return {
    add, s, plates: P,
    get ready() { return Promise.all(pend); },
    use(name) { if (!P[name]) throw new Error('S3D: plate not loaded: ' + name + ' (loaded: ' + Object.keys(P).join(', ') + ')'); return P[name]; },
    /** far (sky + distant) and mid (the set) layers */
    back(p, cam, o = {}) { drawAt('s3d_far', p, p.far, cam, o.farPf ?? 0.6); drawAt('s3d_mid', p, p.mid, cam, 1); },
    /** foreground occluders, drawn over the people */
    front(p, cam, o = {}) { drawAt('s3d_fg', p, p.fg, cam, o.fgPf ?? 1.12); },
    /** whole plate flattened in one layer (no parallax): cheapest */
    flat(p, cam, full) { const x = layer('s3d_mid', cam, 1); x.drawImage(full || p.mid, 0, 0); },
  };
})();
