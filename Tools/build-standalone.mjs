#!/usr/bin/env node
// build-standalone.mjs — bundle the Lab into ONE self-contained HTML file that
// plays with zero install: no Node, no server, no network. Double-click on any
// OS. Zero dependencies.
//
// It inlines: all CSS, all JS modules (concatenated into ONE classic script —
// no ES-module/blob machinery, so it loads from file:// on every browser with
// zero origin caveats), the full deck_nb/deck_en + fakes, the six Lottie
// celebration JSONs, and vendored lottie-web + PeerJS. Fonts are base64-inlined,
// so the brand survives offline (DESIGN.md §2).
//
// Safe to concatenate only because the modules share no top-level name, and
// each reads others' names at call time, after all declarations evaluate in
// dependency order. That invariant is now enforced rather than trusted:
// `node --test Lab/js/online.test.mjs` reads JS_MODULES below and fails on any
// collision — a clash here is a SyntaxError that appears ONLY in the bundle,
// never while serving the Lab, so it must not depend on anyone remembering.
// Per-module prefixes: fixtures.js → fx*, clock.js → ck*, rating.js → rt*, net.js → nt*, avatar.js → av*, looks.js → lk*.
//
// Usage:  node Tools/build-standalone.mjs   →   dist/Lurendreier.html
// The frozen demo and the componentized Lab remain the sources of truth; this is
// a generated artifact (regenerate after any Lab/content/token change).

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { stripCssComments } from "./css-strip.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const p = (...a) => join(ROOT, ...a);
const read = (rel) => readFile(p(rel), "utf8");
const readJson = async (rel) => JSON.parse(await read(rel));

// JSON safe to inline inside <script>…</script>: only "</script" can close the
// tag early; escaping "</" → "<\/" stays valid JSON and neutralizes it.
const scriptSafe = (obj) => JSON.stringify(obj).replace(/<\//g, "<\\/");

// skin-protokoll.css last, as in index.html: every rule in it is scoped under
// [data-skin="protokoll"], so it is inert unless the opt-in skin is on.
const CSS_FILES = ["tokens.css", "base.css", "components.css", "screens.css", "themes.css", "skin-protokoll.css", "look-nattmote.css", "look-hyttekveld.css", "look-sendetid.css", "look-rosetrykk.css", "look-hoylytt.css", "look-utslag.css", "look-svarthvitt.css", "look-kryssord.css", "look-snakkeboble.css", "look-napp.css", "look-hull.css", "look-maska.css", "look-tampen.css", "look-falsk.css"];
// The looks' faces, in the order index.html links them. A missing file fails the build.
const LOOK_FONTS = ["look-sendetid-fonts.css", "look-nattmote-fonts.css", "look-rosetrykk-fonts.css", "look-hyttekveld-fonts.css", "look-hoylytt-fonts.css", "look-utslag-fonts.css", "look-svarthvitt-fonts.css", "look-kryssord-fonts.css", "look-snakkeboble-fonts.css"];
// Dependency order: leaves first, entry (ui.js, which runs render() at its foot) last.
const JS_MODULES = ["state.js", "engine.js", "clock.js", "rating.js", "auth.js", "bots.js", "fakepool.js", "haptics.js", "audio.js", "themes.js", "looks.js", "net.js", "lottie.js", "fixtures.js", "marks.js", "table-scene.js", "avatar.js", "table3d.js", "hairline-registry.js", "figure-valgurne.js", "hairline.js", "ui.js"];

// Turn one ES module into plain top-level code: drop import lines, drop the
// `export` keyword. All modules then share the single IIFE scope in the bundle.
function stripModule(src) {
  return src
    .replace(/^\s*import\b[\s\S]*?from\s*['"][^'"]+['"];?[ \t]*$/gm, "") // import { … } from "./x.js";
    .replace(/^\s*import\s*['"][^'"]+['"];?[ \t]*$/gm, "")               // bare side-effect import
    .replace(/^(\s*)export\s+(async\s+)?(const|let|var|function|class)\b/gm, "$1$2$3")
    .replace(/^\s*export\s*\{[^}]*\}\s*;?[ \t]*$/gm, "");               // export { … };
}
const LOTTIE = ["confetti_win", "rosette_shimmer", "gm_steal_sting",
                "celebration_salongen", "celebration_fjellet", "celebration_verdensrommet"];

// Ceiling for the self-contained build. ~650 KB with PeerJS + Fredoka inlined;
// ~910 KB once the full decks grew. RAISED DELIBERATELY to 1280 KB on 2026-12-06
// for the opt-in Protokoll skin: Gloock + Atkinson Hyperlegible (latin +
// latin-ext, ~125 KB base64) have to be inside the file, or the skin falls back
// to Georgia/Arial exactly where the bundle's promise is "works on a plane".
// RAISED DELIBERATELY again to 1536 KB on 2026-12-09: Shun asked for an
// 800-word library per language (PRD §9 amended), and the 1350 new cards are
// ~140 KB of prompt/truth pairs that have to be in the file for the offline
// promise. Still a gate — the next raise needs its own reason written here.
// RAISED DELIBERATELY to 2048 KB on 2026-12-09: Shun asked for the four proposed
// looks (Sendetid, Nattmøte, Rosetrykk, Hyttekveld; .design/looks/spec.md) to be
// built. Their seven faces (static Latin subsets, ~210 KB base64) and four small
// CSS files have to be inside the file, or a look falls back to system fonts on a
// plane. The file stays one double-click.
const BUDGET_BYTES = 2048 * 1024;

async function main() {
  // ---- fonts: Fredoka base64 @font-face (offline brand), then CSS ----
  const fontCss = [
    await read("Lab/vendor/fredoka.css").catch(() => ""),
    await read("Lab/vendor/protokoll-fonts.css").catch(() => ""),   // opt-in skin faces
    ...(await Promise.all(LOOK_FONTS.map((f) => read(`Lab/vendor/${f}`)))), // the looks' faces
  ].join("\n");
  // The game's own sheets lose their comments here (~70 KB of notes for whoever
  // reads the source, not the player); the font sheets above keep their licence
  // notes. Tools/css-strip.mjs is string- and url()-aware, pinned by build.test.mjs.
  const css = [fontCss, ...(await Promise.all(CSS_FILES.map((f) => read(`Lab/css/${f}`).then(stripCssComments))))
    .map((c, i) => `/* ${CSS_FILES[i]} */\n${c}`)].join("\n");

  // ---- JS module sources ----
  const sources = {};
  for (const m of JS_MODULES) sources[m] = await read(`Lab/js/${m}`);

  // ---- content: full decks + fakes, shaped like the Lab expects ----
  const deckToPairs = (d) => d.cards.map((c) => ({ prompt: c.prompt, truth: c.truth }));
  const fakesToText = (f) => f.fakes.map((x) => x.text);
  const bundle = {
    decks: {
      nb: deckToPairs(await readJson("Resources/deck_nb.json")),
      en: deckToPairs(await readJson("Resources/deck_en.json")),
    },
    fakes: {
      nb: fakesToText(await readJson("Resources/fakes_nb.json")),
      en: fakesToText(await readJson("Resources/fakes_en.json")),
    },
    lottie: {},
  };
  for (const name of LOTTIE) bundle.lottie[name] = await readJson(`Resources/Lottie/${name}.json`);

  // ---- vendored libs (raw JS; must not contain a literal </script>) ----
  const lottieLib = await read("Lab/vendor/lottie.min.js");
  if (/<\/script/i.test(lottieLib)) throw new Error("lottie.min.js contains </script — needs escaping");
  const peerLib = await read("Lab/vendor/peerjs.min.js");
  if (/<\/script/i.test(peerLib)) throw new Error("peerjs.min.js contains </script — needs escaping");
  const hairlineLib = await read("Lab/vendor/hairline-kernel.js");
  if (/<\/script/i.test(hairlineLib)) throw new Error("hairline-kernel.js contains </script — needs escaping");

  // ---- app icons, base64 for the <head> (regenerate with Tools/make-icons.mjs) ----
  const iconSvgB64 = Buffer.from(await read("Lab/icon.svg"), "utf8").toString("base64");
  const icon180B64 = (await readFile(p("Lab/icon-180.png"))).toString("base64");

  // ---- one classic script: strip module syntax, concat in dependency order ----
  // figure-valgurne.js is the validated Hairline figure, byte for byte; its
  // short top-level names (H, D, box, mount…) would collide in the shared scope,
  // so it alone is wrapped in a block ("use strict" keeps its declarations local).
  const BLOCK_SCOPED = new Set(["figure-valgurne.js"]);
  const gameJs = JS_MODULES.map((m) => {
    const body = stripModule(sources[m]);
    return `/* ===== ${m} ===== */\n${BLOCK_SCOPED.has(m) ? `{\n${body}\n}` : body}`;
  }).join("\n\n");
  if (/<\/script/i.test(gameJs)) throw new Error("module source contains </script — needs escaping");

  const cardCount = bundle.decks.nb.length + bundle.decks.en.length;
  const html = `<!DOCTYPE html>
<html lang="nb">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no, viewport-fit=cover">
<meta name="color-scheme" content="light">
<meta name="theme-color" content="#FFFFFF">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Lurendreier">
<!-- Icons as data URIs, because this build is ONE file: a href to icon.svg would
     404 the moment someone emails it to a friend. No manifest for the same
     reason — a single file has no scope to install. -->
<link rel="icon" href="data:image/svg+xml;base64,${iconSvgB64}" type="image/svg+xml">
<link rel="apple-touch-icon" href="data:image/png;base64,${icon180B64}">
<title>Lurendreier</title>
<!-- Fredoka is base64-inlined in the <style> below (offline brand); no network font. -->
<style>
${css}
</style>
</head>
<body>
<div id="app"></div>
<script>/* full decks (${cardCount} cards), fakes, and 6 Lottie celebrations — no network needed */
window.__ORD__ = ${scriptSafe(bundle)};</script>
<script>/* lottie-web 5.12.2 — MIT (see ASSETS.md) */
${lottieLib}
</script>
<script>/* PeerJS 1.5.4 — MIT (see ASSETS.md). Inert until a player hosts or joins. */
${peerLib}
</script>
<script>/* hairline kernel — MIT (Lab/vendor/hairline-LICENSE.txt). Draws the Protokoll ballot box. */
${hairlineLib}
</script>
<script>/* the game — all Lab modules concatenated into one classic script (file://-safe) */
(function () {
"use strict";
try {
${gameJs}
} catch (e) {
  document.getElementById("app").innerHTML =
    '<p style="color:#fff;padding:24px;font-family:system-ui">Kunne ikke starte spillet / could not start: ' + e + "</p>";
  throw e;
}
})();
</script>
</body>
</html>
`;

  await mkdir(p("dist"), { recursive: true });
  await writeFile(p("dist/Lurendreier.html"), html, "utf8");
  const bytes = Buffer.byteLength(html);
  const kb = (bytes / 1024).toFixed(0);
  console.log(`dist/Lurendreier.html  (${kb} KB)  · ${cardCount} cards · ${LOTTIE.length} Lottie · self-contained`);

  // The whole point of this file is that you can double-click it, play offline,
  // and send it to a friend. A bundle that quietly grows past a megabyte stops
  // being that, so the budget is a gate (qa-gate row 12) rather than a hope.
  if (bytes > BUDGET_BYTES) {
    throw new Error(
      `bundle is ${kb} KB, over the ${(BUDGET_BYTES / 1024).toFixed(0)} KB budget. ` +
      `Shrink it or raise BUDGET_BYTES deliberately — don't let it drift.`,
    );
  }

  // Artifact variant: body content only (claude.ai wraps it in <!doctype>/<head>/<body>).
  // Same inlined game, no external hosts → CSP-clean. Fonts/lottie/decks all embedded.
  const artifact = `<style>
${css}
</style>
<div id="app"></div>
<script>window.__ORD__ = ${scriptSafe(bundle)};</script>
<script>${lottieLib}</script>
<script>${peerLib}</script>
<script>/* hairline kernel — MIT (Lab/vendor/hairline-LICENSE.txt). Draws the Protokoll ballot box. */
${hairlineLib}</script>
<script>
(function () {
"use strict";
try {
${gameJs}
} catch (e) {
  document.getElementById("app").innerHTML =
    '<p style="color:#fff;padding:24px;font-family:system-ui">Kunne ikke starte spillet / could not start: ' + e + "</p>";
  throw e;
}
})();
</script>
`;
  // Both variants must carry every vendored global the game reads at boot. The
  // artifact variant once shipped without the hairline kernel and died on "HL is
  // not defined" in the Protokoll skin while the offline file worked (2026-12-07).
  for (const [name, lib] of [["lottie", lottieLib], ["peerjs", peerLib], ["hairline", hairlineLib]]) {
    if (!artifact.includes(lib) || !html.includes(lib)) throw new Error(`${name} missing from a standalone variant`);
  }
  await writeFile(p("dist/Lurendreier.artifact.html"), artifact, "utf8");
  console.log(`dist/Lurendreier.artifact.html  (${(Buffer.byteLength(artifact) / 1024).toFixed(0)} KB)  · for claude.ai Artifact`);
}

main().catch((e) => { console.error("build failed:", e); process.exit(1); });
