// Renders scene.html frame by frame with Playwright (headless Chromium, SwiftShader WebGL).
//
//   node render.cjs --cut trailer|intro [--lang en|nb] --out <dir> [--stills 1,5.5,12] [--workers 3]
//
// Serves the repo root over a throwaway local http server (the scene links the Lab's font CSS),
// calls window.renderAt(t) for t = i/30 and saves each frame as JPEG q90 at 720x1280.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, a, i, arr) => {
  if (a.startsWith('--')) acc.push([a.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : true]);
  return acc;
}, []));
const CUT = args.cut || 'trailer';
const LANG = args.lang || 'nb';
const OUT = path.resolve(args.out || 'frames');
const WORKERS = Number(args.workers || 3);
const FPS = 30;
const DUR = { trailer: 48, intro: 12 }[CUT];
const REPO = path.resolve(__dirname, '..', '..');

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
function serve() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const p = path.join(REPO, decodeURIComponent(new URL(req.url, 'http://x').pathname));
      if (!p.startsWith(REPO) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' });
      fs.createReadStream(p).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve(srv));
  });
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await serve();
  const url = `http://127.0.0.1:${srv.address().port}/.design/video-01/scene.html?cut=${CUT}&lang=${LANG}`;
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

  let jobs;
  if (args.stills) jobs = String(args.stills).split(',').map((s) => ({ t: Number(s), name: `still-${CUT}-${LANG}-${s}.jpg` }));
  else jobs = Array.from({ length: Math.round(DUR * FPS) }, (_, i) => ({ t: i / FPS, name: `f${String(i).padStart(5, '0')}.jpg` }));

  const t0 = Date.now(); let done = 0;
  async function worker(slice) {
    const page = await browser.newPage({ viewport: { width: 720, height: 1280 }, deviceScaleFactor: 1 });
    page.on('console', (m) => { if (m.type() === 'error') console.error('[page]', m.text()); });
    page.on('pageerror', (e) => console.error('[pageerror]', e.message));
    await page.goto(url);
    await page.evaluate(() => window.__ready);
    for (const j of slice) {
      await page.evaluate((t) => window.renderAt(t), j.t);
      await page.screenshot({ path: path.join(OUT, j.name), type: 'jpeg', quality: 90, clip: { x: 0, y: 0, width: 720, height: 1280 } });
      if (++done % 60 === 0) console.log(`${done}/${jobs.length}  ${((Date.now() - t0) / done).toFixed(0)} ms/frame`);
    }
    await page.close();
  }
  const n = Math.min(WORKERS, jobs.length);
  const slices = Array.from({ length: n }, (_, w) => jobs.filter((_, i) => i % n === w));
  await Promise.all(slices.map(worker));
  console.log(`done ${jobs.length} frames in ${((Date.now() - t0) / 1000).toFixed(1)} s -> ${OUT}`);
  await browser.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
