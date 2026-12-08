// Renders the table3d image set from the video-01 film scene (same avatars, table, lamp, light).
//
//   NODE_PATH=$(npm root -g) node render-table3d.cjs [--out ../../Lab/media/table3d] [--only back,front,busts,write,board,post,json,contact]
//                                                    [--test <dir>]   (renders a few probes into <dir> and stops)
//
// How it works: ../video-01/scene.html is read and its module script is extended with assets.js, which
// runs in the film's own scope. The patched page is served from memory next to the real repo files, so
// the scene, three.js r160 and the fonts are reused, not copied. Every asset comes out of headless
// Chromium (SwiftShader WebGL) as WebP via canvas.toDataURL, so the toolchain is Node + Playwright only.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, a, i, arr) => {
  if (a.startsWith('--')) acc.push([a.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : true]);
  return acc;
}, []));
const REPO = path.resolve(__dirname, '..', '..');
const OUT = path.resolve(__dirname, args.out || '../../Lab/media/table3d');
const ONLY = args.only ? new Set(String(args.only).split(',')) : null;
const want = (k) => !ONLY || ONLY.has(k);

function stagePage() {
  let html = fs.readFileSync(path.join(REPO, '.design/video-01/scene.html'), 'utf8');
  const patch = (a, b) => { if (!html.includes(a)) throw new Error('scene.html changed; cannot patch: ' + a); html = html.replace(a, b); };
  patch("import * as THREE from './three.module.js';", "import * as THREE from '../video-01/three.module.js';");
  patch('new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true })',
    'new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, alpha: true })');
  patch("fetch('logo-lurendreier.svg')", "fetch('../video-01/logo-lurendreier.svg')");
  const assets = fs.readFileSync(path.join(__dirname, 'assets.js'), 'utf8');
  const end = html.lastIndexOf('</script>');
  return html.slice(0, end) + '\n' + assets + '\n' + html.slice(end);
}

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
function serve(stage) {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (u === '/.design/table3d/stage.html') { res.writeHead(200, { 'Content-Type': 'text/html' }); return res.end(stage); }
      const p = path.join(REPO, u);
      if (!p.startsWith(REPO) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' });
      fs.createReadStream(p).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve(srv));
  });
}
const save = (file, dataURL) => { fs.writeFileSync(file, Buffer.from(dataURL.split(',')[1], 'base64')); return fs.statSync(file).size; };

(async () => {
  const srv = await serve(stagePage());
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 720, height: 1280 } });
  page.on('pageerror', (e) => console.error('page error:', e.message));
  page.on('console', (m) => { if (m.type() === 'error') console.error('console:', m.text()); });
  await page.goto(`http://127.0.0.1:${srv.address().port}/.design/table3d/stage.html?cut=trailer&lang=nb`);
  await page.evaluate(() => window.__table3d.ready);

  if (args.test) { // quick probes for framing work
    const dir = path.resolve(args.test); fs.mkdirSync(dir, { recursive: true });
    const probes = String(args.probe || 'back,front,b1,w1').split(',');
    for (const p of probes) {
      let d;
      if (p.startsWith('pf')) d = await page.evaluate(([n, f]) => window.__table3d.postFrame(n, f, 0.9), [Number(p[2]), Number(p.split(':')[1] || 0)]);
      else if (p === 'backboard') d = await page.evaluate(() => window.__table3d.backBoard(0.9));
      else if (p === 'near') d = await page.evaluate(() => window.__table3d.near(0.9));
      else if (p.startsWith('hand')) d = await page.evaluate(([n, r]) => { if (r !== null) window.__table3d.gmRoll = r; return window.__table3d.hand(n, 0.9); }, [Number(p[4]), p.includes('~') ? Number(p.split('~')[1]) : null]);
      else if (p.startsWith('post')) d = await page.evaluate((n) => window.__table3d.post(n, 0.85), Number(p.slice(4)));
      else if (p === 'back') d = await page.evaluate(() => window.__table3d.back(0.9));
      else if (p === 'front') d = await page.evaluate(() => window.__table3d.front(0.9));
      else if (p[0] === 'b') d = await page.evaluate(([n, f]) => window.__table3d.bust(n, f, 0.9), [Number(p[1]), p.split(':')[1] || 'pokerfjes']);
      else if (p[0] === 'w') d = await page.evaluate((n) => window.__table3d.write(n, 0.9), Number(p[1]));
      save(path.join(dir, p.replace(':', '-') + '.webp'), d);
    }
    console.log(JSON.stringify(await page.evaluate(() => ({ ...window.__table3d.layout(), board: window.__table3d.boardLayout(), postCrop: window.__table3d.postCrop }))));
    await browser.close(); srv.close(); return;
  }

  fs.mkdirSync(OUT, { recursive: true });
  const sizes = {};
  const faces = await page.evaluate(() => window.__table3d.faces);
  if (want('back')) sizes['back.webp'] = save(path.join(OUT, 'back.webp'), await page.evaluate(() => window.__table3d.backBoard()));
  if (want('front')) sizes['front.webp'] = save(path.join(OUT, 'front.webp'), await page.evaluate(() => window.__table3d.front()));
  if (want('busts')) for (let n = 1; n <= 8; n++) for (const f of faces) {
    const name = `av-${n}-${f}.webp`; sizes[name] = save(path.join(OUT, name), await page.evaluate(([n, f]) => window.__table3d.bust(n, f), [n, f]));
  }
  if (want('write')) for (let n = 1; n <= 8; n++) {
    const name = `write-${n}.webp`; sizes[name] = save(path.join(OUT, name), await page.evaluate((n) => window.__table3d.write(n), n));
  }
  if (want('board')) {
    sizes['tavle-near.webp'] = save(path.join(OUT, 'tavle-near.webp'), await page.evaluate(() => window.__table3d.near()));
    for (let n = 1; n <= 8; n++) { const name = `tavle-hand-${n}.webp`; sizes[name] = save(path.join(OUT, name), await page.evaluate((n) => window.__table3d.hand(n), n)); }
  }
  if (want('post')) for (let n = 1; n <= 8; n++) {
    const name = `post-${n}.webp`; sizes[name] = save(path.join(OUT, name), await page.evaluate((n) => window.__table3d.post(n), n));
  }
  const layout = await page.evaluate(() => window.__table3d.layout());
  layout.board = await page.evaluate(() => window.__table3d.boardLayout());
  { // the post sprite's frame count, length and crop (the crop is measured on the first render)
    const T = await page.evaluate(() => { if (!window.__table3d.postCrop) window.__table3d.post(1); const P = window.__table3d.POST; return { frames: P.frames, ms: P.ms, land: P.land, crop: window.__table3d.postCrop }; });
    layout.post = T;
  }
  if (want('json')) fs.writeFileSync(path.join(OUT, 'table3d.json'), JSON.stringify(layout, null, 1) + '\n');

  if (want('contact')) { // every asset, read back from disk so the sheet shows what ships
    const files = fs.readdirSync(OUT).filter((f) => f.endsWith('.webp'));
    const blobs = Object.fromEntries(files.map((f) => [f, 'data:image/webp;base64,' + fs.readFileSync(path.join(OUT, f)).toString('base64')]));
    const jpg = await page.evaluate(async ([blobs, layout, faces]) => {
      const img = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = src; });
      const I = {}; for (const [k, v] of Object.entries(blobs)) I[k] = await img(v);
      const W = 2400; const rows = [];
      // 1) the six seat layouts, composited back + people + front, people drawn far to near
      const lay = document.createElement('canvas'); lay.width = 3 * 760; lay.height = 2 * 600; const lg = lay.getContext('2d');
      lg.fillStyle = '#120c08'; lg.fillRect(0, 0, lay.width, lay.height);
      for (let k = 2; k <= 7; k++) {
        const ox = ((k - 2) % 3) * 760 + 20, oy = Math.floor((k - 2) / 3) * 600 + 20;
        lg.drawImage(I['back.webp'], ox, oy);
        const seats = layout.seats[k].map((s, i) => ({ ...s, i })).sort((a, b) => b.z - a.z);
        for (const s of seats) { const n = ((s.i + k) % 8) + 1; const f = faces[(s.i * 3 + k) % faces.length]; lg.drawImage(I[`av-${n}-${f}.webp`], ox + s.x - s.h / 2, oy + s.y - s.h, s.h, s.h); }
        lg.drawImage(I['front.webp'], ox, oy);
        lg.fillStyle = '#9C2A22'; for (const p of [layout.box, layout.near]) { lg.beginPath(); lg.arc(ox + p.x, oy + p.y, 5, 0, 7); lg.fill(); }
      }
      rows.push(lay);
      // 2) busts at 320 px: one row per person
      const bust = document.createElement('canvas'); bust.width = faces.length * 330; bust.height = 8 * 330; const bg = bust.getContext('2d');
      bg.fillStyle = '#3a2a1e'; bg.fillRect(0, 0, bust.width, bust.height);
      for (let n = 1; n <= 8; n++) faces.forEach((f, j) => {
        bg.drawImage(I[`av-${n}-${f}.webp`], j * 330 + 5, (n - 1) * 330 + 5);
        if (n === 1 && j === 0) { bg.strokeStyle = '#D9A93C'; bg.lineWidth = 2; bg.beginPath(); bg.arc(5 + layout.head.cx, 5 + layout.head.cy, layout.head.r, 0, 7); bg.stroke(); }
      });
      rows.push(bust);
      // 3) busts at 48 px tall, and the head-circle crops at 48 px
      const small = document.createElement('canvas'); small.width = faces.length * 2 * 56 + 40; small.height = 8 * 56; const sg = small.getContext('2d');
      sg.fillStyle = '#F4EFE3'; sg.fillRect(0, 0, small.width, small.height);
      const hc = layout.head;
      for (let n = 1; n <= 8; n++) faces.forEach((f, j) => {
        sg.drawImage(I[`av-${n}-${f}.webp`], j * 56 + 4, (n - 1) * 56 + 4, 48, 48);
        sg.drawImage(I[`av-${n}-${f}.webp`], hc.cx - hc.r, hc.cy - hc.r, 2 * hc.r, 2 * hc.r, faces.length * 56 + 40 + j * 56 + 4, (n - 1) * 56 + 4, 48, 48);
      });
      rows.push(small);
      // 4) write sheets, with the page quad outlined in frame 0
      const wr = document.createElement('canvas'); wr.width = 6 * 360; wr.height = 8 * 305; const wg = wr.getContext('2d');
      wg.fillStyle = '#3a2a1e'; wg.fillRect(0, 0, wr.width, wr.height);
      for (let n = 1; n <= 8; n++) {
        wg.drawImage(I[`write-${n}.webp`], 0, (n - 1) * 305);
        if (n === 1) { wg.strokeStyle = '#9C2A22'; wg.lineWidth = 2; wg.beginPath(); layout.pad.forEach(([x, y], i) => i ? wg.lineTo(x, y) : wg.moveTo(x, y)); wg.closePath(); wg.stroke(); }
        for (let f = 1; f < 6; f++) { wg.fillStyle = 'rgba(0,0,0,0.25)'; wg.fillRect(f * 360, (n - 1) * 305, 1, 300); }
      }
      rows.push(wr);
      const scale = rows.map((r) => W / r.width); const Ht = rows.reduce((s, r, i) => s + r.height * scale[i] + 20, 0);
      const out = document.createElement('canvas'); out.width = W; out.height = Math.ceil(Ht); const og = out.getContext('2d');
      og.fillStyle = '#120c08'; og.fillRect(0, 0, W, out.height); let y = 0;
      rows.forEach((r, i) => { og.drawImage(r, 0, y, W, r.height * scale[i]); y += r.height * scale[i] + 20; });
      return out.toDataURL('image/jpeg', 0.85);
    }, [blobs, layout, faces]);
    save(path.join(__dirname, 'contact.jpg'), jpg);
  }
  const total = Object.values(sizes).reduce((a, b) => a + b, 0);
  for (const [k, v] of Object.entries(sizes)) console.log(k.padEnd(28), (v / 1024).toFixed(1) + ' KB');
  if (total) console.log('total', (total / 1024).toFixed(1) + ' KB');
  await browser.close(); srv.close();
})();
