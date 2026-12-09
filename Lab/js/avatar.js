// avatar.js — your own face at the table (Lab only; Protokoll's 3D look).
//
// A person is five small numbers: skin tone, hairstyle, hair colour, beard and
// glasses ("s2h5c3b0g0"). The sweater is always your seat colour, so the table
// still reads by colour. .design/table3d/kit.js renders one generic person in
// every pose the app shows (seven faces, the writing loop, your hand posting the
// slip, the Chair's hand at the board) as a lit picture with the tintable parts
// in white, a flat mask that says which pixel is skin, sweater or brow, and each
// hairstyle, beard and pair of glasses as its own layer. This file multiplies
// those layers by the chosen colours, per pixel, and hands back an image URL.
//
// Split in two on purpose. Everything above the DOM line is pure and runs in
// node, so the tests pin the spec format, the presets and the pixel maths. Below
// it, the browser part loads and caches the layers and composes on demand.
//
// Privacy: the spec is the only thing that leaves this browser (to the other
// players, peer to peer, when you play online). A photo used for "match" is read
// into a canvas, sampled for colours and dropped; it is never stored or sent.
//
// BUNDLE NOTE: concatenated with every other module, so top-level names carry
// the av prefix (see Tools/build-standalone.mjs).

export const AV_HAIR = ["none", "band", "crop", "swoop", "mop", "bob", "long", "bun", "braids", "curls", "afro"];
export const AV_BEARD = ["none", "stubble", "moustache", "goatee", "full"];
export const AV_GLASSES = ["none", "round", "square"];
export const AV_SKINS = 9;          // color.avatar.skin
export const AV_HAIRCOLS = 13;      // color.avatar.hair; the last two are dyed
export const AV_DYED = [11, 12];
export const AV_FACES = ["pokerfjes", "lur", "mistenksom", "sjokk", "ler", "svett", "tenker"];

/* The eight people the table had before anyone could make their own, kept as the
   default look for each seat (and for bots), so nothing changes for a player who
   never opens the builder. */
const AV_PRESETS = [
  { s: 2, h: 5, c: 3, b: 0, g: 0 },
  { s: 4, h: 2, c: 1, b: 0, g: 0 },
  { s: 1, h: 7, c: 4, b: 0, g: 0 },
  { s: 6, h: 2, c: 1, b: 4, g: 0 },
  { s: 2, h: 1, c: 9, b: 2, g: 2 },
  { s: 3, h: 6, c: 0, b: 0, g: 0 },
  { s: 1, h: 3, c: 7, b: 0, g: 0 },
  { s: 7, h: 10, c: 9, b: 0, g: 1 },
];
const avSeatIdx = (seat) => (((Number(seat) || 0) % 8) + 8) % 8;

/** The default look for a seat. */
export const avPreset = (seat) => ({ ...AV_PRESETS[avSeatIdx(seat)] });

/** "s2h5c3b0g0" → {s,h,c,b,g}, or null for anything malformed or out of range.
 *  Run on every spec that arrives over the wire: a peer is just another browser. */
export function avParse(str) {
  if (typeof str !== "string" || str.length > 16) return null;
  const m = /^s(\d)h(\d{1,2})c(\d{1,2})b(\d)g(\d)$/.exec(str);
  if (!m) return null;
  const [s, h, c, b, g] = m.slice(1).map(Number);
  if (s >= AV_SKINS || h >= AV_HAIR.length || c >= AV_HAIRCOLS || b >= AV_BEARD.length || g >= AV_GLASSES.length) return null;
  return { s, h, c, b, g };
}
export const avStr = (v) => `s${v.s}h${v.h}c${v.c}b${v.b}g${v.g}`;

/** A seat's look: their own spec if it parses, else the seat's preset. */
export const avLook = (spec, seat) => avParse(spec) ?? avPreset(seat);

/** The layer files for a look in one pose. kind: bust | write | post | hand. */
export function avFiles(v, kind, face = "pokerfjes") {
  const pre = kind === "bust" ? `kit/bust-${AV_FACES.includes(face) ? face : "pokerfjes"}` : `kit/${kind}`;
  const opts = [];
  if (kind === "bust" || kind === "write") {
    if (v.h > 0) opts.push({ file: `${pre}-hair-${AV_HAIR[v.h]}.webp`, tint: "hair" });
    if (v.b > 0) opts.push({ file: `${pre}-beard-${AV_BEARD[v.b]}.webp`, tint: "hair" });
    if (v.g > 0) opts.push({ file: `${pre}-glasses-${AV_GLASSES[v.g]}.webp`, tint: null });
  }
  return { base: `${pre}-base.webp`, mask: `${pre}-mask.png`, opts };
}

/* ---------- colour ---------- */
export function avHex(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex ?? "").trim());
  if (!m) return [255, 255, 255];
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const AV_LIN = new Float32Array(256);
for (let i = 0; i < 256; i++) { const c = i / 255; AV_LIN[i] = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }
const AV_SRGB = new Uint8ClampedArray(4096);
for (let i = 0; i < 4096; i++) { const c = i / 4095; AV_SRGB[i] = Math.round(255 * (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055)); }
const avToS = (lin) => AV_SRGB[Math.max(0, Math.min(4095, Math.round(lin * 4095)))];
const avLinRgb = (rgb) => rgb.map((c) => AV_LIN[c]);

/** The four tints for a look, as linear rgb. pal: {skin:[hex], hair:[hex], cloth:[hex]}. */
export function avTints(v, seat, pal) {
  const hair = avHex(pal.hair[v.c]);
  const brow = AV_DYED.includes(v.c) ? avHex(pal.hair[2]) : hair;
  return {
    skin: avLinRgb(avHex(pal.skin[v.s])),
    cloth: avLinRgb(avHex(pal.cloth[avSeatIdx(seat)])),
    brow: avLinRgb(brow),
    hair: avLinRgb(hair),
  };
}

/**
 * The compositor. base and mask are RGBA bytes of the same size; out is written.
 * Per pixel: weights from the mask (red skin, green sweater, blue brows, the rest
 * natural) mix a tint, the lit base is multiplied by it in linear light, then each
 * option layer is laid over, tinted by the hair colour when it asks for it.
 */
export function avMix(out, base, mask, tints, opts = []) {
  const { skin, cloth, brow } = tints;
  for (let i = 0; i < base.length; i += 4) {
    let a = base[i + 3] / 255, r = 0, g = 0, b = 0;
    if (a > 0) {
      const wr = mask[i] / 255, wg = mask[i + 1] / 255, wb = mask[i + 2] / 255;
      const wn = Math.max(0, 1 - wr - wg - wb);
      r = AV_LIN[base[i]] * (wn + wr * skin[0] + wg * cloth[0] + wb * brow[0]);
      g = AV_LIN[base[i + 1]] * (wn + wr * skin[1] + wg * cloth[1] + wb * brow[1]);
      b = AV_LIN[base[i + 2]] * (wn + wr * skin[2] + wg * cloth[2] + wb * brow[2]);
    }
    for (const o of opts) {
      const oa = o.data[i + 3] / 255;
      if (oa <= 0) continue;
      const t = o.tint;
      const or = AV_LIN[o.data[i]] * (t ? t[0] : 1), og = AV_LIN[o.data[i + 1]] * (t ? t[1] : 1), ob = AV_LIN[o.data[i + 2]] * (t ? t[2] : 1);
      const na = oa + a * (1 - oa);
      r = (or * oa + r * a * (1 - oa)) / na; g = (og * oa + g * a * (1 - oa)) / na; b = (ob * oa + b * a * (1 - oa)) / na;
      a = na;
    }
    out[i] = avToS(r); out[i + 1] = avToS(g); out[i + 2] = avToS(b); out[i + 3] = Math.round(a * 255);
  }
  return out;
}

/* ---------- photo match (pure: works on RGBA bytes) ----------
   The player frames their face inside an oval; we read three places: the cheeks
   (skin), above the forehead (hair) and beside the jaw (long hair?), plus the chin
   (a beard is darker than the cheeks and close to the hair colour). Colours only;
   no face recognition, nothing kept. */
function avLab([r, g, b]) {
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const R = AV_LIN[r], G = AV_LIN[g], B = AV_LIN[b];
  const X = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047, Y = R * 0.2126 + G * 0.7152 + B * 0.0722, Z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
}
const avDE = (p, q) => { const a = avLab(p), b = avLab(q); return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); };
function avRegion(data, w, h, cx, cy, rx, ry) {
  const px = [];
  for (let y = Math.max(0, Math.floor(cy - ry)); y <= Math.min(h - 1, Math.ceil(cy + ry)); y++) {
    for (let x = Math.max(0, Math.floor(cx - rx)); x <= Math.min(w - 1, Math.ceil(cx + rx)); x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 > 1) continue;
      const i = (y * w + x) * 4; if (data[i + 3] < 200) continue;
      px.push([data[i], data[i + 1], data[i + 2]]);
    }
  }
  return px;
}
function avMedian(px) {
  if (!px.length) return null;
  // drop the darkest and brightest fifth (shadows, highlights), then the middle per channel
  const lum = (p) => p[0] * 0.3 + p[1] * 0.59 + p[2] * 0.11;
  const s = [...px].sort((a, b) => lum(a) - lum(b)); const k = Math.floor(s.length * 0.2);
  const mid = s.slice(k, Math.max(k + 1, s.length - k));
  return [0, 1, 2].map((c) => { const v = mid.map((p) => p[c]).sort((a, b) => a - b); return v[Math.floor(v.length / 2)]; });
}
const avNearest = (rgb, list, skip = []) => {
  let best = 0, bd = Infinity;
  list.forEach((hex, i) => { if (skip.includes(i)) return; const d = avDE(rgb, avHex(hex)); if (d < bd) { bd = d; best = i; } });
  return best;
};

/**
 * @param data,w,h  the framed photo as RGBA bytes
 * @param oval      {cx, cy, rx, ry} the face guide in the same pixels
 * @param pal       {skin:[hex], hair:[hex]}
 * @param current   the look being edited (style picks the player made are kept where the photo has nothing to say)
 * @returns {look, found: {skin, hair, long, beard}} — a suggestion, never applied silently
 */
export function avMatchPhoto(data, w, h, oval, pal, current) {
  const { cx, cy, rx, ry } = oval;
  const cheeks = [...avRegion(data, w, h, cx - rx * 0.45, cy + ry * 0.12, rx * 0.17, ry * 0.13), ...avRegion(data, w, h, cx + rx * 0.45, cy + ry * 0.12, rx * 0.17, ry * 0.13)];
  const skin = avMedian(cheeks);
  const out = { ...current };
  const found = { skin: !!skin, hair: false, long: false, beard: false };
  if (!skin) return { look: out, found };
  out.s = avNearest(skin, pal.skin);
  // hair: the crown just above the forehead line; if it is skin-coloured the player is bald or shaved
  const crown = avMedian(avRegion(data, w, h, cx, cy - ry * 0.98, rx * 0.5, ry * 0.12));
  if (crown && avDE(crown, skin) > 14) {
    found.hair = true;
    out.c = avNearest(crown, pal.hair, AV_DYED.filter((i) => avDE(crown, avHex(pal.hair[i])) > 12));
    // long: hair-coloured beside the jaw on both sides
    const side = (sx) => avRegion(data, w, h, cx + sx * rx * 1.08, cy + ry * 0.62, rx * 0.12, ry * 0.25);
    const near = (px) => px.length && px.filter((p) => avDE(p, crown) < 16).length / px.length > 0.45;
    found.long = near(side(-1)) && near(side(1));
    if (found.long && !["long", "braids", "bob"].includes(AV_HAIR[out.h])) out.h = AV_HAIR.indexOf("long");
    if (!found.long && ["none", "long", "braids"].includes(AV_HAIR[out.h])) out.h = AV_HAIR.indexOf("crop");
  } else if (crown) {
    if (!["none", "band"].includes(AV_HAIR[out.h])) out.h = AV_HAIR.indexOf("none");
  }
  // beard: the chin is clearly darker than the cheeks and not skin-coloured
  const chin = avMedian(avRegion(data, w, h, cx, cy + ry * 0.8, rx * 0.3, ry * 0.12));
  const lip = avMedian(avRegion(data, w, h, cx, cy + ry * 0.42, rx * 0.22, ry * 0.06));
  const dark = (p) => p && avLab(p)[0] < avLab(skin)[0] - 14 && avDE(p, skin) > 16;
  if (dark(chin)) { found.beard = true; out.b = dark(lip) ? AV_BEARD.indexOf("full") : AV_BEARD.indexOf("goatee"); }
  else if (dark(lip)) { found.beard = true; out.b = AV_BEARD.indexOf("moustache"); }
  return { look: out, found };
}

/* ======================================================================
   DOM line: everything below needs a browser. Guarded so node can import.
   ====================================================================== */
const AV_IMG = new Map();     // file → Promise<ImageData>
const AV_URL = new Map();     // key → url | Promise
let avBaseDir = "media/table3d";
let avReady = () => {};
let avPal = null;

/** Point the compositor at the media folder; onReady runs (debounced) when a picture lands. */
export function avSetup({ base, onReady } = {}) {
  if (base) avBaseDir = base;
  let t = 0;
  if (onReady) avReady = () => { clearTimeout(t); t = setTimeout(onReady, 30); };
}

/** The palette, read once from the generated tokens (color.avatar → --color-avatar-*). */
export function avPalette() {
  if (avPal) return avPal;
  const cs = typeof getComputedStyle === "function" ? getComputedStyle(document.documentElement) : null;
  const read = (k, n) => Array.from({ length: n }, (_, i) => (cs?.getPropertyValue(`--color-avatar-${k}-${i + 1}`) || "").trim() || "#ffffff");
  const p = { skin: read("skin", AV_SKINS), hair: read("hair", AV_HAIRCOLS), cloth: read("cloth", 8) };
  if (p.skin[0] !== "#ffffff") avPal = p;   // tokens not loaded yet: do not cache the fallback
  return p;
}

function avLoad(file) {
  if (AV_IMG.has(file)) return AV_IMG.get(file);
  const p = new Promise((res, rej) => {
    const img = new Image(); img.decoding = "async";
    img.onload = () => {
      const c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight;
      const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0);
      res(g.getImageData(0, 0, c.width, c.height));
    };
    img.onerror = () => rej(new Error("avatar layer missing: " + file));
    img.src = `${avBaseDir}/${file}`;
  });
  p.catch(() => AV_IMG.delete(file));   // a failed load may be retried on the next ask
  AV_IMG.set(file, p);
  return p;
}

async function avCompose(v, seat, kind, face) {
  const f = avFiles(v, kind, face);
  const [base, mask, ...opts] = await Promise.all([avLoad(f.base), avLoad(f.mask), ...f.opts.map((o) => avLoad(o.file))]);
  const tints = avTints(v, seat, avPalette());
  const c = document.createElement("canvas"); c.width = base.width; c.height = base.height;
  const g = c.getContext("2d"); const out = g.createImageData(base.width, base.height);
  avMix(out.data, base.data, mask.data, tints, opts.map((d, i) => ({ data: d.data, tint: f.opts[i].tint ? tints.hair : null })));
  g.putImageData(out, 0, 0);
  const blob = await new Promise((r) => (c.toBlob ? c.toBlob(r, "image/webp", 0.9) : r(null)));
  return blob ? URL.createObjectURL(blob) : c.toDataURL("image/png");
}

/**
 * The picture for a look in a pose, or null while it is being made (the caller
 * draws without it and onReady re-renders when it lands). Cached per look, seat,
 * pose and face; the sweater follows the seat, so the seat is part of the key.
 */
export function avSrc(spec, seat, kind = "bust", face = "pokerfjes") {
  if (typeof document === "undefined") return null;
  const v = avLook(spec, seat);
  const key = `${avStr(v)}|${avSeatIdx(seat)}|${kind}|${kind === "bust" ? face : ""}`;
  const hit = AV_URL.get(key);
  if (typeof hit === "string") return hit;
  if (!hit) {
    const p = avCompose(v, seat, kind, face).then((url) => { AV_URL.set(key, url); avReady(); return url; },
      () => { AV_URL.delete(key); return null; });
    AV_URL.set(key, p);
  }
  return null;
}

/** Warm the cache for the faces a game shows first (resting and thinking). */
export function avWarm(spec, seat, kinds = ["bust"]) {
  for (const k of kinds) {
    if (k === "bust") for (const f of ["pokerfjes", "tenker"]) avSrc(spec, seat, "bust", f);
    else avSrc(spec, seat, k);
  }
}
