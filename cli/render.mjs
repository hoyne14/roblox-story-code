#!/usr/bin/env node
// Render 3D background plates for Bridge films.
//   node cli/render.mjs list
//   node cli/render.mjs <set|all> <day|golden|night|all> [--out plates] [--aspect 16:9|9:16] [--w W --h H --S 270 --floorY 930 --d 9 --x0 M] [--ss 2] [--preview]
// Writes plates/<set>/<light>/{far.webp, mid.webp, fg.webp, full.jpg, meta.json} via cli/compose.py.
// --preview renders only full.jpg at half size (fast look).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import puppeteer from 'puppeteer-core';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png' };
const argv = process.argv.slice(2), flag = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; }, has = (k) => argv.includes('--' + k);
const pos = argv.filter((a, i) => !a.startsWith('--') && !(i > 0 && argv[i - 1].startsWith('--') && !['preview'].includes(argv[i - 1].slice(2))));

function serve() { return new Promise((res) => { const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), p = path.join(ROOT, u);
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(p).pipe(r); }); s.listen(0, '127.0.0.1', () => res(s)); }); }
function chromePath() { if (process.env.CHROME) return process.env.CHROME; for (const p of ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe']) if (fs.existsSync(p)) return p; throw new Error('Chrome not found: set CHROME=/path/to/chrome'); }

const srv = await serve();
const gpu = process.platform === 'darwin' ? ['--use-angle=metal'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
const browser = await puppeteer.launch({ headless: 'shell', executablePath: chromePath(), protocolTimeout: 1800000, args: [...gpu, '--ignore-gpu-blocklist', '--force-color-profile=srgb', '--no-sandbox'] });
const page = await browser.newPage();
page.on('console', (m) => { const t = m.text(); if (!/GPU stall|GroupMarker|WebGL/.test(t)) console.log('[page]', t); });
page.on('pageerror', (e) => console.error('[pageerror]', e.message));
await page.goto(`http://127.0.0.1:${srv.address().port}/web/index.html`);
await page.waitForFunction('window.__ready===true||!!window.__error', { timeout: 300000 });
const err = await page.evaluate(() => window.__error); if (err) { console.error(err); process.exit(1); }
const names = await page.evaluate(() => window.SET_NAMES);

try {
  if (pos[0] === 'list' || !pos[0]) { for (const n of names) { const i = await page.evaluate((n) => window.setInfo(n), n); console.log(`${n.padEnd(14)} ${i.interior ? 'interior' : 'exterior'}  lights: ${i.lights.join(', ')}  - ${i.title}`); } }
  else {
    const sets = pos[0] === 'all' ? names : pos[0].split(',');
    for (const set of sets) {
      const info = await page.evaluate((n) => window.setInfo(n), set);
      const lights = !pos[1] || pos[1] === 'all' ? info.lights : pos[1].split(',');
      for (const light of lights) {
        const tall = flag('aspect', '16:9') === '9:16', pl = info.plate || {};
        const W = +flag('w', tall ? 2160 : (pl.w ?? 3840)), H = +flag('h', tall ? 1920 : 1080), S = +flag('S', 270), floorY = +flag('floorY', tall ? 1560 : 930), d = +flag('d', pl.d ?? 6.5);
        const x0 = flag('x0') != null ? +flag('x0') : (pl.cx ?? 0) - W / S / 2, ss = has('preview') ? 0.5 : +flag('ss', 2);
        const out = path.resolve(flag('out', path.join(ROOT, 'plates')), set + (tall ? '-tall' : ''), light), raw = path.join(out, 'raw'); fs.mkdirSync(raw, { recursive: true });
        const passes = has('preview') ? ['full'] : ['full', 'far', 'nofg', 'maskMid', 'maskFg'];
        const t0 = Date.now(); let hasFg = true;
        for (const pass of passes) {
          if (!hasFg && (pass === 'nofg' || pass === 'maskFg')) continue;
          const r = await page.evaluate((o) => window.renderPass(o), { set, light, pass, W: Math.round(W * ss), H: Math.round(H * ss), S: S * ss, floorY: floorY * ss, d, x0, dbg: { ao: has('ao') } });
          hasFg = r.hasFg; fs.writeFileSync(path.join(raw, pass + '.png'), Buffer.from(r.url.split(',')[1], 'base64'));
        }
        const meta = { set, light, title: info.title, interior: info.interior, W, H, S, floorY, d, x0, x1: x0 + W / S, hasFg, aspect: tall ? '9:16' : '16:9' };
        fs.writeFileSync(path.join(out, 'meta.json'), JSON.stringify(meta, null, 1));
        const py = spawnSync('python3', [path.join(ROOT, 'cli', 'compose.py'), out, has('preview') ? 'preview' : 'full'], { stdio: 'inherit' });
        if (py.status) throw new Error('compose failed');
        console.log(`${set}/${light}: ${((Date.now() - t0) / 1000).toFixed(1)} s -> ${path.relative(process.cwd(), out)}`);
      }
    }
  }
} finally { await browser.close(); srv.close(); }
