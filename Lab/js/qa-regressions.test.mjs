// qa-regressions.test.mjs — pins for the 2026-12-07 gstack QA run (segment 2).
// ui.js needs a DOM, so these read its source the way auth.test pins the identity
// seam: they guard the contract each fix restored, not the pixels. The screens
// themselves were re-checked in a browser (.gstack/qa-reports/run-20261207T085111Z).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { STR } from "./state.js";

const UI = readFileSync(new URL("./ui.js", import.meta.url), "utf8");
const BASE = readFileSync(new URL("../css/base.css", import.meta.url), "utf8");
const fn = (name) => {
  const i = UI.indexOf(`function ${name}(`);
  assert.ok(i >= 0, `${name} exists`);
  return UI.slice(i, UI.indexOf("\n}\n", i));
};

test("ISSUE-003: the handover cover takes the last player's screen out of reach and gives it back", () => {
  const h = fn("hand");
  assert.match(h, /app\.inert = true/);
  assert.match(h, /app\.setAttribute\("aria-hidden", "true"\)/);
  assert.match(h, /app\.inert = false/);
  assert.match(h, /app\.removeAttribute\("aria-hidden"\)/);
  assert.match(h, /role", "dialog"/);
});

test("ISSUE-002: <html lang> follows the language the game is showing", () => {
  assert.match(UI.slice(UI.indexOf("export function render()")), /^[\s\S]{0,400}document\.documentElement\.lang = U\.lang === "en" \? "en" : "nb"/);
});

test("ISSUE-001: each mode button reads title and subtitle as two phrases", () => {
  const mode = UI.slice(UI.indexOf("SCREENS.MODE = "), UI.indexOf("SCREENS.PLAYERS = "));
  assert.equal((mode.match(/<\/b><span class="sr-only">\. <\/span><small>/g) ?? []).length, 3);
  assert.match(BASE, /^\.sr-only \{/m, "sr-only is global, not skin-scoped");
});

test("ISSUE-004: the verdicts speak the game's language in both nb and en", () => {
  // 2026-12-09 (Shun): the story is "mislead the others, see the truth yourself". A lie is a lie
  // that misled n players, not an "exposed" one; the truth is the one people saw.
  assert.deepEqual([STR.nb.verdictStruck, STR.nb.verdictCarried, STR.nb.fooled(2), STR.nb.foundIt], ["Løgn", "Sant", "villedet 2", "så den"]);
  assert.deepEqual([STR.en.verdictStruck, STR.en.verdictCarried, STR.en.fooled(2), STR.en.foundIt], ["Lie", "True", "misled 2", "saw it"]);
  assert.equal(STR.nb.homePitch, "Villed de andre. Se sannheten selv.");
  assert.equal(STR.en.homePitch, "Mislead the others. See the truth yourself.");
});

test("2026-12-08: a fixture of 14 renders while ui.js is still loading, so the board's helpers must be hoisted", () => {
  // A const read by the BOARD path and declared below the module's own render() call
  // threw a TDZ ReferenceError and left 14 blank in the screen registry.
  const firstRender = UI.search(/^render\(\);$/m);
  assert.ok(firstRender > 0);
  assert.ok(UI.indexOf('const T3_BASE = "media/table3d"') < firstRender, "T3_BASE is declared before the first render");
  assert.match(UI, /^function tavleM\(\)/m, "tavleM is a hoisted function");
  for (const name of ["tavleHtml", "tavleSync", "tavleLeadMs", "t3PostState"]) assert.ok(fn(name));
});

test("2026-12-08: the hops write the tallies, and the zoom's lead comes out of the board's 20 s budget", () => {
  const ab = fn("animateBoard");
  assert.match(ab, /tavleSync\(/, "each hop asks the Chair's hand to write");
  assert.match(ab, /- pre\b/, "the zoom lead is taken out of the cap");
  assert.match(fn("goBoard"), /animateBoard\(pre\)/);
  for (const k of ["tavleLabel", "tallyPlayer", "tallyTotal", "tallyGoal"]) assert.ok(STR.nb[k] && STR.en[k], `${k} in nb and en`);
});

test("2026-12-09 ISSUE-002: under Reduced Motion a fresh tally stroke is drawn outright", () => {
  // base.css turns every animation off under Reduced Motion, so a stroke that only becomes
  // visible by animating its dash in stayed invisible: totals rose, strokes never appeared.
  const PK = readFileSync(new URL("../css/skin-protokoll.css", import.meta.url), "utf8");
  const rm = [...PK.matchAll(/@media \(prefers-reduced-motion: reduce\) \{([\s\S]*?)\n\}/g)].map((x) => x[1]).join("\n");
  assert.match(rm, /\.t3-tally\.fresh \{[^}]*stroke-dashoffset: 0/, "the stroke rests drawn");
  assert.match(BASE, /\* \{ animation: none !important;/, "the reason: Reduced Motion stops every animation");
});

test("2026-12-09 ISSUE-005: the player card speaks about any player, and one game is singular", () => {
  // The card opens for anyone at the table, so its notes cannot say "you"/"du" or "your"/"ditt".
  for (const lang of ["nb", "en"]) {
    const s = STR[lang];
    assert.doesNotMatch(s.formHelp, /\b(du|you)\b/i, `${lang} formHelp is about the player shown`);
    assert.doesNotMatch(s.ryProvisional(3), /\b(ditt|your)\b/i, `${lang} ryProvisional(3) is about the player shown`);
  }
  assert.match(STR.nb.ryProvisional(1), /ett rangert spill/);
  assert.match(STR.en.ryProvisional(1), /one rated game/);
  assert.match(STR.nb.ryProvisional(4), /4 rangerte spill/);
  assert.match(STR.en.ryProvisional(4), /4 rated games/);
});
