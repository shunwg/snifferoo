#!/usr/bin/env node
// inventory.mjs — catalogue every design asset the team can draw on, across installed skills,
// plugins, the astryx CLI and the project itself. Zero dependencies (Playwright optional, for the
// contact-sheet PNG). Read-only on everything it scans.
//
//   node inventory.mjs --project <dir> --out <dir> [--no-png]
//
// Writes <out>/inventory.json (machine), <out>/inventory.md (what agents read),
// <out>/inventory.html and, when Playwright is present, <out>/inventory.png (what people look at).
import { readFileSync, readdirSync, statSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, basename, extname, resolve, relative } from 'node:path';
import { execFileSync } from 'node:child_process';
import { homedir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const PROJECT = resolve(arg('--project', process.cwd()));
const OUT = resolve(arg('--out', join(PROJECT, '.design', 'inventory')));
const WANT_PNG = !process.argv.includes('--no-png');
mkdirSync(OUT, { recursive: true });

const isDir = (p) => { try { return statSync(p).isDirectory(); } catch { return false; } };
const ls = (p) => { try { return readdirSync(p); } catch { return []; } };
const read = (p) => { try { return readFileSync(p, 'utf8'); } catch { return ''; } };
function walk(dir, depth = 6, out = []) {
  if (depth < 0) return out;
  for (const n of ls(dir)) {
    if (n === '.git' || n === 'node_modules') continue;
    const p = join(dir, n);
    isDir(p) ? walk(p, depth - 1, out) : out.push(p);
  }
  return out;
}
function frontmatter(md) {
  const m = /^---\n([\s\S]*?)\n---/.exec(md); if (!m) return {};
  const o = {}; let key = null;
  for (const line of m[1].split('\n')) {
    const kv = /^([\w-]+):\s*(.*)$/.exec(line);
    if (kv) { key = kv[1]; o[key] = kv[2].replace(/^["'>-]+\s*|["']$/g, ''); }
    else if (key && /^\s+/.test(line)) o[key] = (o[key] + ' ' + line.trim()).trim();
  }
  return o;
}
const firstLine = (md) => (md.replace(/^---[\s\S]*?---/, '').split('\n').map((l) => l.trim())
  .find((l) => l && !l.startsWith('#') && !l.startsWith('<!--') && !l.startsWith('|')) || '').slice(0, 160);

// ---------- 1. skills, wherever they are installed ----------
const DESIGN_RE = /\b(design\w*|ui|ux|frontend|css|visual|motion|animat\w*|lottie|themes?|typograph\w*|fonts?|icons?|svg|illustrat\w*|layout|accessib\w*|wcag|slop|websites?|landing|critique|figures?|microcopy|game feel|draw\w*|pointer)\b/gi;
const NOT_DESIGN_RE = /financ|market (research|study|primer)|legal|contract|nda\b|journal|DSR|google drive|cowork plugin|gstack|portfolio review|deep research|ancillary/i;
const designScore = (name, desc) => (DESIGN_RE.test(name) ? 2 : 0) + new Set((desc.match(DESIGN_RE) || []).map((w) => w.toLowerCase())).size;
const roots = [
  ['project', join(PROJECT, '.claude', 'skills')],
  ['user', join(homedir(), '.claude', 'skills')],
  ['plugins', join(homedir(), '.claude', 'plugins')],
];
const seen = new Map();
for (const [origin, root] of roots) {
  for (const f of walk(root, 7).filter((p) => basename(p) === 'SKILL.md')) {
    const dir = resolve(f, '..');
    if (dir.split('/').includes('scripts') || dir.includes('/fixtures/')) continue;
    const fm = frontmatter(read(f));
    const name = fm.name || basename(dir);
    const plugin = /\/([^/.][^/]*)\/skills\/[^/]+$/.exec(dir)?.[1];
    const id = plugin ? `${plugin}:${name}` : name;
    if (seen.has(id) && origin !== 'project') continue; // project copy wins
    const desc = fm.description || '';
    DESIGN_RE.lastIndex = 0;
    if (designScore(name, desc) < 2 || NOT_DESIGN_RE.test(desc) || /^(reference-|gstack|_gstack)/.test(name)) continue;
    const files = walk(dir, 5);
    const by = (re) => files.filter((p) => re.test(p));
    seen.set(id, {
      id, origin: plugin ? `${origin} (plugin ${plugin})` : origin, dir, description: desc.slice(0, 300),
      counts: {
        references: by(/\.md$/).length - 1, scripts: by(/\.(mjs|js|py|sh|ts)$/).filter((p) => !/test|fixture/.test(p)).length,
        images: by(/\.(png|jpe?g|webp|gif|svg)$/i).filter((p) => !/fixture/.test(p)).length,
        data: by(/\.(json|ya?ml|csv)$/).length,
      },
      scripts: by(/scripts\/[^/]+\.(mjs|js|py|sh)$/).filter((p) => !/test/.test(p)).map((p) => relative(dir, p)),
    });
  }
}
const skills = [...seen.values()].sort((a, b) => a.id.localeCompare(b.id));

// ---------- 2. catalogues inside the big skills ----------
const catalogs = {};
const S = (n) => skills.find((s) => s.id === n || s.id.endsWith(':' + n));
const hallmark = S('hallmark');
if (hallmark) {
  const tdir = join(hallmark.dir, 'references', 'themes');
  catalogs.hallmarkThemes = ls(tdir).filter((n) => n.endsWith('.md') && n !== 'README.md').map((n) => {
    const slug = n.replace('.md', ''); const md = read(join(tdir, n));
    const jpg = join(tdir, slug + '.jpg');
    return { slug, line: firstLine(md), preview: existsSync(jpg) ? jpg : null };
  });
  catalogs.hallmarkShapes = ls(join(hallmark.dir, 'references', 'macrostructures')).map((n) => n.replace(/^\d+-|\.md$/g, ''));
  catalogs.hallmarkGenres = ls(join(hallmark.dir, 'references', 'genres')).map((n) => n.replace('.md', ''));
}
const imp = S('impeccable');
if (imp) catalogs.impeccableCommands = [...read(join(imp.dir, 'SKILL.md')).matchAll(/^\| `([a-z]+)[^`]*` \| (\w+) \| ([^|]+)\|/gm)]
  .map((m) => ({ cmd: m[1], group: m[2], what: m[3].trim() }));
const aww = S('awwwards');
if (aww) catalogs.awwwardsReferences = ls(join(aww.dir, 'references')).map((n) => n.replace('.md', ''));
const uns = S('unslop');
if (uns) catalogs.unslopRuleSections = ls(join(uns.dir, 'scripts', 'rules')).filter((n) => n !== 'index.mjs').map((n) => n.replace('.mjs', '').toUpperCase());
for (const s of skills) { // any other skill that ships a themes/ folder (theme-factory and friends)
  if (s === hallmark) continue;
  const t = join(s.dir, 'themes');
  if (isDir(t)) catalogs[`${s.id}Themes`] = ls(t).map((n) => n.replace(extname(n), ''));
}

// ---------- 3. the astryx CLI ----------
function astryx(...a) {
  try { return JSON.parse(execFileSync('astryx', [...a, '--json'], { cwd: OUT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 60000 })).data; }
  catch { return null; }
}
const ax = { available: false };
const axThemes = astryx('theme', 'list');
if (axThemes) {
  ax.available = true;
  ax.themes = axThemes.map((t) => ({ slug: t.slug, line: (t.description || '').slice(0, 140) }));
  const tpl = astryx('template') || [];
  ax.pageTemplates = tpl.filter((t) => t.type === 'page').map((t) => t.name);
  ax.blockTemplates = tpl.filter((t) => t.type === 'block').length;
  const comps = astryx('component', '--list')?.components || {};
  ax.componentGroups = Object.fromEntries(Object.entries(comps).map(([g, v]) => [g, v.map((c) => c.name || c)]));
  ax.components = Object.values(comps).flat().length;
  ax.docs = (astryx('docs', '--list') || []).map((d) => d.topic);
}

// ---------- 4. the project's own assets ----------
const pfiles = walk(PROJECT, 6).filter((p) => !/\/\.claude\/|\/dist\/|\/\.design\//.test(p));
const pick = (re) => pfiles.filter((p) => re.test(p)).map((p) => relative(PROJECT, p));
const imgDirs = {};
for (const p of pick(/\.png$/i)) { const d = p.split('/').slice(0, -1).join('/'); (imgDirs[d] ||= []).push(p); }
const screenDir = Object.entries(imgDirs).sort((a, b) => b[1].length - a[1].length)[0];
const project = {
  root: PROJECT,
  designAuthority: ['DESIGN.md', 'design.md', 'DESIGN-DIRECTION.md', 'PRD.md', 'CLAUDE.md', 'AGENTS.md'].filter((f) => existsSync(join(PROJECT, f))),
  tokenSources: pick(/(^|\/)(tokens|design-tokens|theme)\.(json|ts|js)$/i).filter((p) => !/node_modules|Resources\/deck/.test(p)),
  lottie: pick(/\.json$/).filter((p) => { const t = read(join(PROJECT, p)).slice(0, 400); return /"v"\s*:\s*"\d/.test(t) && /"layers"|"fr"/.test(t); }),
  fonts: pick(/\.(woff2?|ttf|otf)$/i).concat(pick(/fonts?\.css$/i)),
  audio: pick(/\.(ogg|mp3|wav|m4a)$/i),
  icons: pick(/\.svg$/i).concat(pick(/icon[^/]*\.png$/i)),
  screenshots: screenDir ? { dir: screenDir[0], files: screenDir[1].sort() } : null,
  assetRegisters: pick(/(^|\/)(ASSETS|CREDITS|SCREENS)\.md$/),
};

// ---------- write ----------
const inv = { generated: new Date().toISOString(), project, skills, catalogs, astryx: ax,
  connectors: 'Not discoverable from disk: the lead checks its own tool list for design connectors (Figma, Canva, …) and adds them to the brief.' };
writeFileSync(join(OUT, 'inventory.json'), JSON.stringify(inv, null, 2));

const md = [];
md.push(`# Design asset inventory`, ``, `Generated ${inv.generated} for \`${PROJECT}\`. Everything below exists on this machine now.`, ``);
md.push(`## Project (authority first)`, ``, `| Kind | What |`, `|---|---|`,
  `| Design authority | ${project.designAuthority.join(', ') || '—'} |`, `| Token source | ${project.tokenSources.join(', ') || '—'} |`,
  `| Lottie | ${project.lottie.length}: ${project.lottie.map((p) => basename(p, '.json')).join(', ') || '—'} |`,
  `| Fonts | ${project.fonts.join(', ') || '—'} |`, `| Audio | ${project.audio.length} file(s) |`, `| Icons | ${project.icons.join(', ') || '—'} |`,
  `| Screenshots | ${project.screenshots ? `${project.screenshots.files.length} in ${project.screenshots.dir}` : '—'} |`,
  `| Asset registers | ${project.assetRegisters.join(', ') || '—'} |`, ``);
md.push(`## Design skills (${skills.length})`, ``, `| Skill | From | Refs | Scripts | Images | What it is for |`, `|---|---|---|---|---|---|`);
for (const s of skills) md.push(`| \`${s.id}\` | ${s.origin} | ${s.counts.references} | ${s.counts.scripts} | ${s.counts.images} | ${s.description.replace(/\|/g, '/').slice(0, 150)} |`);
md.push(``, `Paths: ` + skills.map((s) => `\`${s.id}\` → \`${s.dir}\``).join(' · '), ``);
if (catalogs.hallmarkThemes) md.push(`## hallmark themes (${catalogs.hallmarkThemes.length}, preview jpg each)`, ``, catalogs.hallmarkThemes.map((t) => `**${t.slug}**`).join(' · '), ``,
  `Page shapes (${catalogs.hallmarkShapes.length}): ${catalogs.hallmarkShapes.join(', ')}. Genres: ${catalogs.hallmarkGenres.join(', ')}.`, ``);
if (catalogs.impeccableCommands) md.push(`## impeccable commands (${catalogs.impeccableCommands.length})`, ``, catalogs.impeccableCommands.map((c) => `\`${c.cmd}\` (${c.group}): ${c.what}`).join(' · '), ``);
if (catalogs.awwwardsReferences) md.push(`## awwwards references`, ``, catalogs.awwwardsReferences.join(', '), ``);
if (catalogs.unslopRuleSections) md.push(`## unslop detector sections`, ``, catalogs.unslopRuleSections.join(', '), ``);
for (const [k, v] of Object.entries(catalogs)) if (k.endsWith('Themes') && k !== 'hallmarkThemes') md.push(`## ${k.replace(/Themes$/, '')} themes (${v.length})`, ``, v.join(', '), ``);
if (ax.available) {
  md.push(`## astryx CLI — patterns to borrow, not a library to add`, ``,
    `${ax.components} components · ${ax.pageTemplates.length} page templates · ${ax.blockTemplates} block templates · ${ax.themes.length} themes · ${ax.docs.length} doc topics.`, ``,
    `Themes: ${ax.themes.map((t) => t.slug).join(', ')}.`, ``, `Page templates: ${ax.pageTemplates.join(', ')}.`, ``,
    `Component groups: ${Object.entries(ax.componentGroups).map(([g, v]) => `${g} (${v.join(', ')})`).join('; ')}.`, ``,
    `Docs: ${ax.docs.join(', ')}. Read any of them with \`astryx component <Name>\`, \`astryx template <name>\`, \`astryx docs <topic>\`.`, ``);
} else md.push(`## astryx CLI`, ``, `Not installed: its patterns are unavailable this run.`, ``);
md.push(`## Connectors`, ``, inv.connectors, ``);
writeFileSync(join(OUT, 'inventory.md'), md.join('\n'));

// ---------- contact sheet ----------
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fileUrl = (p) => pathToFileURL(p).href;
const chips = (arr) => arr.map((x) => `<span class="chip">${esc(x)}</span>`).join('');
const html = `<!doctype html><meta charset="utf-8"><title>Design asset inventory</title>
<style>
:root{--bg:#f6f5f2;--ink:#141414;--mute:#5d5d5d;--line:#d9d6cf;--card:#fff}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:14px/1.45 system-ui,sans-serif;padding:32px;width:1600px}
h1{font-size:34px;margin:0 0 4px}h2{font-size:19px;margin:30px 0 10px;border-top:1px solid var(--line);padding-top:16px}
.mute{color:var(--mute)}.grid{display:grid;gap:10px}.skills{grid-template-columns:repeat(4,1fr)}
.card{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:12px}
.card b{font-size:15px}.n{font-variant-numeric:tabular-nums;color:var(--mute);font-size:12px;margin:4px 0}
.themes{grid-template-columns:repeat(10,1fr)}.themes figure{margin:0}.themes img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:6px;border:1px solid var(--line);display:block}
.themes figcaption{font-size:12px;margin-top:3px}.chip{display:inline-block;border:1px solid var(--line);background:var(--card);border-radius:99px;padding:1px 9px;margin:2px;font-size:12px}
.screens{grid-template-columns:repeat(13,1fr)}.screens img{width:100%;border-radius:6px;border:1px solid var(--line)}
.stats{display:flex;gap:28px;margin:8px 0}.stats div{font-size:13px}.stats b{display:block;font-size:28px}
</style>
<h1>Design asset inventory</h1><div class="mute">${esc(PROJECT)} · ${esc(inv.generated.slice(0, 16).replace('T', ' '))} UTC</div>
<div class="stats"><div><b>${skills.length}</b>design skills</div><div><b>${catalogs.hallmarkThemes?.length || 0}</b>hallmark themes</div>
<div><b>${ax.components || 0}</b>astryx components</div><div><b>${(ax.pageTemplates?.length || 0) + (ax.blockTemplates || 0)}</b>astryx templates</div>
<div><b>${project.lottie.length}</b>project Lottie</div><div><b>${project.screenshots?.files.length || 0}</b>project screens</div></div>
<h2>Design skills and plugins</h2><div class="grid skills">${skills.map((s) => `<div class="card"><b>${esc(s.id)}</b>
<div class="n">${esc(s.origin)} · ${s.counts.references} refs · ${s.counts.scripts} scripts · ${s.counts.images} images</div>
<div class="mute">${esc(s.description.slice(0, 140))}</div></div>`).join('')}</div>
${catalogs.hallmarkThemes ? `<h2>hallmark: ${catalogs.hallmarkThemes.length} themes</h2><div class="grid themes">${catalogs.hallmarkThemes.map((t) => `<figure>${t.preview ? `<img src="${fileUrl(t.preview)}">` : ''}<figcaption>${esc(t.slug)}</figcaption></figure>`).join('')}</div>
<p><b>Page shapes:</b> ${chips(catalogs.hallmarkShapes)}</p>` : ''}
${catalogs.impeccableCommands ? `<h2>impeccable: ${catalogs.impeccableCommands.length} commands</h2><p>${chips(catalogs.impeccableCommands.map((c) => c.cmd))}</p>` : ''}
${catalogs.awwwardsReferences ? `<h2>awwwards references</h2><p>${chips(catalogs.awwwardsReferences)}</p>` : ''}
${catalogs.unslopRuleSections ? `<h2>unslop detector sections</h2><p>${chips(catalogs.unslopRuleSections)}</p>` : ''}
${Object.entries(catalogs).filter(([k]) => k.endsWith('Themes') && k !== 'hallmarkThemes').map(([k, v]) => `<h2>${esc(k.replace(/Themes$/, ''))} themes</h2><p>${chips(v)}</p>`).join('')}
${ax.available ? `<h2>astryx CLI: ${ax.components} components · ${ax.pageTemplates.length} page + ${ax.blockTemplates} block templates · ${ax.themes.length} themes</h2>
<p><b>Themes:</b> ${chips(ax.themes.map((t) => t.slug))}</p><p><b>Page templates:</b> ${chips(ax.pageTemplates)}</p>
<p><b>Components:</b> ${chips(Object.values(ax.componentGroups).flat())}</p><p><b>Docs:</b> ${chips(ax.docs)}</p>` : ''}
<h2>Project assets</h2><p><b>Authority:</b> ${chips(project.designAuthority)} <b>Tokens:</b> ${chips(project.tokenSources)}</p>
<p><b>Lottie:</b> ${chips(project.lottie.map((p) => basename(p, '.json')))} <b>Fonts:</b> ${chips(project.fonts.map((p) => basename(p)))} <b>Icons:</b> ${chips(project.icons.map((p) => basename(p)))} <b>Audio:</b> ${project.audio.length}</p>
${project.screenshots ? `<div class="grid screens">${project.screenshots.files.map((f) => `<img title="${esc(basename(f))}" src="${fileUrl(join(PROJECT, f))}">`).join('')}</div>` : ''}`;
writeFileSync(join(OUT, 'inventory.html'), html);

if (WANT_PNG) {
  try {
    const { chromium } = createRequire(import.meta.url)('playwright');
    const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1664, height: 1000 } });
    await p.goto(pathToFileURL(join(OUT, 'inventory.html')).href); await p.waitForLoadState('networkidle');
    await p.screenshot({ path: join(OUT, 'inventory.png'), fullPage: true }); await b.close();
  } catch (e) { console.error('contact sheet PNG skipped:', e.message.split('\n')[0]); }
}
console.log(`inventory: ${skills.length} design skills · ${catalogs.hallmarkThemes?.length || 0} hallmark themes · astryx ${ax.available ? `${ax.components} components, ${ax.pageTemplates.length + ax.blockTemplates} templates` : 'absent'} · ${project.lottie.length} Lottie → ${OUT}`);
