// avatar.test.mjs — your own look (avatar.js), segment 2. The pure half: the spec
// format a peer can send, the presets, the layer files, the compositor and the
// photo match. The browser half (loading, caching) is exercised by the walks.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import {
  AV_HAIR, AV_BEARD, AV_GLASSES, AV_SKINS, AV_HAIRCOLS, AV_FACES, avPreset, avParse, avStr, avLook, avFiles,
  avHex, avTints, avMix, avMatchPhoto,
} from "./avatar.js";

const TOK = JSON.parse(readFileSync(new URL("../../DesignSystem/tokens.json", import.meta.url)));
const PAL = TOK.color.avatar;

test("the palette in tokens.json is the one the spec indexes", () => {
  assert.equal(PAL.skin.length, AV_SKINS);
  assert.equal(PAL.hair.length, AV_HAIRCOLS);
  assert.equal(PAL.cloth.length, 8, "one sweater per seat");
});

test("a look is five small numbers and round-trips", () => {
  for (let seat = 0; seat < 8; seat++) {
    const v = avPreset(seat);
    assert.deepEqual(avParse(avStr(v)), v, `preset ${seat}`);
  }
  assert.deepEqual(avParse("s2h5c3b0g0"), { s: 2, h: 5, c: 3, b: 0, g: 0 });
});

test("anything a peer sends that is not a valid look is refused (and falls back to the seat's own)", () => {
  for (const bad of [null, 7, "", "s9h0c0b0g0", "s0h11c0b0g0", "s0h0c13b0g0", "s0h0c0b5g0", "s0h0c0b0g3",
    "s0h0c0b0g0x", "<img src=x>", "s1h1c1b1g1".repeat(3), { s: 1 }]) assert.equal(avParse(bad), null, String(bad));
  assert.deepEqual(avLook("garbage", 3), avPreset(3));
  assert.deepEqual(avLook(null, 11), avPreset(3), "seats wrap at eight");
});

test("every layer a look can ask for exists in the shipped kit", () => {
  const dir = new URL("../media/table3d/", import.meta.url);
  const all = [];
  for (const kind of ["bust", "write", "post", "hand"]) {
    const faces = kind === "bust" ? AV_FACES : ["pokerfjes"];
    for (const face of faces) {
      for (let h = 0; h < AV_HAIR.length; h++) for (let b = 0; b < AV_BEARD.length; b++) for (let g = 0; g < AV_GLASSES.length; g++) {
        const f = avFiles({ s: 0, h, c: 0, b, g }, kind, face);
        all.push(f.base, f.mask, ...f.opts.map((o) => o.file));
      }
    }
  }
  const missing = [...new Set(all)].filter((f) => !existsSync(new URL(f, dir)));
  assert.deepEqual(missing, []);
});

test("glasses keep their own colour; hair and beard take the hair colour", () => {
  const f = avFiles({ s: 0, h: 3, c: 0, b: 2, g: 1 }, "bust", "lur");
  assert.deepEqual(f.opts.map((o) => o.tint), ["hair", "hair", null]);
  assert.match(f.base, /bust-lur-base/);
  assert.match(avFiles({ s: 0, h: 0, c: 0, b: 0, g: 0 }, "bust", "nope").base, /bust-pokerfjes-base/, "an unknown face rests");
  assert.equal(avFiles({ s: 0, h: 3, c: 0, b: 2, g: 1 }, "hand").opts.length, 0, "a hand has no hair");
});

test("the sweater is the seat's colour; dyed hair keeps natural brows", () => {
  const blue = avTints({ s: 0, h: 1, c: 11, b: 0, g: 0 }, 2, PAL);
  const brown = avTints({ s: 0, h: 1, c: 2, b: 0, g: 0 }, 2, PAL);
  assert.deepEqual(blue.brow, brown.hair, "brows for dyed hair are brown");
  assert.notDeepEqual(avTints({ s: 0, h: 0, c: 0, b: 0, g: 0 }, 0, PAL).cloth, avTints({ s: 0, h: 0, c: 0, b: 0, g: 0 }, 1, PAL).cloth);
  assert.deepEqual(avHex("#ff8000"), [255, 128, 0]);
  assert.deepEqual(avHex("nonsense"), [255, 255, 255]);
});

test("the compositor multiplies a white base by the tint per masked group, in linear light", () => {
  const px = (r, g, b, a = 255) => [r, g, b, a];
  const base = new Uint8ClampedArray([...px(255, 255, 255), ...px(255, 255, 255), ...px(128, 128, 128), ...px(0, 0, 0, 0)]);
  const mask = new Uint8ClampedArray([...px(255, 0, 0), ...px(0, 255, 0), ...px(0, 0, 0), ...px(0, 0, 0)]);
  const lin = (v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const tints = { skin: [lin(200), lin(150), lin(100)], cloth: [lin(20), lin(40), lin(140)], brow: [0, 0, 0], hair: [0, 0, 0] };
  const out = new Uint8ClampedArray(base.length);
  avMix(out, base, mask, tints);
  const near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) <= 2);
  assert.ok(near([...out.slice(0, 3)], [200, 150, 100]), "white skin becomes the skin tone");
  assert.ok(near([...out.slice(4, 7)], [20, 40, 140]), "white sweater becomes the seat colour");
  assert.ok(near([...out.slice(8, 11)], [128, 128, 128]), "unmasked parts keep their own colour");
  assert.equal(out[15], 0, "transparent stays transparent");
});

// A synthetic face: background, skin oval, hair cap and optionally a dark chin.
function face({ skin, hair, beard = null, long = false, W = 200, H = 240 }) {
  const d = new Uint8ClampedArray(W * H * 4);
  const o = { cx: W / 2, cy: H * 0.46, rx: W * 0.27, ry: H * 0.32 };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let c = [90, 140, 90];
    const inFace = ((x - o.cx) / o.rx) ** 2 + ((y - o.cy) / o.ry) ** 2 <= 1.15;
    if (long && Math.abs(x - o.cx) < o.rx * 1.3 && y > o.cy - o.ry * 1.2 && y < o.cy + o.ry) c = hair;
    if (inFace) c = skin;
    if (y < o.cy - o.ry * 0.8 && Math.abs(x - o.cx) < o.rx * 1.1) c = hair ?? c;
    if (beard && inFace && y > o.cy + o.ry * 0.55) c = beard;
    const i = (y * W + x) * 4; d.set([...c, 255], i);
  }
  return { d, W, H, o };
}
const hexRgb = (h) => avHex(h);

test("the photo match reads skin and hair from the oval and snaps them to the palette", () => {
  const f = face({ skin: hexRgb(PAL.skin[6]), hair: hexRgb(PAL.hair[0]) });
  const cur = { s: 0, h: 2, c: 8, b: 0, g: 1 };
  const { look, found } = avMatchPhoto(f.d, f.W, f.H, f.o, PAL, cur);
  assert.equal(look.s, 6); assert.equal(look.c, 0);
  assert.equal(look.g, 1, "glasses are the player's choice, not the photo's");
  assert.ok(found.skin && found.hair && !found.beard);
});

test("a dark chin reads as a beard; a skin-coloured crown reads as no hair", () => {
  const bearded = face({ skin: hexRgb(PAL.skin[1]), hair: hexRgb(PAL.hair[1]), beard: hexRgb(PAL.hair[1]) });
  const r = avMatchPhoto(bearded.d, bearded.W, bearded.H, bearded.o, PAL, { s: 0, h: 2, c: 0, b: 0, g: 0 });
  assert.ok(r.found.beard); assert.ok(r.look.b > 0);
  const bald = face({ skin: hexRgb(PAL.skin[3]), hair: hexRgb(PAL.skin[3]) });
  const b = avMatchPhoto(bald.d, bald.W, bald.H, bald.o, PAL, { s: 0, h: 2, c: 0, b: 0, g: 0 });
  assert.equal(AV_HAIR[b.look.h], "none");
});

test("a photo with nothing in the oval suggests nothing", () => {
  const W = 50, H = 60; const d = new Uint8ClampedArray(W * H * 4);   // all transparent
  const r = avMatchPhoto(d, W, H, { cx: 25, cy: 28, rx: 13, ry: 19 }, PAL, avPreset(0));
  assert.equal(r.found.skin, false);
  assert.deepEqual(r.look, avPreset(0));
});
