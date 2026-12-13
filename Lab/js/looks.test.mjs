// looks.test.mjs — the styles under «Stil» (2026-12-09 and -10, .design/looks/spec.md).
// The looks ride on Protokoll's structure: <html data-skin="protokoll" data-look="…">.
// These pin the mapping, the tokens a look must declare, the faces it needs, and the
// rules its CSS lives by (tokens only, a Reduced Motion end state). Screens are looked
// at separately; a green test here is not a finished look.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { STR } from "./state.js";
import { LK_DEFAULT, LK_LOOKS, LK_STYLES, LK_ROOMS, lkValid, lkAttrs, lkFromAttrs, lkLabelKey, lkRoom } from "./looks.js";
import { t3Board, t3TallyLine } from "./table3d.js";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
const TOKENS = JSON.parse(read("../../DesignSystem/tokens.json"));
const TOKENS_CSS = read("../css/tokens.css");
const PK_CSS = read("../css/skin-protokoll.css");
const INDEX = read("../index.html");
const BUILD = read("../../Tools/build-standalone.mjs");
const UI = read("./ui.js");
const lookCss = (n) => new URL(`../css/look-${n}.css`, import.meta.url);
const BUILT = LK_LOOKS.filter((n) => existsSync(lookCss(n)));
// Split a selector list at its top-level commas (not the ones inside :is(…) or :not(…)).
const topLevel = (list) => {
  const out = []; let depth = 0, cur = "";
  for (const ch of list) {
    if (ch === "(") depth++; else if (ch === ")") depth--;
    if (ch === "," && depth === 0) { out.push(cur.trim()); cur = ""; } else cur += ch;
  }
  return [...out, cur.trim()];
};

test("every style under «Stil» (Klassisk, Protokoll and the looks) is named in bokmål and English", () => {
  assert.deepEqual(LK_STYLES.slice(0, 3), [LK_DEFAULT, "classic", "protokoll"], "the default first, then Klassisk and Protokoll");
  assert.equal(LK_STYLES.length, 16);
  assert.equal(new Set(LK_STYLES).size, 16, "no style is listed twice");
  for (const s of LK_STYLES) {
    for (const lang of ["nb", "en"]) {
      const v = STR[lang][lkLabelKey(s)];
      assert.ok(typeof v === "string" && v.length > 0, `${lang}.${lkLabelKey(s)} is missing`);
    }
  }
  assert.equal(STR.nb.skinNattmote, "Nattmøte");
  assert.equal(STR.en.skinHyttekveld, "Cabin Night");
  assert.equal(STR.nb.skinHoylytt, "Høylytt");
  assert.equal(STR.en.skinHoylytt, "Out Loud");
  assert.equal(STR.nb.skinUtslag, "Utslag");
  assert.equal(STR.en.skinUtslag, "Needle");
  assert.equal(STR.nb.skinSvarthvitt, "Svart på hvitt");
  assert.equal(STR.en.skinSvarthvitt, "Black & White");
  assert.equal(STR.nb.skinKryssord, "Kryssord");
  assert.equal(STR.en.skinKryssord, "Crossword");
  assert.equal(STR.nb.skinSnakkeboble, "Snakkeboble");
  assert.equal(STR.en.skinSnakkeboble, "Speech Bubble");
  assert.equal(STR.nb.skinNapp, "Napp");
  assert.equal(STR.en.skinNapp, "Hooked");
  assert.equal(STR.nb.skinHull, "Hull");
  assert.equal(STR.en.skinHull, "Holes");
  assert.equal(STR.nb.skinMaska, "Maska");
  assert.equal(STR.en.skinMaska, "Straight Face");
  assert.equal(STR.nb.skinTampen, "Tampen brenner");
  assert.equal(STR.en.skinTampen, "Getting Warmer");
  assert.equal(STR.nb.skinFalsk, "Falsk");
  assert.equal(STR.en.skinFalsk, "Off Key");
});

test("a style maps to two attributes on <html> and back again", () => {
  for (const s of LK_STYLES) {
    const { skin, look } = lkAttrs(s);
    assert.equal(lkFromAttrs(skin ?? undefined, look ?? undefined), s, s);
  }
  assert.deepEqual(lkAttrs("classic"), { skin: null, look: null }, "Klassisk is the absence of both");
  assert.deepEqual(lkAttrs("protokoll"), { skin: "protokoll", look: null }, "Protokoll clears any look");
  assert.deepEqual(lkAttrs("nattmote"), { skin: "protokoll", look: "nattmote" }, "a look keeps data-skin=protokoll");
  assert.equal(lkValid("vaporwave"), LK_DEFAULT, "an unknown style falls back to the default");
  assert.equal(lkValid(undefined), LK_DEFAULT);
  assert.equal(lkValid("classic"), "classic", "Klassisk is still a style you can pick");
  assert.equal(lkFromAttrs(undefined, "nattmote"), "classic", "a stray data-look without the skin is not a look");
  assert.equal(lkFromAttrs("protokoll", "vaporwave"), "protokoll");
});

test("the default style is Høylytt (DESIGN §10): a built look with colour, motion, a room and both names", () => {
  assert.equal(LK_DEFAULT, "hoylytt");
  assert.ok(LK_LOOKS.includes(LK_DEFAULT) && BUILT.includes(LK_DEFAULT), "the default is a look whose CSS exists");
  assert.ok(LK_ROOMS.includes(LK_DEFAULT), "the default has its own room");
  assert.match(read(`../css/look-${LK_DEFAULT}.css`), /@keyframes|transition/, "the default moves");
  for (const lang of ["nb", "en"]) assert.ok(STR[lang][lkLabelKey(LK_DEFAULT)], `${lang} names the default`);
  // Boot: no pick means the default, never written back; a posed fixture shows the default too.
  assert.match(UI, /skinSet\(bootFx \? LK_DEFAULT : \(PROFILE\.skin \?\? LK_DEFAULT\), \{ persist: false \}\)/,
    "boot falls back to LK_DEFAULT for players and fixtures, and does not store it");
  assert.doesNotMatch(UI, /PROFILE\.skin \?\? "classic"|bootFx \? "classic"/, "no boot path still defaults to Klassisk");
});

test("ui.js routes the style only through looks.js", () => {
  assert.match(UI, /const SKINS = LK_STYLES;/);
  assert.match(UI, /lkAttrs\(s\)/, "skinSet writes both attributes from lkAttrs");
  assert.match(UI, /const skinOn = \(\) => document\.documentElement\.dataset\.skin === "protokoll";/,
    "skinOn stays a data-skin check, so every Protokoll branch renders under a look");
  assert.match(BUILD, /"themes\.js", "looks\.js"/, "looks.js is bundled before its reader");
});

test("each look's room: unlisted looks sit in Protokoll's room; listed ones have all three pictures", () => {
  assert.equal(lkRoom("classic"), "media/table3d");
  assert.equal(lkRoom("protokoll"), "media/table3d");
  for (const n of LK_LOOKS) {
    if (!LK_ROOMS.includes(n)) { assert.equal(lkRoom(n), "media/table3d"); continue; }
    assert.equal(lkRoom(n), `media/table3d-${n}`);
    for (const f of ["back", "front", "tavle-near"]) {
      assert.ok(existsSync(new URL(`../media/table3d-${n}/${f}.webp`, import.meta.url)), `${n}: ${f}.webp`);
    }
  }
  for (const n of LK_ROOMS) assert.ok(LK_LOOKS.includes(n), `LK_ROOMS lists a look that does not exist: ${n}`);
});

test("tokens: every look extends Protokoll and re-declares every role it paints with", () => {
  const pk = TOKENS.skins.protokoll;
  for (const n of LK_LOOKS) {
    const sk = TOKENS.skins[n];
    assert.ok(sk, `skins.${n}`);
    assert.equal(sk.meta.extends, "protokoll");
    assert.equal(sk.meta.prefix, "pk");
    assert.deepEqual(Object.keys(sk.palette).sort(), Object.keys(pk.palette).sort(), `${n}: same roles as Protokoll`);
    assert.equal(sk.player.length, 8, `${n}: eight tinctures`);
    assert.equal(sk.meta.swatch.length, 3, `${n}: three swatch colours for the picker`);
    assert.match(TOKENS_CSS, new RegExp(`:root\\[data-skin="protokoll"\\]\\[data-look="${n}"\\] \\{`), `${n}: emitted`);
    assert.match(TOKENS_CSS, new RegExp(`--swatch-${n}-font:`), `${n}: picker face`);
  }
  for (const s of LK_STYLES) for (const k of ["1", "2", "3", "font"]) {
    assert.match(TOKENS_CSS, new RegExp(`--swatch-${s}-${k}:`), `--swatch-${s}-${k}`);
  }
});

test("no Protokoll or look rule reads a --pk-* token that nothing declares", () => {
  const declared = new Set([...(TOKENS_CSS + PK_CSS).matchAll(/(--pk-[\w-]+)\s*:/g)].map((m) => m[1]));
  for (const n of BUILT) for (const m of readFileSync(lookCss(n), "utf8").matchAll(/(--pk-[\w-]+)\s*:/g)) declared.add(m[1]);
  const sources = [["skin-protokoll.css", PK_CSS], ...BUILT.map((n) => [`look-${n}.css`, readFileSync(lookCss(n), "utf8")])];
  for (const [file, css] of sources) {
    for (const m of css.matchAll(/var\((--pk-[\w-]+)/g)) assert.ok(declared.has(m[1]), `${file} reads undeclared ${m[1]}`);
  }
});

test("each look's faces are vendored, linked, bundled, and named by its type stacks", () => {
  const faces = new Set();
  // a look may add no face of its own and ride on what is already bundled (Napp sets everything in Atkinson)
  const ships = (n) => existsSync(new URL(`../vendor/look-${n}-fonts.css`, import.meta.url));
  for (const f of ["protokoll-fonts.css", ...LK_LOOKS.filter(ships).map((n) => `look-${n}-fonts.css`)]) {
    const css = read(`../vendor/${f}`);
    for (const m of css.matchAll(/font-family:'([^']+)'/g)) faces.add(m[1]);
  }
  for (const n of LK_LOOKS) {
    const f = `look-${n}-fonts.css`;
    if (ships(n)) {
      assert.match(INDEX, new RegExp(`href="vendor/${f}"`), `index.html links ${f}`);
      assert.match(BUILD, new RegExp(`"${f}"`), `build-standalone inlines ${f}`);
    } else {
      assert.doesNotMatch(INDEX, new RegExp(f), `index.html links a font file that does not exist: ${f}`);
      assert.doesNotMatch(BUILD, new RegExp(f), `build-standalone names a font file that does not exist: ${f}`);
    }
    // display and body, and any third face a look names for a part only it draws (Kryssord's letters in cells)
    const roles = Object.entries(TOKENS.skins[n].type).filter(([k, v]) => !k.startsWith("_") && v?.cssStack).map(([k]) => k);
    assert.ok(roles.includes("display") && roles.includes("body"), `${n} names a display and a body face`);
    for (const role of roles) {
      const first = TOKENS.skins[n].type[role].cssStack.match(/^'([^']+)'/)?.[1];
      assert.ok(faces.has(first), `${n} ${role}: '${first}' has no @font-face, so it would fall back offline`);
    }
  }
});

test("look CSS: tokens only, a Reduced Motion end state, and linked + bundled", () => {
  for (const n of BUILT) {
    const css = readFileSync(lookCss(n), "utf8");
    const body = css.replace(/\/\*[\s\S]*?\*\//g, "");
    assert.doesNotMatch(body, /#[0-9a-fA-F]{3,8}\b/, `look-${n}.css: a literal hex colour`);
    assert.doesNotMatch(body, /\b(rgb|rgba|hsl|hsla)\(/, `look-${n}.css: a literal colour function`);
    for (const m of body.matchAll(/font-family\s*:\s*([^;}]+)/g)) {
      assert.match(m[1].trim(), /^var\(--/, `look-${n}.css: font-family must be a token, got ${m[1]}`);
    }
    for (const m of body.matchAll(/(?:^|[;{\s])font\s*:\s*([^;}]+)/g)) {
      assert.match(m[1], /var\(--[\w-]*font/, `look-${n}.css: font shorthand must name a token face, got ${m[1]}`);
    }
    assert.doesNotMatch(body, /transition\s*:\s*all\b/, `look-${n}.css: transition: all`);
    assert.match(body, /@media \(prefers-reduced-motion: reduce\)/, `look-${n}.css: Reduced Motion block`);
    for (const m of body.matchAll(/^\s*([^@{}\s][^{}]*)\{/gm)) {
      for (const sel of topLevel(m[1]).filter((s) => s && !/^(from|to|\d+%)$/.test(s))) {
        assert.ok(sel.includes(`[data-look="${n}"]`), `look-${n}.css: selector not scoped to the look: ${sel}`);
      }
    }
    assert.match(INDEX, new RegExp(`href="css/look-${n}.css"`), `index.html links look-${n}.css`);
    assert.match(BUILD, new RegExp(`"look-${n}.css"`), `build-standalone inlines look-${n}.css`);
  }
});

test("Nattmøte's stamp: every lie carries its word in both languages; the truth carries none", () => {
  assert.equal(STR.nb.stampLie, "LØGN");
  assert.equal(STR.en.stampLie, "LIE");
  assert.match(UI, /\$\{isT \? "" : ` data-stamp="\$\{esc\(t\("stampLie"\)\)\}"`\}/);
});

test("Reduced Motion reaches every animated ::before/::after (base.css's `*` kill never matches a pseudo-element)", () => {
  // so each look stops its own: the same selector with animation: none, or display: none as the end state
  const split = (x) => x.split(/,(?![^()]*\))/).map((y) => y.trim().replace(/\s+/g, " ")).filter(Boolean);
  const rules = (t) => [...t.matchAll(/([^{}@]+)\{([^{}]*)\}/g)].map((m) => ({ sels: split(m[1]), body: m[2] }));
  // a stop written as `X :is(.a, .b)::after` covers `X .a::after` and `X .b::after`
  const expand = (x) => { const m = x.match(/^(.*?)(:is\(([^()]*)\))(::(?:before|after))$/); return m ? [x, ...m[3].split(",").map((a) => m[1] + a.trim() + m[4])] : [x]; };
  for (const n of BUILT) {
    const css = readFileSync(lookCss(n), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    const at = css.indexOf("@media (prefers-reduced-motion: reduce)");
    const stops = new Set(rules(css.slice(at)).filter((r) => /animation: none|display: none/.test(r.body)).flatMap((r) => r.sels.flatMap(expand)));
    for (const r of rules(css.slice(0, at))) {
      if (!/animation:\s*(?!none\b)[\w-]/.test(r.body)) continue;
      for (const s of r.sels.filter((x) => /::(before|after)$/.test(x))) assert.ok(stops.has(s), `${n}: ${s} still animates under Reduced Motion`);
    }
  }
});

test("01: the Home ballot box's lines hold 3:1 on Home's ground in every look", () => {
  // the figure draws its lines in --pk-papir over --pk-eik (hairline.js); a dark look must hand it light lines
  const lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const camel = (k) => k.replace(/-(\w)/g, (m, c) => c.toUpperCase());
  for (const n of BUILT) {
    const sk = TOKENS.skins[n]; const css = readFileSync(lookCss(n), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    const tok = (pre, k) => (pre === "pk" ? sk.palette : sk.own)[camel(k)];
    const over = (sel, role) => { const m = css.match(new RegExp(`body\\[data-pk-screen="HOME"\\]${sel} \\{[^}]*--pk-${role}: var\\(--([a-z]+)-([\\w-]+)\\)`)); return m && tok(m[1], m[2]); };
    const ground = over("", "eik") || sk.palette.eik, line = over(" \\.urne-stage", "papir") || sk.palette.papir;
    assert.ok(ratio(line, ground) >= 3, `${n}: the ballot box's lines ${line} on ${ground} are ${ratio(line, ground).toFixed(2)}:1`);
  }
});

test("each look reads only its own --<prefix>-* tokens that tokens.css or the look itself declares", () => {
  for (const n of BUILT) {
    const own = TOKENS.skins[n].meta.ownPrefix; const css = readFileSync(lookCss(n), "utf8");
    const declared = new Set([...(TOKENS_CSS + css).matchAll(new RegExp(`(--${own}-[\\w-]+)\\s*:`, "g"))].map((m) => m[1]));
    for (const m of css.matchAll(new RegExp(`var\\((--${own}-[\\w-]+)`, "g"))) assert.ok(declared.has(m[1]), `look-${n}.css reads undeclared ${m[1]}`);
  }
});

test("Hyttekveld's matchsticks: the score card carries one head marker, at the top of each upright", () => {
  const m = JSON.parse(read("../media/table3d/table3d.json"));
  const html = t3Board({ m, base: "x", rows: [{ name: "Åse", count: 6, total: 6 }, { name: "Bo", count: 0, total: 0 }], target: 15, most: 6 });
  assert.equal((html.match(/<marker id="t3-tip"/g) ?? []).length, 1, "one marker def per card");
  assert.match(html, /<marker id="t3-tip"[^>]*>.*class="t3-tip".*<\/marker>/, "the head is styled by class, so a look picks its colour");
  assert.equal((html.match(/class="t3-tally/g) ?? []).length, 6);
  // marker-start sits on (x1, y1): for an upright that must be its top end
  const L = { top: 0, rowH: 40, sh: 30, gap: 8, at: (k) => k * 12 };
  for (const k of [1, 2, 3, 4, 6]) { const [, y1, , y2] = t3TallyLine(L, 0, k); assert.ok(y1 < y2, `stroke ${k} starts at its top`); }
  const css = readFileSync(lookCss("hyttekveld"), "utf8");
  assert.match(css, /\.t3-tally \{[^}]*marker-start: url\(#t3-tip\)/);
  assert.match(css, /\.t3-tip \{ fill: var\(--hk-fyrstikk-hode\); \}/);
  // Protokoll and every other look never show the head
  for (const f of ["../css/skin-protokoll.css", ...BUILT.filter((n) => n !== "hyttekveld").map((n) => `../css/look-${n}.css`)]) {
    assert.doesNotMatch(read(f), /marker-start/, `${f} hangs a match head on a pen stroke`);
  }
});

test("Sendetid's split-flap: one tile filter on the card, restarted by ui.js whenever a total changes", () => {
  const m = JSON.parse(read("../media/table3d/table3d.json"));
  const html = t3Board({ m, base: "x", rows: [{ name: "Åse", count: 3, total: 3 }], target: 15, most: 3 });
  assert.equal((html.match(/<filter id="t3-flap"/g) ?? []).length, 1);
  assert.match(html, /<feFlood class="t3-flap"/, "the tile's colour comes from CSS");
  assert.match(html, /<feFlood class="t3-flap-seam"/, "so does the seam's");
  assert.match(UI, /tot\.classList\.remove\("t3-new"\);[^\n]*tot\.classList\.add\("t3-new"\)/, "a changed total restarts its turn");
  const css = readFileSync(lookCss("sendetid"), "utf8");
  assert.match(css, /\.t3-ctotal \{[^}]*filter: url\(#t3-flap\)/);
  assert.match(css, /\.t3-ctotal\.t3-new \{/);
  for (const f of ["../css/skin-protokoll.css", ...BUILT.filter((n) => n !== "sendetid").map((n) => `../css/look-${n}.css`)]) {
    assert.doesNotMatch(read(f), /url\(#t3-flap\)/, `${f} puts a flap tile behind a total`);
  }
});

test("Sendetid's bulb chase never flashes three times a second (WCAG 2.3.1)", () => {
  const ms = TOKENS.skins.sendetid.motion.paere.durationMs;
  assert.ok(ms >= 1000 / 3, `one chase step is ${ms} ms; a flash must last at least 334 ms`);
  const css = readFileSync(lookCss("sendetid"), "utf8");
  // the chase runs on stepped opacity, one state per paere duration, and nowhere faster
  for (const m of css.matchAll(/animation: st-jag ([^;]+);/g)) assert.match(m[1], /calc\(var\(--st-motion-paere-duration\) \* 2\) steps\(1, end\)/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*\.pk-ent\.truth::before/, "Reduced Motion stops the chase");
});

test("Rosetrykk's plates: the ballot drifts every card alike; only the reveal puts the truth in register", () => {
  const css = readFileSync(lookCss("rosetrykk"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  // On 11 the voter must not be able to tell the truth from a lie: no ballot rule may depend on anything
  // but the row itself, its position, or the voter's own choice.
  for (const m of css.matchAll(/^\s*([^@{}\s][^{}]*)\{/gm)) {
    for (const sel of topLevel(m[1]).filter((s) => s.includes("pk-ballot"))) {
      const rest = sel.replace(/\[data-[^\]]+\]/g, "").replace(/\.pk-ballot|\.pk-ent:is\(\.truth, \.bluff, \.decoy\)|\.letter|\.sel|:nth-child\(2n\)|::?(before|after)|:is\(|\)|,|\s/g, "");
      assert.equal(rest, "", `ballot selector leans on more than the row: ${sel}`);
    }
  }
  // and the ballot markup itself carries no hint of which row is true
  const row = UI.match(/<div class="opt pk-ballot stagger"[^>]*>/)[0];
  assert.doesNotMatch(row, /truth|kind|real/i, "the ballot row names nothing about the answer");
  // the reveal: lies keep the offset, the truth's pink plate sits square under the blue
  assert.match(css, /\.pk-ent\.truth::before \{ transform: none; \}/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*\.pk-ballot::before/, "Reduced Motion stills the drift");
});

test("Høylytt's fields: each phase is one flat colour with a passing ink, and the truth floods the reveal", () => {
  const css = readFileSync(lookCss("hoylytt"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const camel = (k) => k.replace(/-(\w)/g, (_, c) => c.toUpperCase());
  const pairs = new Set(TOKENS.skins.hoylytt.contrast.map(([fg, bg]) => `${fg}/${bg}`));
  // every rule that sets a field: which screens, which colour, and the colour's ink has a contrast pair
  // (tokens-build fails the build below 4.5:1, so a listed pair is a passing pair)
  const fieldOf = {};
  for (const m of css.matchAll(/^\s*([^@{}\s][^{}]*)\{([^}]*)\}/gm)) {
    const f = m[2].match(/--hl-felt:\s*var\(--hl-([\w-]+)\);\s*--hl-felt-blekk:\s*var\(--hl-([\w-]+)\);/);
    if (!f) continue;
    assert.ok(pairs.has(`${camel(f[2])}/${camel(f[1])}`), `field ${f[1]} with ink ${f[2]} has no contrast pair`);
    for (const sel of topLevel(m[1])) {
      const key = sel.includes(":has(.pk-ent.truth)") ? "REVEAL+truth" : null;
      for (const scr of key ? [key] : [...sel.matchAll(/data-pk-screen="(\w+)"/g)].map((x) => x[1])) fieldOf[scr] = f[1];
      if (sel.includes(".handover")) fieldOf.handover = f[1];
    }
  }
  const want = { GM_DASH: "gul", BLUFF: "gul", WAIT: "gul", VOTE: "blaa", VOTEWAIT: "blaa", REVEAL: "natt",
    "REVEAL+truth": "signal", BOARD: "signal", HOME: "signal", WINNER: "signal", handover: "natt" };
  for (const [scr, col] of Object.entries(want)) assert.equal(fieldOf[scr], col, `${scr} should be the ${col} field`);
  // on every field the surfaces take the dark ink back, so text on a white card is never white
  assert.match(css, /\.card, \.opt, \.pk-ent[^{]*\{[^}]*--pk-blekk: var\(--hl-ink\);[^}]*--pk-blekk2: var\(--hl-ink2\);/);
  // one motion: the field's background crossfades; nothing else moves, and Reduced Motion stops it
  assert.doesNotMatch(css, /@keyframes|animation\s*:/, "Høylytt adds no animation of its own");
  for (const m of css.matchAll(/transition\s*:\s*([^;]+);/g)) assert.match(m[1], /^(background-color var\(--hl-motion-felt-duration\) var\(--hl-motion-felt-ease\)|none)$/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*body \{ transition: none; \}/, "Reduced Motion: the field simply changes");
  // the truth carries no seal in this look: the flood is the verdict
  assert.match(css, /\.pk-ent\.truth \.pk-seal \{ display: none; \}/);
});

test("Utslag's needle: a lie's trace spikes, the truth's lies flat, and no ballot ever carries one", () => {
  const css = readFileSync(lookCss("utslag"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const rules = [...css.matchAll(/^\s*([^@{}\s][^{}]*)\{([^}]*)\}/gm)].map((m) => ({ sels: topLevel(m[1]), body: m[2] }));
  // On 11 the voter must not be able to tell the truth from a lie: Utslag does not style a ballot at all,
  // so every ballot row is Protokoll's, identical to the next.
  for (const r of rules) for (const s of r.sels) assert.doesNotMatch(s, /pk-ballot|\.opt\b/, `Utslag styles a ballot: ${s}`);
  // the spiking trace (the needle mask) is drawn only on a revealed lie or decoy
  const spikes = rules.filter((r) => /--ut-mask-spor\)/.test(r.body) && !r.sels.every((s) => /^\[data-skin="protokoll"\]\[data-look="utslag"\]$/.test(s)));
  assert.ok(spikes.length >= 1, "a rule paints the needle trace");
  for (const r of spikes) for (const s of r.sels) assert.match(s, /\.pk-ent:is\(\.bluff, \.decoy\)::after$/, `the needle trace sits on a lie: ${s}`);
  // the truth's trace is a flat line: no mask, no animation
  const flat = rules.find((r) => r.sels.some((s) => /\.pk-ent\.truth::after$/.test(s)));
  assert.ok(flat, "the truth has a trace");
  assert.match(flat.body, /border-top: [^;]+var\(--ut-grafitt\)/);
  assert.doesNotMatch(flat.body, /mask|animation/);
  // the paper feeds only on Home and the two waiting screens, and Reduced Motion stills it and the write-on
  const feed = rules.filter((r) => /animation: ut-mating/.test(r.body)).flatMap((r) => r.sels);
  assert.equal(feed.length, 1);
  assert.deepEqual([...feed[0].matchAll(/data-pk-screen="(\w+)"/g)].map((m) => m[1]).sort(), ["HOME", "VOTEWAIT", "WAIT"]);
  const rm = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
  assert.match(rm, /body:is\(\[data-pk-screen="HOME"\], \[data-pk-screen="WAIT"\], \[data-pk-screen="VOTEWAIT"\]\)::before,/, "Reduced Motion: still paper, on the same selector that feeds it");
  assert.match(rm, /\.pk-ent\.enter:is\(\.bluff, \.decoy\)::before \{ animation: none; \}/, "Reduced Motion: the trace is simply there");
  // the truth carries no seal in this look: the flat line is the verdict
  assert.match(css, /\.pk-ent\.truth \.pk-seal \{ display: none; \}/);
});

test("Svart på hvitt: 1-bit tokens, every slip in the same grey, and only the reveal's truth in solid black", () => {
  const sk = TOKENS.skins.svarthvitt;
  // black and white and nothing between: every role, signature part and tincture
  const values = [...Object.entries(sk.palette), ...Object.entries(sk.own), ...sk.player.map((v, i) => [`player${i + 1}`, v])]
    .filter(([k]) => !k.startsWith("_"));
  for (const [k, v] of values) assert.match(v, /^#(000000|FFFFFF)$/i, `svarthvitt ${k} is ${v}, not black or white`);
  // the partitions are white on black tinctures, so identity survives in two values
  assert.equal(sk.palette.gull.toUpperCase(), "#FFFFFF");
  assert.ok(sk.player.every((v) => v === "#000000"));
  const css = readFileSync(lookCss("svarthvitt"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const rules = [...css.matchAll(/^\s*([^@{}\s][^{}]*)\{([^}]*)\}/gm)].map((m) => ({ sels: topLevel(m[1]), body: m[2] }));
  // a dither is built from the two signature tokens only
  const raster = css.match(/--sh-raster:([^;]+);/)[1]; const rasterLys = css.match(/--sh-raster-lys:([^;]+);/)[1];
  for (const r of [raster, rasterLys]) for (const v of r.matchAll(/var\((--[\w-]+)\)/g)) assert.match(v[1], /^--sh-(svart|hvitt)$/, `a dither reads ${v[1]}`);
  // 11: the ballot frame leans on the row alone (and the voter's own cross), never on the answer
  for (const r of rules) for (const s of r.sels.filter((x) => x.includes("pk-ballot"))) {
    const rest = s.replace(/\[data-[^\]]+\]/g, "").replace(/\.pk-ballot|:not\(\.own\)|\.sel|\s/g, "");
    assert.equal(rest, "", `ballot selector leans on more than the row: ${s}`);
  }
  const frame = rules.find((r) => r.sels.some((s) => /\.pk-ballot:not\(\.own\)$/.test(s)));
  assert.match(frame.body, /var\(--sh-raster\) border-box/, "every slip sits in the grey zone");
  // 13: lies keep the grey; the truth's frame is solid segl, its seal gone
  const lies = rules.find((r) => r.sels.some((s) => /\.pk-ent:is\(\.bluff, \.decoy\)$/.test(s)));
  assert.match(lies.body, /var\(--sh-raster\) border-box/);
  const truth = rules.find((r) => r.sels.some((s) => /\.pk-ent\.truth$/.test(s)));
  assert.match(truth.body, /border: var\(--sh-ramme\) solid var\(--pk-segl\)/);
  assert.match(css, /\.pk-ent\.truth \.pk-seal \{ display: none; \}/);
  // the grey layer that the truth drops in one step exists only on the arriving truth
  for (const r of rules.filter((x) => /sh-snap/.test(x.body))) for (const s of r.sels) assert.match(s, /\.pk-ent\.truth\.enter::after$/);
  assert.match(css, /@keyframes sh-snap \{ from, to \{ visibility: hidden; \} \}/, "a hard cut: no fade");
  assert.equal(TOKENS.skins.svarthvitt.motion.snap.ease, "steps(1, end)");
  // one flash, never three a second (WCAG 2.3.1): a single 80 ms beat, not a loop
  assert.doesNotMatch(css, /sh-blits[^;]*infinite/);
  const rm = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
  assert.match(rm, /\.pk-ent\.truth\.enter \{ animation: none; \}/, "Reduced Motion: no flash");
  assert.match(rm, /\.pk-ent\.truth\.enter::after \{ display: none; \}/, "Reduced Motion: the frame is simply black");
});

test("every rendering of the word (and the room code) carries --len, counted by code point", () => {
  assert.match(UI, /const wordLen = \(s\) => \[\.\.\.String\(s \?\? ""\)\]\.length;/, "æ, ø and å count as one letter each");
  const sites = [...UI.matchAll(/<(?:div|span) class="(?:word|w)"[^>]*>/g)].map((m) => m[0]);
  assert.ok(sites.length >= 6, `found ${sites.length} word sites`);
  for (const s of sites) assert.match(s, /style="--len:\$\{wordLen\(/, `a word without --len: ${s}`);
  // the count itself, as the helper computes it
  const wordLen = (s) => [...String(s ?? "")].length;
  assert.equal(wordLen("dvergmål"), 8);
  assert.equal(wordLen("ærefrykt"), 8);
  assert.equal(wordLen(undefined), 0);
});

test("Kryssord: the word in answer squares, every definition in the same clue cell, the ballpoint rings only the truth", () => {
  const sk = TOKENS.skins.kryssord;
  assert.equal(sk.meta.ownPrefix, "kr");
  // a third face, under the look's own prefix only: monospace, so each letter fills exactly one square
  assert.match(sk.type.celle.cssStack, /^'IBM Plex Mono'.*monospace$/);
  assert.match(TOKENS_CSS, /--kr-font-celle: 'IBM Plex Mono'/);
  assert.doesNotMatch(TOKENS_CSS, /--pk-font-celle/, "the parent's faces stay display and body");
  const css = readFileSync(lookCss("kryssord"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const rules = [...css.matchAll(/^\s*([^@{}\s][^{}]*)\{([^}]*)\}/gm)].map((m) => ({ sels: topLevel(m[1]), body: m[2] }));
  const bare = (s) => s.replace(/\[data-[^\]]+\]\s*/g, "");
  // the squares: sized from --len and the card, letters spaced to one per square, never wrapping
  const squares = rules.find((r) => r.sels.some((s) => bare(s) === ":is(.word, .wordchip .w)"));
  assert.match(squares.body, /--kr-c: min\(var\(--kr-c-max, [\d.]+rem\), \(100cqi - 2px\) \/ var\(--len, 8\)\)/);
  assert.match(squares.body, /width: calc\(var\(--len, 8\) \* var\(--kr-c\) \+ 2px\)/);
  assert.match(squares.body, /letter-spacing: calc\(var\(--kr-c\) - 0\.6em\) !important/, "Plex Mono's advance is 0.6 em");
  assert.match(squares.body, /white-space: nowrap/);
  // monospace only where a letter or a figure sits in a square
  for (const r of rules.filter((x) => /--kr-font-celle/.test(x.body))) for (const s of r.sels) {
    assert.match(bare(s), /^(:is\(\.word, \.wordchip \.w\)|\.scoreline b|\.t3-ctotal)$/, `monospace outside a square: ${s}`);
  }
  // 09: the letters fill in one square per step, only on the writing screen (the card that holds the notebook)
  const fill = rules.find((r) => /kr-fyll/.test(r.body));
  assert.ok(fill.sels.every((s) => /\.card:has\(> \.ts-sketchwrap\) \.word::after$/.test(s)));
  assert.match(fill.body, /steps\(var\(--len, 8\), end\)/);
  // 11: a ballot rule leans on the row, the voter's own cross and their own slip, never on the answer
  for (const r of rules) for (const s of r.sels.filter((x) => x.includes("pk-ballot"))) {
    const rest = bare(s).replace(/\.pk-ballot|:not\(\.own\)|\.own|\.sel|:hover|::after|\.pk-box|\.mk-kryss|:is\(\.letter, \.pk-ballot-txt\)|\s/g, "");
    assert.equal(rest, "", `ballot selector leans on more than the row: ${s}`);
    assert.doesNotMatch(r.body, /segl|kr-sweep|mask/, `a ballot rule carries the truth's mark: ${s}`);
  }
  // every definition gets the same clue cell and the same arrow, on 11 and on 13
  const cell = rules.find((r) => r.sels.some((s) => bare(s) === ".pk-ballot") && r.sels.some((s) => bare(s) === ".pk-ent"));
  assert.match(cell.body, /background: var\(--kr-ledetekst\)/);
  // 13: the ring (a mask swept by --kr-sweep) is drawn only around the truth
  for (const r of rules.filter((x) => /kr-ring|mask:/.test(x.body))) for (const s of r.sels) {
    assert.match(s, /\.pk-ent\.truth(\.enter)?::(before|after)$/, `the ring outside the truth: ${s}`);
  }
  assert.match(css, /@property --kr-sweep \{ syntax: '<percentage>'; inherits: false; initial-value: 100%; \}/, "a ring that never animates is whole");
  assert.match(css, /\.pk-ent\.truth \.pk-seal \{ display: none; \}/);
  const rm = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
  assert.match(rm, /\.ts-sketchwrap\) \.word::after \{ display: none; \}/, "Reduced Motion: the letters are simply there");
  assert.match(rm, /\.pk-ent\.truth\.enter::after \{ animation: none; \}/, "Reduced Motion: the ring is simply there");
});

test("Snakkeboble: every definition speaks in the same balloon; only the truth turns into the narrator's caption", () => {
  const sk = TOKENS.skins.snakkeboble;
  assert.equal(sk.meta.ownPrefix, "sb");
  assert.match(sk.type.display.cssStack, /^'Snakkeboble Lettering', 'Shantell Sans'/);
  assert.match(sk.type.body.cssStack, /^'Atkinson Hyperlegible'/, "the interface stays in the bundled Atkinson");
  assert.match(TOKENS_CSS, /--pk-radius-boble: 26px/);
  const css = readFileSync(lookCss("snakkeboble"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const rules = [...css.matchAll(/^\s*([^@{}\s][^{}]*)\{([^}]*)\}/gm)].map((m) => ({ sels: topLevel(m[1]), body: m[2] }));
  const bare = (s) => s.replace(/\[data-[^\]]+\]\s*/g, "");
  // 11: a ballot rule leans on the row, the voter's own pick and their own slip, never on the answer or its order
  for (const r of rules) for (const s of r.sels.filter((x) => x.includes("pk-ballot"))) {
    assert.doesNotMatch(s, /nth-|first-|last-|only-/, `a ballot varies by position: ${s}`);
    const rest = bare(s).replace(/:is\(\.pk-ballot(:not\(\.own\))?, \.pk-ent\)|:is\(\.pk-ballot-txt, \.pk-ent-txt\)|\.pk-ballot|:not\(\.own\)|\.own|\.sel|\.stagger|:hover|::before|::after|\.pk-box|\s/g, "");
    assert.equal(rest, "", `ballot selector leans on more than the row: ${s}`);
    assert.doesNotMatch(r.body, /tekstboks|segl/, `a ballot rule carries the truth's caption: ${s}`);
  }
  // every definition on 11 and 13 is the same balloon, with the same tail
  const balloon = rules.find((r) => r.sels.some((s) => bare(s) === ":is(.pk-ballot, .pk-ent)"));
  assert.match(balloon.body, /border-radius: var\(--pk-radius-boble\)/);
  assert.ok(rules.some((r) => r.sels.some((s) => bare(s) === ":is(.pk-ballot:not(.own), .pk-ent)::before") && /clip-path/.test(r.body)), "the tail");
  // caption yellow is the narrator's voice: titles, the turn band, the handover line and the truth, nothing else
  for (const r of rules.filter((x) => /--sb-tekstboks\)/.test(x.body))) for (const s of r.sels) {
    assert.match(bare(s), /^(h2:not\(\.handover h2\)|\.pk-band(\.me)?|\.handover h2|\.pk-ent\.truth)$/, `caption yellow outside the narrator: ${s}`);
  }
  // 13: at rest the truth has no tail; the lies keep theirs; the game master's fake is a dashed whisper
  for (const r of rules.filter((x) => /scaleY\(0\)/.test(x.body))) for (const s of r.sels) assert.match(bare(s), /^\.pk-ent\.truth::(before|after)$/);
  const truth = rules.find((r) => r.sels.some((s) => bare(s) === ".pk-ent.truth"));
  assert.match(truth.body, /--sb-fyll: var\(--sb-tekstboks\)/);
  assert.match(truth.body, /border-radius: 0/);
  assert.match(css, /\.pk-ent\.decoy \{ border: var\(--pk-stroke-hair\) dashed var\(--sb-strek\); \}/);
  assert.match(css, /\.pk-ent\.truth \.pk-seal \{ display: none; \}/);
  // the morph (balloon to caption, tail drawn up) runs only on the arriving truth, after Protokoll's rise
  for (const r of rules.filter((x) => /sb-tekstboks |sb-hale/.test(x.body))) for (const s of r.sels) {
    assert.match(bare(s), /^\.pk-ent\.truth\.enter(::before|::after)?$/, `the morph outside the truth: ${s}`);
  }
  assert.match(css, /sb-tekstboks var\(--sb-motion-tekstboks-duration\) var\(--sb-motion-tekstboks-ease\) var\(--pk-motion-strykningen-duration\) backwards/);
  // the pop that brings the balloons onto the ballot is the same for every ballot
  const pop = rules.find((r) => /sb-pop/.test(r.body));
  assert.deepEqual(pop.sels.map(bare), [".pk-ballot.stagger"]);
  const rm = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
  assert.match(rm, /\.pk-ballot\.stagger \{ animation: none; opacity: 1; \}/, "Reduced Motion: the balloons are simply there");
  assert.match(rm, /\.pk-ent\.truth\.enter::after \{ animation: none; \}/, "Reduced Motion: the caption is simply there");
});

test("Napp: every claim under the same water; only a revealed lie has a float, only a taken one bites, only the truth surfaces", () => {
  const sk = TOKENS.skins.napp;
  assert.equal(sk.meta.ownPrefix, "na");
  // no new face: the look rides on the Atkinson already in protokoll-fonts.css, so the bundle gains no font
  assert.match(sk.type.display.cssStack, /^'Atkinson Hyperlegible'/);
  assert.match(sk.type.body.cssStack, /^'Atkinson Hyperlegible'/);
  assert.ok(!existsSync(new URL("../vendor/look-napp-fonts.css", import.meta.url)), "Napp ships no font file");
  const css = readFileSync(lookCss("napp"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const rules = [...css.matchAll(/^\s*([^@{}\s][^{}]*)\{([^}]*)\}/gm)].map((m) => ({ sels: topLevel(m[1]), body: m[2] }));
  const bare = (s) => s.replace(/\[data-[^\]]+\]\s*/g, "");
  // 11: a ballot rule leans on the row, the voter's own pick and their own slip; never a float, hook, ripple or surface
  for (const r of rules) for (const s of r.sels.filter((x) => x.includes("pk-ballot"))) {
    assert.doesNotMatch(s, /nth-|first-|last-|only-/, `a ballot varies by position: ${s}`);
    const rest = bare(s).replace(/\.pk-ballot|:not\(\.own\)|:not\(\.sel\)|:hover|\s/g, "");
    assert.equal(rest, "", `ballot selector leans on more than the row: ${s}`);
    assert.doesNotMatch(r.body, /flottor|krok|overflate|luft/, `a ballot rule carries the reveal: ${s}`);
  }
  const water = rules.find((r) => r.sels.some((s) => bare(s) === ".pk-ballot:not(.own):not(.sel)"));
  assert.match(water.body, /background: var\(--na-vann\)/, "every claim under the same water");
  // 13: the float is drawn only on a revealed lie or the game master's fake
  const floats = rules.filter((r) => /--na-flottor/.test(r.body));
  assert.ok(floats.length >= 1, "a rule paints the float");
  for (const r of floats) for (const s of r.sels) assert.equal(bare(s), ".pk-ent:is(.bluff, .decoy)::before", `a float outside a lie: ${s}`);
  // the bite (the dip, the ripple and their motion) exists only where someone voted: .pk-vtoks is rendered only then
  const bite = rules.filter((r) => /translateY\(7px\)|na-napp|na-ringut|border-radius: 50%;$/.test(r.body.trim()) || (/--na-overflate/.test(r.body) && r.sels.some((s) => /bluff/.test(s))));
  assert.ok(bite.length >= 3, "the dip, the ripple and the bite's motion");
  for (const r of bite) for (const s of r.sels) {
    if (/::before$/.test(s) && /--na-flottor/.test(r.body)) continue;          // the calm float itself
    assert.match(bare(s), /^\.pk-ent(\.enter)?:is\(\.bluff, \.decoy\):has\(\.pk-vtoks\)::(before|after)$/, `a bite where nobody bit: ${s}`);
  }
  // and the hook hangs only by the voters of a lie, never by the truth's
  const hooks = rules.filter((r) => /--na-mask-krok\)/.test(r.body));
  assert.equal(hooks.length, 1);
  assert.deepEqual(hooks[0].sels.map(bare), [".pk-ent:is(.bluff, .decoy) .pk-vtoks::before"]);
  // only the truth surfaces: the surfaced white, the waterline under it, the lift and its ring
  for (const r of rules.filter((x) => /background: var\(--na-luft\)|na-overflate |na-ring /.test(x.body))) for (const s of r.sels) {
    assert.match(bare(s), /^\.pk-ent\.truth(\.enter)?(::after)?$/, `something other than the truth surfaces: ${s}`);
  }
  assert.match(css, /\.pk-ent\.truth \.pk-seal \{ display: none; \}/);
  // the waterline drifts only where nothing is asked of you
  const drift = rules.filter((r) => /animation: na-bolge/.test(r.body)).flatMap((r) => r.sels);
  assert.equal(drift.length, 1);
  assert.deepEqual([...drift[0].matchAll(/data-pk-screen="(\w+)"/g)].map((m) => m[1]).sort(), ["HOME", "VOTEWAIT", "WAIT"]);
  const rm = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
  assert.match(rm, /VOTEWAIT"\]\) \.topbar::after \{ animation: none; \}/, "Reduced Motion: a still waterline");
  assert.match(rm, /:has\(\.pk-vtoks\)::after \{ animation: none; \}/, "Reduced Motion: the float is simply dipped");
  assert.match(rm, /\.pk-ent\.truth\.enter::after \{ animation: none; \}/, "Reduced Motion: the truth is simply surfaced");
});

test("Hull: every claim the same solid card; only a revealed lie is punched, its holes clear of text; only the truth is cobalt", () => {
  const sk = TOKENS.skins.hull;
  assert.equal(sk.meta.ownPrefix, "hu");
  // no new face: Protokoll's own Gloock and the bundled Atkinson, so the bundle gains no font
  assert.match(sk.type.display.cssStack, /^'Gloock'/);
  assert.match(sk.type.body.cssStack, /^'Atkinson Hyperlegible'/);
  assert.ok(!existsSync(new URL("../vendor/look-hull-fonts.css", import.meta.url)), "Hull ships no font file");
  const css = readFileSync(lookCss("hull"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const rules = [...css.matchAll(/^\s*([^@{}\s][^{}]*)\{([^}]*)\}/gm)].map((m) => ({ sels: topLevel(m[1]), body: m[2] }));
  const bare = (s) => s.replace(/\[data-[^\]]+\]\s*/g, "");
  const PUNCH = /mask|--hu-hull|--hu-r\d|hu-r\d |hu-skive|--hu-x\d|--hu-o\b/;
  // 11: a ballot rule leans on the row, the voter's own pick and their own slip; never a hole, a disc or cobalt
  for (const r of rules) for (const s of r.sels.filter((x) => x.includes("pk-ballot"))) {
    assert.doesNotMatch(s, /nth-|first-|last-|only-/, `a ballot varies by position: ${s}`);
    const rest = bare(s).replace(/\.pk-ballot|:not\(\.own\)|\.own|\.sel|:hover|:is\(\.letter, \.pk-ballot-txt\)|\.pk-box|\s/g, "");
    assert.equal(rest, "", `ballot selector leans on more than the row: ${s}`);
    assert.doesNotMatch(r.body, PUNCH, `a ballot rule carries the punch: ${s}`);
    assert.doesNotMatch(r.body, /kobolt|segl/, `a ballot rule carries the truth's cobalt: ${s}`);
  }
  const card = rules.find((r) => r.sels.some((s) => bare(s) === ".pk-ballot:not(.own)"));
  assert.match(card.body, /background: var\(--hu-kort\)/, "every claim the same solid card");
  const own = rules.find((r) => r.sels.some((s) => bare(s) === ".pk-ballot.own"));
  assert.match(own.body, /background: transparent; border: var\(--pk-stroke-gold\) solid var\(--pk-blekk\)/, "your own is hollow");
  // 13: holes, their shadow and the discs exist only on a revealed lie or the game master's fake
  const punch = rules.filter((r) => PUNCH.test(r.body));
  assert.ok(punch.length >= 6, "the card's mask, the shadow, the three discs and their motion");
  const LIE = /^\.pk-ent(\.enter)?(:is\(\.bluff, \.decoy\)|\.decoy)(::(before|after)| (\.pk-ltr|\.pk-ent-body|:is\(\.pk-ltr, \.pk-ent-body\))::(before|after))?$/;
  for (const r of punch) for (const s of r.sels) assert.match(bare(s), LIE, `a hole or a disc outside a lie: ${s}`);
  assert.match(css, /-webkit-mask-composite: source-in;/);
  assert.match(css, /mask-composite: intersect;/);
  // a hole that is never sized is no hole, and a truth that never animates is full
  for (const k of [1, 2, 3]) assert.match(css, new RegExp(`@property --hu-r${k} \\{ syntax: '<length>'; inherits: false; initial-value: 0px; \\}`));
  assert.match(css, /@property --hu-fyll \{ syntax: '<percentage>'; inherits: false; initial-value: 100%; \}/);
  // the holes never cut a word: each lies inside the right margin the lie keeps clear, with room to spare
  const lie = rules.find((r) => r.sels.some((s) => bare(s) === ".pk-ent:is(.bluff, .decoy)") && /padding-right/.test(r.body));
  const pad = +lie.body.match(/padding-right: (\d+)px/)[1];
  const geo = rules.find((r) => /--hu-x1:/.test(r.body)).body;
  const hole = rules.find((r) => /--hu-r1: \d/.test(r.body)).body;
  const decoyO = +css.match(/\.pk-ent\.decoy \{ --hu-o: (\d+)px; \}/)[1];
  for (const k of [1, 2, 3]) {
    const x = +geo.match(new RegExp(`--hu-x${k}: (\\d+)px`))[1], y = +geo.match(new RegExp(`--hu-y${k}: (\\d+)px`))[1];
    const rad = +hole.match(new RegExp(`--hu-r${k}: (\\d+)px`))[1];
    assert.ok(decoyO + x + rad + 4 <= pad, `hole ${k} reaches into the text: ${decoyO + x + rad} of ${pad}px`);
    assert.ok(x - rad >= 6 && y - rad >= 6, `hole ${k} breaks the card's edge`);
    // its disc is the size of its hole, centred on it
    const disc = rules.find((r) => new RegExp(`var\\(--hu-x${k}\\) - ${rad}px\\)`).test(r.body));
    assert.ok(disc && new RegExp(`width: ${rad * 2}px; height: ${rad * 2}px`).test(disc.body), `disc ${k} is not its hole's size`);
  }
  // cobalt is the truth's alone, and a running-out clock or the goal line does not borrow it
  for (const r of rules.filter((x) => /--hu-kobolt/.test(x.body))) for (const s of r.sels) assert.equal(bare(s), ".pk-ent.truth", `cobalt outside the truth: ${s}`);
  assert.doesNotMatch(css, /--pk-segl\b/);
  assert.match(css, /\.clocknum\.urgent \{ color: var\(--pk-blekk\); \}/);
  assert.match(css, /\.t3-goaltxt \{ fill: var\(--pk-blekk\); \}/);
  assert.match(css, /\.pk-ent\.truth \.pk-seal \{ display: none; \}/);
  // the fill runs only on the arriving truth, after Protokoll's rise
  for (const r of rules.filter((x) => /hu-fyll /.test(x.body))) for (const s of r.sels) assert.equal(bare(s), ".pk-ent.truth.enter");
  const rm = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
  assert.match(rm, /\.pk-ent\.enter:is\(\.bluff, \.decoy\) :is\(\.pk-ltr, \.pk-ent-body\)::after \{ animation: none; \}/, "Reduced Motion: the holes are simply open");
  assert.match(rm, /\.pk-ent\.truth\.enter \{ animation: none; \}/, "Reduced Motion: the truth is simply cobalt");
});

test("Maska: every claim keeps the same straight face; only your own winks; only a revealed lie cracks and blushes; the truth nods", () => {
  const sk = TOKENS.skins.maska;
  assert.equal(sk.meta.ownPrefix, "ma");
  assert.match(sk.type.display.cssStack, /^'Atkinson Hyperlegible'/);
  assert.match(sk.type.body.cssStack, /^'Atkinson Hyperlegible'/);
  assert.ok(!existsSync(new URL("../vendor/look-maska-fonts.css", import.meta.url)), "Maska ships no font file");
  // the interface keeps a poker face: every role it paints with is a grey; the blush is the one hue it owns
  const spread = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return Math.max(...c) - Math.min(...c); };
  for (const [k, v] of [...Object.entries(sk.palette), ...Object.entries(sk.own)]) {
    if (k.startsWith("_") || k === "rodme") continue;
    assert.ok(spread(v) <= 10, `${k} ${v} is not a grey`);
  }
  assert.ok(spread(sk.own.rodme) > 80, "the blush is a colour");
  const css = readFileSync(lookCss("maska"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const rules = [...css.matchAll(/^\s*([^@{}\s][^{}]*)\{([^}]*)\}/gm)].map((m) => ({ sels: topLevel(m[1]), body: m[2] }))
    .filter((r) => !r.sels.every((x) => /^(from|to|\d+%)$/.test(x)));
  const bare = (s) => s.replace(/\[data-[^\]]+\]\s*/g, "");
  // 11: a face on the ballot never varies by answer, position or pick; your own slip is the only variant
  for (const r of rules) for (const s of r.sels.filter((x) => x.includes("pk-ballot"))) {
    assert.doesNotMatch(s, /nth-|first-|last-|only-|\.sel/, `a ballot face varies by position or pick: ${s}`);
    const rest = bare(s).replace(/:is\(\.pk-ballot, \.pk-tallyrow(, \.pk-ent)?\)|\.pk-ballot|\.own|::before|::after|\s/g, "");
    assert.equal(rest, "", `ballot selector leans on more than the row: ${s}`);
    assert.doesNotMatch(r.body, /rodme|kinn:|munn-glis|munn-grimase|ma-sprekk|ma-nikk/, `a ballot rule carries the reveal: ${s}`);
  }
  const own = rules.filter((r) => r.sels.some((s) => /^\.pk-ballot\.own(::before)?$/.test(bare(s))));
  assert.ok(own.some((r) => /--ma-blunk/.test(r.body)) && own.some((r) => /--ma-munn: var\(--ma-munn-lur\)/.test(r.body)), "your own winks and smirks");
  const face = rules.find((r) => r.sels.some((s) => bare(s) === ":is(.pk-ballot, .pk-tallyrow, .pk-ent)::after"));
  assert.match(face.body, /mask: var\(--ma-munn, var\(--ma-munn-rett\)\)/, "every face starts deadpan");
  // 13: the blush only on a lie's face, the grin only where someone bit, the wince only where nobody did
  for (const r of rules.filter((x) => /--ma-rodme/.test(x.body))) for (const s of r.sels) assert.equal(bare(s), ".pk-ent:is(.bluff, .decoy)::before", `a blush outside a lie: ${s}`);
  for (const r of rules.filter((x) => /--ma-munn-glis\)|ma-glis;/.test(x.body))) for (const s of r.sels) assert.equal(bare(s), ".pk-ent:is(.bluff, .decoy):has(.pk-vtoks)", `a grin where nobody bit: ${s}`);
  for (const r of rules.filter((x) => /--ma-munn-grimase\)|ma-grimase;/.test(x.body))) for (const s of r.sels) assert.equal(bare(s), ".pk-ent:is(.bluff, .decoy):not(:has(.pk-vtoks))", `a wince where someone bit: ${s}`);
  assert.match(css, /@property --ma-kinn \{ syntax: '<color>'; inherits: false; initial-value: transparent; \}/, "a face nobody set blushes at nothing");
  // the truth keeps the deadpan mouth and no blush; it only nods, once, on arrival
  for (const r of rules.filter((x) => x.sels.some((s) => /\.pk-ent\.truth/.test(s)))) assert.doesNotMatch(r.body, /--ma-munn:|--ma-kinn:/, "the truth's face changes");
  for (const r of rules.filter((x) => /ma-nikk /.test(x.body))) for (const s of r.sels) assert.match(bare(s), /^\.pk-ent\.truth\.enter::(before|after)$/);
  for (const r of rules.filter((x) => /var\(--ma-sprekk\)|ma-rodme /.test(x.body))) for (const s of r.sels) assert.match(bare(s), /^\.pk-ent\.enter:is\(\.bluff, \.decoy\)::(before|after)$/);
  assert.match(css, /\.pk-ent\.truth \.pk-seal \{ display: none; \}/);
  const rm = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
  assert.match(rm, /\.pk-ent\.enter:is\(\.bluff, \.decoy\)::after \{ animation: none; \}/, "Reduced Motion: the cracked mouth is simply set");
  assert.match(rm, /\.pk-ent\.truth\.enter::after \{ animation: none; \}/, "Reduced Motion: the truth's face is simply still");
});

test("Tampen brenner: every claim the same cold card; heat only on the truth and the voters' prints on a lie", () => {
  const sk = TOKENS.skins.tampen;
  assert.equal(sk.meta.ownPrefix, "tb");
  assert.match(sk.type.display.cssStack, /^'Atkinson Hyperlegible'/);
  assert.match(sk.type.body.cssStack, /^'Atkinson Hyperlegible'/);
  assert.ok(!existsSync(new URL("../vendor/look-tampen-fonts.css", import.meta.url)), "Tampen brenner ships no font file");
  // the dark type on the white-hot truth holds 4.5:1 over every heat step it can sit on in its end state
  const lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  for (const k of ["hvitglod", "gul", "oransje"]) assert.ok(ratio(sk.own.glodBlekk, sk.own[k]) >= 4.5, `dark type on ${k}`);
  const css = readFileSync(lookCss("tampen"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const rules = [...css.matchAll(/^\s*([^@{}\s][^{}]*)\{([^}]*)\}/gm)].map((m) => ({ sels: topLevel(m[1]), body: m[2] }))
    .filter((r) => !r.sels.every((x) => /^(from|to|\d+%)$/.test(x)));
  const bare = (s) => s.replace(/\[data-[^\]]+\]\s*/g, "");
  const HEAT = /--tb-(fiolett|magenta|oransje|gul|hvitglod|kjerne|kant|rand)\b|tb-gloding |tb-avtrykk /;
  // 11 and 12: a ballot or a tally row leans on the row and its box only; never heat, never a position
  for (const r of rules) for (const s of r.sels.filter((x) => /pk-ballot|pk-tallyrow/.test(x))) {
    assert.doesNotMatch(s, /nth-|first-|last-|only-/, `a ballot varies by position: ${s}`);
    const rest = bare(s).replace(/\.pk-ballot|\.pk-tallyrow|:not\(\.own\)|\.pk-box|\.pk-bar|\s/g, "");
    assert.equal(rest, "", `ballot selector leans on more than the row: ${s}`);
    assert.doesNotMatch(r.body, HEAT, `a ballot rule carries heat: ${s}`);
  }
  const card = rules.find((r) => r.sels.some((s) => bare(s) === ".pk-ballot:not(.own)"));
  assert.match(card.body, /background: var\(--tb-kort\); border-color: var\(--tb-kort-kant\)/, "every claim the same cold card");
  // heat lives in two places: the truth (and its arrival), and the print behind a voter's crest on a lie
  const PLACES = [".pk-ent.truth", ".pk-ent.truth.enter", ".pk-ent:is(.bluff, .decoy) .pk-vtoks .dot.pk-tok::before", ".pk-ent.enter:is(.bluff, .decoy) .pk-vtoks .dot.pk-tok::before"];
  const hot = rules.filter((r) => HEAT.test(r.body));
  assert.ok(hot.length >= 4, "the truth's heat, its heat-up, the print and its motion");
  for (const r of hot) for (const s of r.sels) assert.ok(PLACES.includes(bare(s)), `heat outside the truth and the prints: ${s}`);
  for (const kf of css.matchAll(/@keyframes (tb-[\w-]+)/g)) {
    for (const r of rules.filter((x) => new RegExp(`\\b${kf[1]} `).test(x.body))) for (const s of r.sels) {
      assert.ok(PLACES.includes(bare(s)) || bare(s) === ".pk-ent.truth.enter::after", `${kf[1]} runs outside the reveal: ${s}`);
    }
  }
  // the print sits behind the crest, inside a lie that is its own layer, so it shows and never covers the crest
  const print = rules.find((r) => r.sels.some((s) => bare(s) === PLACES[2]));
  assert.match(print.body, /z-index: -1;/);
  assert.match(css, /\.pk-ent:is\(\.bluff, \.decoy\) \{ isolation: isolate;/);
  // the truth: white-hot core, dark type, no seal; its colours are registered so they can heat up
  for (const k of ["kjerne", "kant", "rand"]) assert.match(css, new RegExp(`@property --tb-${k} \\{ syntax: '<color>'; inherits: false;`));
  assert.match(css, /@property --tb-skrift \{ syntax: '<color>'; inherits: true;/, "the truth's type follows its heat");
  const truth = rules.find((r) => r.sels.some((s) => bare(s) === ".pk-ent.truth") && /--tb-kjerne:/.test(r.body));
  assert.match(truth.body, /--tb-kjerne: var\(--tb-hvitglod\);/);
  assert.match(truth.body, /--tb-skrift: var\(--tb-glod-blekk\);/);
  assert.match(css, /\.pk-ent\.truth \.pk-seal \{ display: none; \}/);
  // the heat-up starts from the cold card, so the truth looks like every other claim until it warms
  const kf = css.match(/@keyframes tb-gloding \{([\s\S]*?)\n\}/)[1];
  assert.match(kf, /0% \{ --tb-kjerne: var\(--tb-kort\); --tb-kant: var\(--tb-kort\);/);
  const rm = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
  assert.match(rm, /\.pk-ent\.enter:is\(\.bluff, \.decoy\) \.pk-vtoks \.dot\.pk-tok::before \{ animation: none; \}/, "Reduced Motion: the prints are simply there");
  assert.match(rm, /\.pk-ent\.truth\.enter,[\s\S]*?\.pk-ent\.truth\.enter::after \{ animation: none; \}/, "Reduced Motion: the truth is simply white-hot");
});

test("Falsk: every claim the same note on the same line; only your own rests; sharp only if it fooled someone, flat only if not; the truth in tune", () => {
  const sk = TOKENS.skins.falsk;
  assert.equal(sk.meta.ownPrefix, "fa");
  assert.match(sk.type.display.cssStack, /^'Gloock'/);
  assert.match(sk.type.body.cssStack, /^'Atkinson Hyperlegible'/);
  assert.ok(!existsSync(new URL("../vendor/look-falsk-fonts.css", import.meta.url)), "Falsk ships no font file");
  const css = readFileSync(lookCss("falsk"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const rules = [...css.matchAll(/^\s*([^@{}\s][^{}]*)\{([^}]*)\}/gm)].map((m) => ({ sels: topLevel(m[1]), body: m[2] }))
    .filter((r) => !r.sels.every((x) => /^(from|to|\d+%)$/.test(x)));
  const bare = (s) => s.replace(/\[data-[^\]]+\]\s*/g, "");
  const OFF = /var\(--fa-(kryss|b|oppl|stemt)\)|fa-(bend|tegn|vibrato) |--fa-steg/;
  // 11 and 12: a ballot or a tally row reaches the staff only through these four rules; never a position, a pick or a sign
  const BALLOT = [":is(.pk-ballot, .pk-tallyrow)", ":is(.pk-ballot:not(.own), .pk-tallyrow, .pk-ent:is(.bluff, .decoy))",
    ":is(.pk-ballot, .pk-tallyrow, .pk-ent)::after", ".pk-ballot.own"];
  for (const r of rules) for (const s of r.sels.filter((x) => /pk-ballot|pk-tallyrow/.test(x))) {
    assert.ok(BALLOT.includes(bare(s)), `ballot selector leans on more than the row: ${s}`);
    assert.doesNotMatch(r.body, OFF, `a ballot rule carries the reveal: ${s}`);
  }
  const note = rules.find((r) => r.sels.some((s) => bare(s) === BALLOT[2]));
  assert.equal(note.body.match(/mask: var\(--fa-hals, var\(--fa-ned\)\) center/g)?.length, 2, "every claim starts as the same note, in both mask forms");
  assert.match(note.body, /background: var\(--fa-tone, var\(--fa-note\)\)/, "in the same black");
  assert.ok(rules.some((r) => r.sels.some((s) => bare(s) === ".pk-ballot.own") && /--fa-hals: var\(--fa-pause\)/.test(r.body)), "your own claim rests");
  for (const r of rules.filter((x) => /--fa-pause\)/.test(x.body))) for (const s of r.sels) assert.equal(bare(s), ".pk-ballot.own", `a rest outside your own slip: ${s}`);
  // 13: sharp only where someone bit, flat only where nobody did, the natural and the green only on the truth
  const ONLY = [[/var\(--fa-kryss\)/, ".pk-ent:is(.bluff, .decoy):has(.pk-vtoks)"], [/var\(--fa-b\)/, ".pk-ent:is(.bluff, .decoy):not(:has(.pk-vtoks))"],
    [/var\(--fa-oppl\)|var\(--fa-stemt\)/, ".pk-ent.truth"]];
  for (const [re, place] of ONLY) {
    const hits = rules.filter((x) => re.test(x.body));
    assert.ok(hits.length > 0, `${re} is used`);
    for (const r of hits) for (const s of r.sels) assert.equal(bare(s), place, `${re} outside ${place}: ${s}`);
  }
  for (const r of rules.filter((x) => /fa-(bend|tegn) /.test(x.body))) for (const s of r.sels) {
    assert.match(bare(s), /^\.pk-ent\.enter:is\(\.bluff, \.decoy\)::(before|after)$|^\.pk-ent\.truth\.enter::before$/, `a bend outside the reveal: ${s}`);
  }
  for (const r of rules.filter((x) => /fa-vibrato /.test(x.body))) for (const s of r.sels) assert.equal(bare(s), ".pk-ent.truth.enter::after");
  assert.match(css, /\.pk-ent\.truth \.pk-seal \{ display: none; \}/);
  // green is the truth's alone: the look turns Protokoll's own green-on-anything-else to black ink
  for (const s of ["#app { background: none; }", ".clockwrap .clocknum.urgent { color: var(--pk-blekk); }", ".clockbar.urgent { --clockcol: var(--pk-blekk); }",
    ".t3-goal { stroke: var(--pk-blekk); }", ".t3-goaltxt { fill: var(--pk-blekk); }"]) assert.ok(css.includes(s), `still green: ${s}`);
  assert.match(css, /\.banner\[style\*="--color-timer-urgent"\] \{\s*background: var\(--pk-papir-lys\) !important; color: var\(--pk-blekk\); border-color: var\(--pk-blekk\);/, "an error is not green");
  const rm = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
  assert.match(rm, /\.pk-ent\.enter:is\(\.bluff, \.decoy\)::after,[\s\S]*?::before \{ animation: none; \}/, "Reduced Motion: the lies simply sit off key");
  assert.match(rm, /\.pk-ent\.truth\.enter::after,[\s\S]*?\.pk-ent\.truth\.enter::before \{ animation: none; \}/, "Reduced Motion: the truth is simply in tune");
});
