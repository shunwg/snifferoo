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
  assert.deepEqual([STR.nb.verdictStruck, STR.nb.verdictCarried], ["Avslørt", "Sant"]);
  assert.deepEqual([STR.en.verdictStruck, STR.en.verdictCarried], ["Exposed", "True"]);
});
