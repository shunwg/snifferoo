// bots.test.mjs — bot seating (segment 7). Pure, so node pins it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { BOT_NAMES, botNamesFor } from "./bots.js";

test("bot names are plain first names: no robot mark on the table, the card or the face strips", () => {
  for (const lang of ["nb", "en"]) {
    assert.ok(BOT_NAMES[lang].length >= 6, "five bots still fit after one name is taken");
    for (const n of BOT_NAMES[lang]) assert.match(n, /^\p{L}+$/u, `${n} is a bare name`);
  }
});

test("a bot never takes a name a human at the table already uses, whatever the case", () => {
  assert.deepEqual(botNamesFor("nb", 5, ["odd"]), ["Kåre", "Berit", "Solveig", "Trygve", "Sigrid"]);
  assert.deepEqual(botNamesFor("en", 2, ["MAX", " ava "]), ["Pip", "Ida"]);
  assert.deepEqual(botNamesFor("nb", 3), ["Kåre", "Berit", "Odd"]);
  assert.deepEqual(botNamesFor("nb", -1), []);
  assert.equal(botNamesFor("xx", 2).length, 2, "an unknown language falls back to bokmål");
});
