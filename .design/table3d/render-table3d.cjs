// Renders the table3d image set from the video-01 film scene (same avatars, table, lamp, light).
//
//   NODE_PATH=$(npm root -g) node render-table3d.cjs [--out ../../Lab/media/table3d] [--only back,front,busts,write,board,post,json,contact]
//                                                    [--test <dir>]   (renders a few probes into <dir> and stops)
//                                                    [--look <name>]  (re-lights the room for a look; see below)
//
// --look nattmote|hyttekveld|sendetid|rosetrykk|hoylytt|utslag|svarthvitt|kryssord|snakkeboble|napp|hull|maska|tampen|falsk (2026-12-09 to -11, .design/looks/spec.md): the same room, camera and
// seats, re-lit and re-tinted by looks/<name>.js, which runs after assets.js and kit.js with the look's palette
// from DesignSystem/tokens.json as LOOK. Only the three room pictures are written (back, front, tavle-near), to
// ../../Lab/media/table3d-<name>; the cast, the kit and table3d.json stay shared with Protokoll.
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
const LOOKNAME = typeof args.look === 'string' ? args.look : null;
if (LOOKNAME && !/^[a-z]+$/.test(LOOKNAME)) throw new Error('--look takes a look name');
const OUT = path.resolve(__dirname, args.out || (LOOKNAME ? `../../Lab/media/table3d-${LOOKNAME}` : '../../Lab/media/table3d'));
const ONLY = args.only ? new Set(String(args.only).split(',')) : null;
const want = (k) => !ONLY || ONLY.has(k);

function stagePage() {
  let html = fs.readFileSync(path.join(REPO, '.design/video-01/scene.html'), 'utf8');
  const patch = (a, b) => { if (!html.includes(a)) throw new Error('scene.html changed; cannot patch: ' + a); html = html.replace(a, b); };
  patch("import * as THREE from './three.module.js';", "import * as THREE from '../video-01/three.module.js';");
  patch('new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true })',
    'new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, alpha: true })');
  patch("fetch('logo-lurendreier.svg')", "fetch('../video-01/logo-lurendreier.svg')");
  let assets = fs.readFileSync(path.join(__dirname, 'assets.js'), 'utf8') + '\n' + fs.readFileSync(path.join(__dirname, 'kit.js'), 'utf8');
  if (LOOKNAME) {
    const sk = JSON.parse(fs.readFileSync(path.join(REPO, 'DesignSystem/tokens.json'), 'utf8')).skins[LOOKNAME];
    if (!sk || sk.meta.extends !== 'protokoll') throw new Error(`tokens.json has no look skins.${LOOKNAME}`);
    const LOOK = { name: LOOKNAME, palette: sk.palette, own: sk.own || {} };
    assets += `\nconst LOOK = ${JSON.stringify(LOOK)};\n` + fs.readFileSync(path.join(__dirname, 'looks', 'common.js'), 'utf8')
      + '\n' + fs.readFileSync(path.join(__dirname, 'looks', `${LOOKNAME}.js`), 'utf8');
  }
  const end = html.lastIndexOf('</script>');
  return html.slice(0, end) + '\n' + assets + '\n' + html.slice(end);
}

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp' };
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
      else if (p.startsWith('kit:')) { const r = await page.evaluate((f) => window.__table3d.kitBust(f, 0.9), p.slice(4)); save(path.join(dir, p.replace(':', '-') + '-base.webp'), r.base); save(path.join(dir, p.replace(':', '-') + '-mask.png'), r.mask); for (const [k, v] of Object.entries(r.opts)) save(path.join(dir, p.replace(':', '-') + '-' + k + '.webp'), v); continue; }
      else if (p[0] === 'b') d = await page.evaluate(([n, f]) => window.__table3d.bust(n, f, 0.9), [Number(p[1]), p.split(':')[1] || 'pokerfjes']);
      else if (p[0] === 'w') d = await page.evaluate((n) => window.__table3d.write(n, 0.9), Number(p[1]));
      save(path.join(dir, p.replace(':', '-') + '.webp'), d);
    }
    console.log(JSON.stringify(await page.evaluate(() => ({ ...window.__table3d.layout(), board: window.__table3d.boardLayout(), postCrop: window.__table3d.postCrop }))));
    await browser.close(); srv.close(); return;
  }

  if (LOOKNAME) { // a look: the three room pictures only, into its own folder
    fs.mkdirSync(OUT, { recursive: true }); const sizes = {};
    for (const [file, fn] of [['back.webp', 'backBoard'], ['front.webp', 'front'], ['tavle-near.webp', 'near']]) {
      sizes[file] = save(path.join(OUT, file), await page.evaluate((f) => window.__table3d[f](), fn));
    }
    console.log(JSON.stringify({ look: LOOKNAME, out: path.relative(REPO, OUT), sizes }));
    await browser.close(); srv.close(); return;
  }
  fs.mkdirSync(OUT, { recursive: true }); const KD = path.join(OUT, 'kit'); fs.mkdirSync(KD, { recursive: true });
  const sizes = {};
  const put = (name, url) => { sizes[name] = save(path.join(OUT, name), url); };
  const faces = await page.evaluate(() => window.__table3d.faces);
  if (want('back')) put('back.webp', await page.evaluate(() => window.__table3d.backBoard()));
  if (want('front')) put('front.webp', await page.evaluate(() => window.__table3d.front()));
  if (want('board')) put('tavle-near.webp', await page.evaluate(() => window.__table3d.near()));
  const putKit = (pre, r) => { put(`kit/${pre}-base.webp`, r.base); put(`kit/${pre}-mask.png`, r.mask); for (const [k, v] of Object.entries(r.opts || {})) put(`kit/${pre}-${k}.webp`, v); };
  if (want('busts')) for (const f of faces) { putKit(`bust-${f}`, await page.evaluate((f) => window.__table3d.kitBust(f), f)); console.error('bust', f); }
  if (want('write')) putKit('write', await page.evaluate(() => window.__table3d.kitWrite()));
  if (want('post')) putKit('post', await page.evaluate(() => window.__table3d.kitPost()));
  if (want('board')) putKit('hand', await page.evaluate(() => window.__table3d.kitHand()));
  // the pre-kit sprites (one finished picture per cast member) are gone: drop any left on disk
  for (const f of fs.readdirSync(OUT)) if (/^(av-|write-|post-|tavle-hand-)\d/.test(f)) fs.unlinkSync(path.join(OUT, f));
  const layout = await page.evaluate(() => window.__table3d.layout());
  layout.board = await page.evaluate(() => window.__table3d.boardLayout());
  { // the post sprite's frame count, length and crop (the crop is measured on the render)
    const T = await page.evaluate(() => { if (!window.__table3d.postCrop) window.__table3d.kitPost(); const P = window.__table3d.POST; return { frames: P.frames, ms: P.ms, land: P.land, crop: window.__table3d.postCrop }; });
    layout.post = T;
  }
  if (want('json')) fs.writeFileSync(path.join(OUT, 'table3d.json'), JSON.stringify(layout, null, 1) + '\n');

  if (want('contact')) { // composed with the app's own compositor (Lab/js/avatar.js), from the files on disk
    const rd = (f) => 'data:image/' + (f.endsWith('.png') ? 'png' : 'webp') + ';base64,' + fs.readFileSync(path.join(OUT, f)).toString('base64');
    const files = ['back.webp', 'front.webp', ...fs.readdirSync(KD).map((f) => 'kit/' + f)];
    const blobs = Object.fromEntries(files.map((f) => [f, rd(f)]));
    const jpg = await page.evaluate(async ([blobs, layout, faces]) => {
      const AV = await import('/Lab/js/avatar.js');
      const tok = await (await fetch('/DesignSystem/tokens.json')).json(); const pal = tok.color.avatar;
      const img = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = src; });
      const data = async (f) => { const i = await img(blobs[f]); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, c.width, c.height); };
      const D = {}; const get = async (f) => (D[f] ??= await data(f));
      const compose = async (v, seat, kind, face) => {
        const F = AV.avFiles(v, kind, face); const base = await get(F.base), mask = await get(F.mask);
        const opts = []; for (const o of F.opts) opts.push(await get(o.file));
        const t = AV.avTints(v, seat, pal); const c = document.createElement('canvas'); c.width = base.width; c.height = base.height;
        const g = c.getContext('2d'); const out = g.createImageData(base.width, base.height);
        AV.avMix(out.data, base.data, mask.data, t, opts.map((d, i) => ({ data: d.data, tint: F.opts[i].tint ? t.hair : null }))); g.putImageData(out, 0, 0); return c;
      };
      const I = { back: await img(blobs['back.webp']), front: await img(blobs['front.webp']) };
      const [LW, LH] = layout.size; const W = 2400; const rows = [];
      // 1) the six seat layouts (back + composed presets + front), far to near
      const lay = document.createElement('canvas'); lay.width = 3 * (LW + 40); lay.height = 2 * (LH + 40); const lg = lay.getContext('2d');
      lg.fillStyle = '#120c08'; lg.fillRect(0, 0, lay.width, lay.height);
      for (let k = 2; k <= 7; k++) {
        const ox = ((k - 2) % 3) * (LW + 40) + 20, oy = Math.floor((k - 2) / 3) * (LH + 40) + 20;
        lg.drawImage(I.back, ox, oy, LW, LH);
        const seats = layout.seats[k].map((s, i) => ({ ...s, i })).sort((a, b) => b.z - a.z);
        for (const s of seats) { const seat = (s.i + k) % 8; const f = faces[(s.i * 3 + k) % faces.length]; lg.drawImage(await compose(AV.avPreset(seat), seat, 'bust', f), ox + s.x - s.h / 2, oy + s.y - s.h, s.h, s.h); }
        lg.drawImage(I.front, ox, oy, LW, LH);
      }
      rows.push(lay);
      // 2) the eight presets in every face
      const B = 330; const bust = document.createElement('canvas'); bust.width = faces.length * B; bust.height = 8 * B; const bg = bust.getContext('2d');
      bg.fillStyle = '#3a2a1e'; bg.fillRect(0, 0, bust.width, bust.height);
      for (let n = 0; n < 8; n++) for (let j = 0; j < faces.length; j++) bg.drawImage(await compose(AV.avPreset(n), n, 'bust', faces[j]), j * B + 5, n * B + 5, B - 10, B - 10);
      rows.push(bust);
      // 3) the kit: every hairstyle, beard, glasses, skin tone and hair colour on one person
      const kitRows = [
        AV.AV_HAIR.map((_, h) => ({ ...AV.avPreset(0), h })),
        [...AV.AV_BEARD.map((_, b) => ({ ...AV.avPreset(3), b })), ...AV.AV_GLASSES.map((_, g) => ({ ...AV.avPreset(5), g }))],
        Array.from({ length: AV.AV_SKINS }, (_, s) => ({ ...AV.avPreset(1), s, h: 9, c: 0 })),
        Array.from({ length: AV.AV_HAIRCOLS }, (_, c) => ({ ...AV.avPreset(6), c, h: 6 })),
      ];
      const KB = 180; const kc = document.createElement('canvas'); kc.width = 13 * KB; kc.height = kitRows.length * KB; const kg = kc.getContext('2d');
      kg.fillStyle = '#F4EFE3'; kg.fillRect(0, 0, kc.width, kc.height);
      for (let r = 0; r < kitRows.length; r++) for (let i = 0; i < kitRows[r].length; i++) kg.drawImage(await compose(kitRows[r][i], (r * 3 + i) % 8, 'bust', 'pokerfjes'), i * KB, r * KB, KB, KB);
      rows.push(kc);
      // 4) the writing loop, the post strip and the Chair's hand for one look
      const w1 = await compose(AV.avPreset(2), 2, 'write'); rows.push(w1);
      const p1 = await compose(AV.avPreset(4), 4, 'post'); rows.push(p1);
      const h1 = await compose(AV.avPreset(7), 7, 'hand'); rows.push(h1);
      const scale = rows.map((r) => Math.min(1, W / r.width) * (r.width < W ? W / r.width : 1));
      const Ht = rows.reduce((s, r, i) => s + r.height * scale[i] + 20, 0);
      const out = document.createElement('canvas'); out.width = W; out.height = Math.ceil(Ht); const og = out.getContext('2d');
      og.fillStyle = '#120c08'; og.fillRect(0, 0, W, out.height); let y = 0;
      rows.forEach((r, i) => { og.drawImage(r, 0, y, r.width * scale[i], r.height * scale[i]); y += r.height * scale[i] + 20; });
      return out.toDataURL('image/jpeg', 0.82);
    }, [blobs, layout, faces]);
    save(path.join(__dirname, 'contact.jpg'), jpg);
  }
  const total = Object.values(sizes).reduce((a, b) => a + b, 0);
  for (const [k, v] of Object.entries(sizes)) console.log(k.padEnd(28), (v / 1024).toFixed(1) + ' KB');
  if (total) console.log('total', (total / 1024).toFixed(1) + ' KB');
  await browser.close(); srv.close();
})();
