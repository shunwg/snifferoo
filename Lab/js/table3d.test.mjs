// table3d.test.mjs — the 3D table builders (table3d.js), segment 2. Pure string
// builders over a manifest, so the claims pinned are what each may reveal.
import { test } from "node:test";
import assert from "node:assert/strict";
import { t3Ready, t3Bust, t3Portrait, t3Table, t3Write, t3HasBoard, t3TallyLayout, t3TallyLine, t3Board } from "./table3d.js";
import { readFileSync } from "node:fs";

const seatsFor = (k) => Array.from({ length: k }, (_, i) => ({ x: 100 + i * 80, y: 300, h: 200, z: 3 - Math.abs(i - (k - 1) / 2) * 0.2 }));
const M = {
  size: [720, 560],
  seats: Object.fromEntries([2, 3, 4, 5, 6, 7].map((k) => [String(k), seatsFor(k)])),
  box: { x: 360, y: 330 }, near: { x: 360, y: 520 },
  head: { cx: 160, cy: 120, r: 70 },
  pad: [[120, 140], [260, 130], [270, 220], [125, 232]],
};
const B = "media/table3d";
// Every picture of a person is composed per player in the browser (avatar.js) and
// arrives on the seat as a ready URL; here a fake one names its seat and face.
const SRC = (seat, face = "pokerfjes") => `blob:av/${seat}/${face}`;

test("a manifest missing a part is not ready (the app keeps the drawn table)", () => {
  assert.equal(t3Ready(M), true);
  assert.equal(t3Ready({ ...M, pad: undefined }), false);
  assert.equal(t3Ready(null), false);
});

test("the others sit across from you; you are never drawn as a bust at the table", () => {
  const seats = [
    { seat: 0, name: "Åse", state: "gm", face: "lur", src: SRC(0, "lur") },
    { seat: 1, name: "Meg", state: "done", me: true, src: SRC(1) },
    { seat: 2, name: "<Ingrid>", state: "thinking", src: SRC(2, "tenker") },
  ];
  const html = t3Table({ m: M, base: B, seats, slips: 1, label: "Bordet" });
  assert.ok(!html.includes(SRC(1)), "my own bust is not at the table");
  assert.ok(html.includes(SRC(0, "lur")), "the chair shows the face they pulled");
  assert.ok(html.includes(SRC(2, "tenker")), "someone still writing shows the thinking face");
  assert.ok(html.includes("&lt;Ingrid&gt;") && !html.includes("<Ingrid>"), "names are escaped");
  assert.match(html, /class="t3-gavel"/);
  // Names run round the table from the seat after mine: Ingrid on the left.
  assert.ok(html.indexOf("&lt;Ingrid&gt;") < html.indexOf(">Åse<"));
});

test("a face icon shows its composed picture, or keeps its size empty while it is being made", () => {
  const html = t3Bust({ m: M, src: SRC(4), size: 40 });
  assert.ok(html.includes(SRC(4)) && !html.includes("t3-wait"));
  const wait = t3Bust({ m: M, src: null, size: 40 });
  assert.match(wait, /t3-wait/); assert.match(wait, /width:40px;height:40px/); assert.ok(!wait.includes("<img"));
  assert.ok(!t3Bust({ m: M, src: 'x" onerror="alert(1)', size: 40 }).includes('" onerror="'), "a src is escaped");
  assert.match(t3Portrait({ src: SRC(0), size: 200 }), /t3-portrait/);
  assert.match(t3Portrait({ src: null }), /t3-wait/);
});

test("a seat whose picture is not composed yet is left out, never drawn broken", () => {
  const seats = [{ seat: 0, name: "Åse", state: "gm", src: null }, { seat: 1, name: "Meg", state: "done", me: true }, { seat: 2, name: "Bo", state: "done", src: SRC(2) }];
  const html = t3Table({ m: M, base: B, seats, label: "x" });
  assert.equal((html.match(/class="t3-p /g) || []).length, 1);
  assert.ok(html.includes(">Åse<"), "their name still sits at their place");
});

test("the notebook shows how much you wrote, never what", () => {
  const a = t3Write({ m: M, src: SRC(0, "write"), length: 0 });
  const b = t3Write({ m: M, src: SRC(0, "write"), length: 40 });
  const c = t3Write({ m: M, src: SRC(0, "write"), length: 4000 });
  assert.equal((a.match(/<polyline/g) ?? []).length, 0);
  assert.equal((b.match(/<polyline/g) ?? []).length, 3);
  assert.equal((c.match(/<polyline/g) ?? []).length, 5, "capped, so length tells nothing past a full page");
  for (const h of [a, b, c]) assert.ok(!/<text/.test(h), "no text node can carry the bluff");
  assert.match(t3Write({ m: M, length: 3, writing: true }), /t3-write writing/);
  assert.ok(a.includes(SRC(0, "write")), "your own notebook, in your own look");
});

test("busts are stacked far to near, so the nearer person overlaps", () => {
  const seats = Array.from({ length: 6 }, (_, i) => ({ seat: i, name: "P" + i, state: "done", me: i === 0, src: SRC(i) }));
  const html = t3Table({ m: M, base: B, seats, label: "x" });
  const order = [...html.matchAll(/blob:av\/(\d)\//g)].map((r) => +r[1]);
  // 5 others at k=5: z peaks in the middle seat (3), the edges (1, 5) come last.
  assert.equal(order[0], 3);
  assert.deepEqual(order.slice(-2).sort(), [1, 5]);
});

/* -------------------------------------- the toss (09→10) and the board (14) */
// The shipped manifest, so the pins hold for the assets that are actually rendered.
const REAL = JSON.parse(readFileSync(new URL("../media/table3d/table3d.json", import.meta.url)));
const MP = { ...M, post: REAL.post, board: REAL.board };

test("your toss is a frame strip that lands on its last frame, and your slip arrives as it goes in", () => {
  const seats = [{ seat: 0, name: "Åse", state: "gm" }, { seat: 3, name: "Meg", state: "done", me: true }];
  const html = t3Table({ m: MP, base: B, seats, slips: 2, post: { seat: 3, t: 0, src: SRC(3, "post") } });
  assert.ok(html.includes(SRC(3, "post")), "the hand is my own, in my own sleeve");
  assert.match(html, new RegExp(`steps\\(${REAL.post.frames}, jump-none\\)`), "n frames, both ends shown");
  assert.match(html, /t3-posting/);
  const delay = Math.round(REAL.post.ms * REAL.post.land);
  assert.match(html, new RegExp(`t3-mine" style="animation-delay:${delay}ms"`), "the newest slip appears at the land frame");
  assert.equal((html.match(/t3-mine/g) || []).length, 1, "only one slip is mine");
});

test("Reduced Motion and a finished toss show no hand: the slip is simply in the box", () => {
  const seats = [{ seat: 0, name: "Åse", state: "gm" }, { seat: 3, name: "Meg", state: "done", me: true }];
  const still = t3Table({ m: MP, base: B, seats, slips: 1, post: { seat: 3, t: 0, still: true, src: SRC(3, "post") } });
  assert.ok(!still.includes("t3-post\"") && !still.includes("t3-posting"));
  assert.match(still, /animation-delay:0ms/);
  const done = t3Table({ m: MP, base: B, seats, slips: 1, post: { seat: 3, t: 5000, src: SRC(3, "post") } });
  assert.ok(!done.includes(SRC(3, "post")), "a toss that is over is not replayed on re-render");
  assert.ok(!t3Table({ m: M, base: B, seats, slips: 1, post: { seat: 3, t: 0, src: SRC(3, "post") } }).includes("t3-post"), "no post in the manifest, no hand");
  assert.ok(!t3Table({ m: MP, base: B, seats, slips: 1, post: { seat: 3, t: 0 } }).includes("t3-post\""), "no composed hand yet, no hand: the slip still lands");
});

test("tallies: four uprights, the fifth crosses them, and the same strokes on every phone", () => {
  assert.equal(t3HasBoard(REAL), true);
  assert.equal(t3HasBoard(M), false);
  const L = t3TallyLayout({ m: REAL, rows: 5, most: 12, target: 15 });
  for (const k of [1, 2, 3, 4, 6, 9]) {
    const [x1, , x2] = t3TallyLine(L, 1, k);
    assert.ok(Math.abs(x1 - x2) < 6, `stroke ${k} stands upright`);
  }
  const [a, , b] = t3TallyLine(L, 1, 5);
  const [u1] = t3TallyLine(L, 1, 1), [u4] = t3TallyLine(L, 1, 4);
  assert.ok(a < u1 && b > u4, "the fifth runs across all four uprights");
  assert.deepEqual(t3TallyLine(L, 2, 7), t3TallyLine(L, 2, 7));
  // the furthest stroke a 40-point game can need still sits on the card, left of the totals
  const W = t3TallyLayout({ m: REAL, rows: 8, most: 40, target: 40 });
  const [, , xEnd] = t3TallyLine(W, 7, 40);
  assert.ok(xEnd < W.x1 + W.gap && xEnd > W.x0);
  const [, , , yEnd] = t3TallyLine(W, 7, 39);
  assert.ok(yEnd < W.ch, "the last row stays on the card");
});

test("the board names every player escaped, writes in the Chair's hand and never shows a round's text", () => {
  const rows = [
    { name: "Åse", count: 0, total: 0, gm: true },
    { name: "<i>Bo</i>", count: 6, total: 6 },
    { name: "Bartholomew-Johannes", count: 2, total: 2 },
  ];
  const html = t3Board({ m: REAL, base: B, seats: [], rows, target: 15, handSrc: SRC(2, "hand"), zoom: true,
    labels: { player: "Spiller", total: "Sum", goal: "Mål" }, label: "Poengtavla" });
  assert.ok(html.includes("&lt;i&gt;Bo&lt;/i&gt;") && !html.includes("<i>"), "names are escaped");
  assert.ok(html.includes("Bartholomew…") && !html.includes("Bartholomew-Johannes"), "long names are cut, not overflowing");
  assert.ok(html.includes(SRC(2, "hand")), "the hand belongs to the Chair");
  assert.ok(!t3Board({ m: REAL, base: B, rows }).includes("t3hand"), "no composed hand yet, no hand");
  assert.equal((html.match(/class="t3-tally"/g) || []).length, 8, "one stroke per point already on the card");
  assert.match(html, /t3-zoom-in/);
  assert.match(html, /--t3-z1:translate\([^)]*\) scale\([0-9.]+\)/);
  assert.ok(!html.includes("t3-cgavel"), "the card carries names, strokes and totals only");
  assert.ok(!t3Board({ m: REAL, base: B, rows }).includes("t3-zoom-in"), "a re-render starts on the card, it does not zoom again");
});
