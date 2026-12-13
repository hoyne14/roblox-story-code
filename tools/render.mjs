// node tools/render.mjs <slug> cues | sheet [ids] | still <t...> | final [--scale 0.5] [--from s --to s] | cover <t|auto> "TITLE"
// node tools/render.mjs design <slug> <A.json> [B.json] [C.json]   |   node tools/render.mjs sheetchar <key.json>
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { spawn, execFileSync } from 'node:child_process';
import puppeteer from 'puppeteer';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const LAND = args.includes('--landscape') || process.env.RBX_LANDSCAPE === '1';
const FPS = parseInt(opt('fps', process.env.RBX_FPS || '30')), W = LAND ? 1920 : 1080, H = LAND ? 1080 : 1920;
const MIME = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
await new Promise(ok => server.listen(0, '127.0.0.1', ok)); const PORT = server.address().port;
const exe = process.env.CHROME || ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(f => fs.existsSync(f));
const browser = await puppeteer.launch({ executablePath: exe, headless: 'new', protocolTimeout: 0, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] });
const page = await browser.newPage();
page.on('console', m => { if (!m.text().includes('GL Driver') && !m.text().includes('404') && ['error', 'warn', 'warning'].includes(m.type())) console.log('[page]', m.text()); });
page.on('pageerror', e => { console.log('[page error]', e.message); });
await page.goto(`http://127.0.0.1:${PORT}/lib/page.html`); await page.waitForFunction('window.ready === true');
const jpg = async (fn, ...a) => Buffer.from((await page.evaluate(fn, ...a)).split(',')[1], 'base64');
const done = async (code = 0) => { await browser.close(); server.close(); process.exit(code); };
const loadChars = () => { const d = path.join(ROOT, 'characters'), o = {}; if (fs.existsSync(d)) for (const f of fs.readdirSync(d)) if (f.endsWith('.json')) o[f.slice(0, -5)] = JSON.parse(fs.readFileSync(path.join(d, f))); return o; };

try {
  if (args[0] === 'design' || args[0] === 'sheetchar') {
    const files = args[0] === 'design' ? args.slice(2) : [args[1]], tmp = [];
    for (const [i, f] of files.entries()) { const spec = JSON.parse(fs.readFileSync(path.resolve(f))); const lab = args[0] === 'design' ? 'ABC'[i] : spec.name || 'sheet';
      const b = await jpg((s, l) => window.design(s, l), spec, lab); const p = args[0] === 'design' ? `/tmp/design_${i}.jpg` : path.resolve(f).replace(/\.json$/, '_sheet.jpg'); fs.writeFileSync(p, b); tmp.push(p); }
    if (args[0] === 'design') { const outp = path.join(ROOT, 'videos', args[1], 'character_options.jpg'); fs.mkdirSync(path.dirname(outp), { recursive: true });
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...tmp.flatMap(t => ['-i', t]), '-filter_complex', tmp.length > 1 ? `vstack=inputs=${tmp.length}` : 'null', '-q:v', '3', outp]); console.log(outp); }
    else console.log(tmp[0]);
    await done();
  }
  const slug = args[0], mode = args[1], VD = path.join(ROOT, 'videos', slug);
  const words = JSON.parse(fs.readFileSync(path.join(VD, 'audio', 'words.json')));
  const audioEnd = words.length ? words[words.length - 1].e : 5;
  const scale = parseFloat(opt('scale', mode === 'final' ? '1' : '0.5'));
  const cfg = { shotsUrl: `/videos/${slug}/shots.js`, words, chars: loadChars(), W: Math.round(W * scale / 2) * 2, H: Math.round(H * scale / 2) * 2, FPS, captions: mode !== 'sheet' && !args.includes('--no-captions'), end: audioEnd + .5, ss: parseFloat(opt('ss', ['final', 'cover', 'still'].includes(mode) ? '1.5' : '1')) };
  const table = await page.evaluate(c => window.setup(c), cfg);
  if (mode === 'cues') { const cues = await page.evaluate(() => window.cues()); fs.writeFileSync(path.join(VD, 'audio', 'cues.json'), JSON.stringify(cues, null, 1)); console.log(`${cues.length} cues, ${table.length} shots, ${cfg.end.toFixed(1)}s`); for (const s of table) console.log(String(s.id).padStart(3), s.t0.toFixed(2), (s.t1 - s.t0).toFixed(2) + 's', s.note); }
  if (mode === 'audit' || mode === 'cues') { // physical-sense check (clipping, sitting on air, floating)
    const ids = mode === 'audit' && args[2] && !args[2].startsWith('--') ? args[2].split(',').map(Number) : null;
    const w = await page.evaluate(i => window.audit(i), ids);
    console.log(w.length ? `AUDIT: ${w.length} problem(s) - fix before the final render:\n  ` + w.join('\n  ') : 'AUDIT: no clipping / floating / sitting-on-air found');
  }
  if (mode === 'sheet') { // one mid-frame per shot, labelled, tiled 6 across
    const ids = args[2] && !args[2].startsWith('--') ? args[2].split(',').map(Number) : null, dir = path.join(VD, 'sheet'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); let n = 0;
    for (const s of table) { if (ids && !ids.includes(s.id)) continue; const t = s.t0 + (s.t1 - s.t0) * .6; fs.writeFileSync(path.join(dir, `${String(n++).padStart(3, '0')}.jpg`), await jpg((t, l) => window.renderAt(t, { label: l, q: .8 }), t, `#${s.id} ${t.toFixed(1)}s`)); }
    const cols = Math.min(6, n), rows = Math.ceil(n / cols);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '1', '-i', path.join(dir, '%03d.jpg'), '-vf', `scale=${LAND ? '480:270' : '270:480'},tile=${cols}x${rows}:padding=6:color=white`, '-frames:v', '1', '-q:v', '3', path.join(VD, 'sheet.jpg')]);
    console.log(path.join(VD, 'sheet.jpg'), `(${n} shots)`);
  }
  if (mode === 'still') { const dir = path.join(VD, 'stills'); fs.mkdirSync(dir, { recursive: true }); for (const a of args.slice(2).filter(a => !a.startsWith('--') && !isNaN(a))) { const p = path.join(dir, `t${a}.jpg`); fs.writeFileSync(p, await jpg(t => window.renderAt(t), parseFloat(a))); console.log(p); } }
  if (mode === 'cover') {
    let t = args[2]; const title = args[3] || slug;
    if (!t || t === 'auto') { const s = table[Math.min(1, table.length - 1)]; t = String(s.t0 + (s.t1 - s.t0) * .6); }
    await page.evaluate(c => window.setup(c), { ...cfg, captions: false, W, H });
    const p = path.join(VD, 'out', 'cover.jpg'); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, await jpg((t, ti) => window.renderAt(t, { title: ti, q: .95 }), parseFloat(t), title)); console.log(p);
  }
  if (mode === 'final') {
    const from = parseFloat(opt('from', '0')), to = parseFloat(opt('to', String(cfg.end))), n = Math.ceil((to - from) * FPS);
    const outp = path.join(VD, 'out', opt('out', 'video.mp4')); fs.mkdirSync(path.dirname(outp), { recursive: true });
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-tune', 'animation', '-pix_fmt', 'yuv420p', outp], { stdio: ['pipe', 'inherit', 'inherit'] });
    const t0 = Date.now();
    for (let f = 0; f < n; f++) { const b = await jpg(t => window.renderAt(t, { q: .97 }), from + f / FPS); if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once('drain', r)); if (f % 150 === 0) console.log(`frame ${f}/${n}  ${((Date.now() - t0) / 1000 / (f + 1)).toFixed(2)} s/frame`); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log(outp, `${n} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
} catch (e) { console.error(e); await done(1); }
await done();
