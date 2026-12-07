// table3d.test.mjs — the 3D table builders (table3d.js), segment 2. Pure string
// builders over a manifest, so the claims pinned are what each may reveal.
import { test } from "node:test";
import assert from "node:assert/strict";
import { t3Ready, t3Bust, t3Table, t3Write } from "./table3d.js";

const seatsFor = (k) => Array.from({ length: k }, (_, i) => ({ x: 100 + i * 80, y: 300, h: 200, z: 3 - Math.abs(i - (k - 1) / 2) * 0.2 }));
const M = {
  size: [720, 560],
  seats: Object.fromEntries([2, 3, 4, 5, 6, 7].map((k) => [String(k), seatsFor(k)])),
  box: { x: 360, y: 330 }, near: { x: 360, y: 520 },
  head: { cx: 160, cy: 120, r: 70 },
  pad: [[120, 140], [260, 130], [270, 220], [125, 232]],
};
const B = "media/table3d";

test("a manifest missing a part is not ready (the app keeps the drawn table)", () => {
  assert.equal(t3Ready(M), true);
  assert.equal(t3Ready({ ...M, pad: undefined }), false);
  assert.equal(t3Ready(null), false);
});

test("the others sit across from you; you are never drawn as a bust at the table", () => {
  const seats = [
    { seat: 0, name: "Åse", state: "gm", face: "lur" },
    { seat: 1, name: "Meg", state: "done", me: true },
    { seat: 2, name: "<Ingrid>", state: "thinking" },
  ];
  const html = t3Table({ m: M, base: B, seats, slips: 1, label: "Bordet" });
  assert.ok(!html.includes("av-2-"), "my own bust is not at the table");
  assert.match(html, /av-1-lur\.webp/, "the chair shows the face they pulled");
  assert.match(html, /av-3-tenker\.webp/, "someone still writing shows the thinking face");
  assert.ok(html.includes("&lt;Ingrid&gt;") && !html.includes("<Ingrid>"), "names are escaped");
  assert.match(html, /class="t3-gavel"/);
  // Names run round the table from the seat after mine: Ingrid on the left.
  assert.ok(html.indexOf("&lt;Ingrid&gt;") < html.indexOf(">Åse<"));
});

test("an unknown face falls back to the poker face", () => {
  const html = t3Bust({ m: M, base: B, seat: 4, face: "nope", size: 40 });
  assert.match(html, /av-5-pokerfjes\.webp/);
});

test("the notebook shows how much you wrote, never what", () => {
  const a = t3Write({ m: M, base: B, seat: 0, length: 0 });
  const b = t3Write({ m: M, base: B, seat: 0, length: 40 });
  const c = t3Write({ m: M, base: B, seat: 0, length: 4000 });
  assert.equal((a.match(/<polyline/g) ?? []).length, 0);
  assert.equal((b.match(/<polyline/g) ?? []).length, 3);
  assert.equal((c.match(/<polyline/g) ?? []).length, 5, "capped, so length tells nothing past a full page");
  for (const h of [a, b, c]) assert.ok(!/<text/.test(h), "no text node can carry the bluff");
  assert.match(t3Write({ m: M, base: B, seat: 0, length: 3, writing: true }), /t3-write writing/);
});

test("busts are stacked far to near, so the nearer person overlaps", () => {
  const seats = Array.from({ length: 6 }, (_, i) => ({ seat: i, name: "P" + i, state: "done", me: i === 0 }));
  const html = t3Table({ m: M, base: B, seats, label: "x" });
  const order = [...html.matchAll(/av-(\d)-/g)].map((r) => +r[1]);
  // 5 others at k=5: z peaks in the middle seat (av-4), the edges (av-2, av-6) come last.
  assert.equal(order[0], 4);
  assert.deepEqual(order.slice(-2).sort(), [2, 6]);
});
