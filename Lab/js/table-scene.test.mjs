// table-scene.test.mjs — the people at the table (table-scene.js), segment 2.
// Pure SVG builders, so the claims worth pinning are about what they may and may
// not reveal, not about pixels: the screens themselves are looked at, not tested.
import { test } from "node:test";
import assert from "node:assert/strict";
import { TS_FACES, tsAvatar, tsSketch, tsTable } from "./table-scene.js";
import { netProject } from "./net.js";

test("six faces, the poker face first (it is the resting face)", () => {
  assert.equal(TS_FACES.length, 7);
  assert.ok(TS_FACES.includes("tenker"), "thinking is an expression you can show");
  assert.equal(TS_FACES[0], "pokerfjes");
  for (const f of TS_FACES) assert.match(tsAvatar({ seat: 2, face: f }), /<svg[^>]*class="ts ts-avatar"/);
});

test("an unknown face falls back to the poker face rather than drawing nothing", () => {
  assert.equal(tsAvatar({ seat: 1, face: "nope" }), tsAvatar({ seat: 1, face: "pokerfjes" }));
});

test("the notebook shows how much you wrote, never what", () => {
  const a = tsSketch({ seat: 0, length: 40 });
  assert.equal((a.match(/class="ts-scrib"/g) ?? []).length, 3, "18 characters a line: 40 → 2 full + 1 part");
  assert.equal((tsSketch({ length: 0 }).match(/ts-scrib/g) ?? []).length, 0);
  assert.equal((tsSketch({ length: 999 }).match(/ts-scrib/g) ?? []).length, 5, "capped at five lines");
  assert.ok(!/<text/.test(a), "no text node can carry the lie");
});

test("the table puts everyone but you across it, and escapes names", () => {
  const svg = tsTable({ label: "x", slips: 2, seats: [
    { seat: 0, name: "Åse", me: true, state: "done" },
    { seat: 1, name: "<b>Bo</b>", state: "thinking" },
    { seat: 2, name: "Cam", state: "gm" },
    { seat: 3, name: "Dag", state: "done" },
  ] });
  assert.equal((svg.match(/class="ts-seat /g) ?? []).length, 3, "three people across the table");
  assert.ok(!svg.includes(">Åse<"), "your own name is not on the far side");
  assert.ok(svg.includes("&lt;b&gt;Bo&lt;/b&gt;") && !svg.includes("<b>Bo"), "names are escaped");
  assert.equal((svg.match(/ts-think/g) ?? []).length, 1, "one thinking bubble");
  assert.ok(/ts-gavel/.test(svg), "the chair has the gavel");
});

test("faces are public state: netProject carries them to every seat, the truth still to none", () => {
  const G = { phase: "bluffing", gm: 0, players: [{}, {}, {}], card: { prompt: "dvergmål", truth: "ekko" },
    bluffs: { 1: "løgn" }, votes: {}, decoys: ["x", ""], faces: { 1: "lur", 2: "sjokk" } };
  const p = netProject(G, 2);
  assert.deepEqual(p.faces, { 1: "lur", 2: "sjokk" });
  assert.equal(p.card.truth, null);
  assert.deepEqual(p.bluffs, {});
});

test("the drawn stand-in shows every avatar choice: hairstyle, beard and glasses", () => {
  const base = { skin: "#f1c9a5", hair: "#2b1d14" };
  const draw = (look) => tsAvatar({ seat: 0, face: "lur", look: { ...base, ...look } });
  // Every hairstyle draws something different (bald draws no hair at all).
  const styles = Array.from({ length: 11 }, (_, h) => draw({ h }));
  assert.equal(new Set(styles).size, 11);
  assert.ok(!styles[0].includes("ts-hair"), "bald: no hair");
  assert.ok(styles[10].includes("<ellipse cx=\"30\" cy=\"20.6\""), "afro: the big back layer");
  // Beards and glasses each change the picture, and carry the hair colour / ink classes.
  assert.equal(new Set([0, 1, 2, 3, 4].map((b) => draw({ h: 2, b }))).size, 5);
  assert.ok(draw({ h: 2, b: 4 }).includes('class="ts-hair ts-beard" style="fill:#2b1d14"'));
  assert.equal(new Set([0, 1, 2].map((g) => draw({ h: 2, g }))).size, 3);
  assert.ok(draw({ h: 2, g: 1 }).includes('class="ts-glasses"'));
});

test("the drawn stand-in ignores out-of-range or forged look values", () => {
  const plain = tsAvatar({ seat: 1, face: "pokerfjes", look: { h: 2 } });
  for (const bad of [{ h: 99 }, { h: -1 }, { h: "2" }, { b: 9, g: 7 }, { h: 1.5 }]) {
    const svg = tsAvatar({ seat: 1, face: "pokerfjes", look: { h: 2, ...bad } });
    assert.ok(!/undefined|NaN/.test(svg));
  }
  // An unknown hairstyle falls back to the short crop, like a look with none given.
  assert.equal(tsAvatar({ seat: 1, face: "pokerfjes", look: { h: 99 } }), tsAvatar({ seat: 1, face: "pokerfjes", look: {} }));
  assert.equal(tsAvatar({ seat: 1, face: "pokerfjes", look: {} }), plain);
  assert.ok(!tsAvatar({ seat: 1, face: "pokerfjes", look: { bald: true } }).includes("ts-hair"), "the older bald flag still works");
});
