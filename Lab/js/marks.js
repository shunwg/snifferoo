// marks.js — the drawn marks of the opt-in Protokoll skin (.design/remake-01/spec.md §Marks).
// Pure: returns SVG strings, never touches the DOM. ui.js asks for these only when
// <html data-skin="protokoll">; the classic skin never calls into this file.
//
// One stroke language for every icon: 24-unit grid, 1.75 stroke, round caps and
// joins, currentColor, aria-hidden (the text beside an icon carries its meaning).
// Colours come only through tokens (var(--pk-*), var(--color-player-N)), so the
// marks re-colour with the skin and never import a hex of their own.
//
// Bundle note: build-standalone.mjs concatenates every module into one scope, so
// every top-level name here carries the mk prefix.

/* Unique ids for <clipPath>/<path> references. A shield is drawn many times per
   screen; a shared id would make every token clip against the first one. */
let mkSeq = 0;
const mkId = (p) => `${p}${(++mkSeq).toString(36)}`;

const mkSvg = (vb, w, h, body, cls = "") =>
  `<svg class="mk${cls ? " " + cls : ""}" viewBox="${vb}" width="${w}" height="${h}" aria-hidden="true" focusable="false">${body}</svg>`;

// Stroke icons on the 24 grid. Kept as one table so the stroke weight is stated once.
const MK_ICON = {
  link: '<ellipse cx="8.6" cy="12" rx="5.6" ry="3.9"/><ellipse cx="15.4" cy="12" rx="5.6" ry="3.9"/>',
  gavel: '<path d="M10.2 8.4l5.4-5.4 5.4 5.4-5.4 5.4z"/><path d="M12.9 11.1L4 20"/><path d="M3 21.2h9.5"/>',
  crown: '<path d="M4 17.5L2.8 7.6l5 3.7L12 4.6l4.2 6.7 5-3.7L20 17.5z"/><path d="M4.4 20.6h15.2"/>',
  check: '<path d="M5 12.6l4.4 4.4L19.2 7.2"/>',
  back: '<path d="M19.5 12H5"/><path d="M11 6l-6 6 6 6"/>',
  speaker: '<path d="M4 9.5h3.6L12.5 5v14l-4.9-4.5H4z"/><path d="M15.6 9a4.2 4.2 0 0 1 0 6"/><path d="M18.3 6.4a8 8 0 0 1 0 11.2"/>',
  speakerOff: '<path d="M4 9.5h3.6L12.5 5v14l-4.9-4.5H4z"/><path d="M16 9.5l5 5"/><path d="M21 9.5l-5 5"/>',
  board: '<rect x="3.5" y="3.5" width="17" height="17" rx="1.5"/><path d="M3.5 9.2h17M3.5 14.8h17M9.2 3.5v17M14.8 3.5v17"/>',
  phone: '<rect x="6.5" y="2.8" width="11" height="18.4" rx="2.2"/><path d="M10.4 18h3.2"/>',
  phones: '<rect x="2.6" y="5.2" width="8.4" height="14.6" rx="1.8"/><path d="M5.6 17h2.4"/><rect x="13" y="5.2" width="8.4" height="14.6" rx="1.8"/><path d="M16 17h2.4"/><path d="M8.6 2.8c2-1 4.8-1 6.8 0"/>',
  globe: '<circle cx="12" cy="12" r="8.8"/><path d="M3.2 12h17.6"/><path d="M12 3.2c2.6 2.4 3.9 5.3 3.9 8.8s-1.3 6.4-3.9 8.8c-2.6-2.4-3.9-5.3-3.9-8.8s1.3-6.4 3.9-8.8z"/>',
  slip: '<path d="M6 3.5h8.5L19 8v12.5H6z"/><path d="M14.5 3.5V8H19"/><path d="M9 12.5h7M9 16h5"/>',
  lock: '<path d="M5 4h14v9.5c0 4-3 6.2-7 7.5-4-1.3-7-3.5-7-7.5z"/><circle cx="12" cy="10.6" r="2.1"/><path d="M12 12.7v3"/>',
  play: '<path d="M8 5.2v13.6L19 12z"/>',
};

/** One stroke icon. `size` is the rendered square in px. */
export function mkIcon(name, size = 20, cls = "") {
  const body = MK_ICON[name];
  if (!body) return "";
  return `<svg class="mk mk-ic${cls ? " " + cls : ""}" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
}

/* ---------- the logo: Lurendreier's arms ----------
   Two tinctures, as an arms must be: asur field, gull rim and charges. Two charges
   tell the whole game: the sly eye (heavy lid, pupil glancing aside) reads the
   room, the pencil beneath it writes the lie. The pencil sits at a slant like a
   half-smile. Drawn on a 100-unit grid; the asur field gives the edge on paper and
   the gull rim gives it on oak. Checked at 22, 64 and 512 px: at 22 the eye alone
   carries it. Replaced the ø-chain-and-gavel charge at the 2026-12-07 rename. */
const MK_LOGO_BODY = (a, g) =>
  `<path d="M10 8H90V62C90 90 72 105 50 113C28 105 10 90 10 62Z" style="fill:${a};stroke:${g}" stroke-width="5" stroke-linejoin="round"/>`
  + `<path d="M20 49Q50 23 80 49Q50 71 20 49Z" fill="none" style="stroke:${g}" stroke-width="6.5" stroke-linejoin="round"/>`
  + `<path d="M20 49Q50 23 80 49Q50 38 20 49Z" style="fill:${g}"/>`
  + `<circle cx="63" cy="52" r="8" style="fill:${g}"/>`
  + `<g transform="translate(50 84) rotate(-14)"><rect x="-24" y="-5.5" width="38" height="11" rx="2" style="fill:${g}"/>`
  + `<path d="M14 -5.5L29 0L14 5.5Z" style="fill:${g}"/><path d="M-18 -5.5V5.5M14 -5.5V5.5" style="stroke:${a}" stroke-width="2.6"/></g>`;
export function mkLogo(height = 26, cls = "") {
  const w = Math.round(height * 100 / 120);
  return `<svg class="mk mk-logo${cls ? " " + cls : ""}" viewBox="0 0 100 120" width="${w}" height="${height}" role="img" aria-hidden="true" focusable="false">${MK_LOGO_BODY("var(--pk-asur)", "var(--pk-gull)")}</svg>`;
}

/* ---------- the player token: a two-tincture shield ----------
   Tincture (var(--color-player-N)) + gull, split by the seat's heraldic partition,
   initial in a papir roundel at the centre. Partition is the second channel, so
   two players stay apart in greyscale and for a colour-blind eye. */
export const MK_PARTITIONS = ["helt", "kløvd", "delt", "skrådelt", "skråkløvd", "kvadrert", "sparre", "ginnet"];

const MK_SHIELD = "M2 2H28V19C28 28 21 32 15 34C9 32 2 28 2 19Z";

function mkPartition(p) {
  // Gold pieces laid over the tincture field, on the 30×36 box (centre 15,17).
  switch (p) {
    case 1: return '<rect x="15" y="0" width="15" height="36"/>';                                   // kløvd
    case 2: return '<rect x="0" y="17" width="30" height="19"/>';                                    // delt
    case 3: return '<path d="M0 0L30 36H0Z"/>';                                                      // skrådelt
    case 4: return '<path d="M30 0V36H0Z"/>';                                                        // skråkløvd
    case 5: return '<rect x="15" y="0" width="15" height="17"/><rect x="0" y="17" width="15" height="19"/>'; // kvadrert
    case 6: return '<path d="M0 36V30L15 13L30 30V36Z"/>';                                           // sparre
    case 7: return '<path d="M15 17L15 0H30Z M15 17L30 17V36Z M15 17L15 36H0Z M15 17L0 17V0Z"/>';    // ginnet
    default: return "";                                                                              // helt
  }
}

/** Seat index from an AVA colour string ("var(--color-player-3)" → 2); -1 when not a seat colour. */
export function mkSeatOf(color) {
  const m = String(color ?? "").match(/--color-player-(\d+)/);
  return m ? Number(m[1]) - 1 : -1;
}

/** The shield token. `seat` picks tincture + partition; `size` is the height in px. */
export function mkShield({ seat = -1, name = "", size = 26, cls = "", label = "" } = {}) {
  const ch = String(name).trim().charAt(0).toUpperCase()
    .replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const tint = seat >= 0 ? `var(--color-player-${(seat % 8) + 1})` : "var(--pk-blekk2)";
  const part = seat >= 0 ? seat % 8 : 0;
  const id = mkId("mkc");
  const w = Math.round(size * 30 / 36);
  const a11y = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"';
  return `<svg class="mk mk-shield${cls ? " " + cls : ""}" viewBox="0 0 30 36" width="${w}" height="${size}" ${a11y} focusable="false">`
    + `<clipPath id="${id}"><path d="${MK_SHIELD}"/></clipPath>`
    + `<g clip-path="url(#${id})"><rect width="30" height="36" style="fill:${tint}"/>`
    + `<g style="fill:var(--pk-gull)">${mkPartition(part)}</g></g>`
    + `<path d="${MK_SHIELD}" fill="none" style="stroke:var(--pk-blekk)" stroke-width="1.6" stroke-linejoin="round"/>`
    + `<circle cx="15" cy="17" r="8.4" style="fill:var(--pk-papir-lys);stroke:var(--pk-blekk)" stroke-width="1.1"/>`
    + (ch ? `<text x="15" y="17" dy=".36em" text-anchor="middle" style="fill:var(--pk-blekk);font:700 11px var(--pk-font-body)">${ch}</text>` : "")
    + `</svg>`;
}

/* ---------- the seal: the truth's stamp ----------
   Segl rings, a drawn tick, and the verdict word set on the ring path. The word
   is passed in so it is localised (Vedtatt / Carried). */
export function mkSeal(word = "", size = 84, cls = "") {
  const id = mkId("mks");
  const safe = String(word).replace(/[&<>"']/g, "");
  return mkSvg("0 0 100 100", size, size,
    '<circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="2.6 2.2"/>'
    + '<circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" stroke-width="2.4"/>'
    + '<circle cx="50" cy="50" r="22" fill="none" stroke="currentColor" stroke-width="1.6"/>'
    + `<path id="${id}" d="M24 50a26 26 0 1 1 52 0" fill="none"/>`
    + `<text style="fill:currentColor;font:700 11px var(--pk-font-body)" letter-spacing=".6"><textPath href="#${id}" startOffset="50%" text-anchor="middle">${safe}</textPath></text>`
    + '<path d="M38.5 51l7.5 7.5 16-16.5" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
    + '<path d="M32 77h36" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    `mk-seal${cls ? " " + cls : ""}`);
}

/* ---------- the struck roundel: a bluff's letter, struck from the minutes ----------
   The letter is struck, never the proposal — the lie stays readable for the
   argument (spec: "strike the letter, not the sentence"). `struck` false draws
   the plain roundel; the strike path carries pathLength=1 so CSS can draw it. */
export function mkRoundel(letter, { struck = false, size = 38, cls = "" } = {}) {
  const l = String(letter ?? "").slice(0, 2).replace(/[&<>"']/g, "");
  return mkSvg("0 0 40 40", size, size,
    '<circle cx="20" cy="20" r="17.5" fill="none" stroke="currentColor" stroke-width="1.75"/>'
    + `<text x="20" y="20" dy=".35em" text-anchor="middle" style="fill:currentColor;font:400 22px var(--pk-font-display)">${l}</text>`
    + (struck ? '<path class="mk-strike" d="M7 33L33 7" pathLength="1" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>' : ""),
    `mk-roundel${struck ? " struck" : ""}${cls ? " " + cls : ""}`);
}

/* ---------- Krysset: the ballot cross ----------
   Two ink strokes in the ballot box. pathLength=1 on each so the draw-in is the
   same 0→1 dashoffset at any size. */
export function mkKryss(size = 30, cls = "") {
  return mkSvg("0 0 32 32", size, size,
    '<path class="mk-k1" d="M7 7l18 18" pathLength="1" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>'
    + '<path class="mk-k2" d="M25 7L7 25" pathLength="1" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>',
    `mk-kryss${cls ? " " + cls : ""}`);
}

// Named shorthands for the call sites, so ui.js reads as intent.
export const mkGavel = (size = 18, cls = "") => mkIcon("gavel", size, cls);
export const mkLink = (size = 22, cls = "") => mkIcon("link", size, cls);
export const mkCrown = (size = 16, cls = "") => mkIcon("crown", size, cls);
export const mkCheck = (size = 16, cls = "") => mkIcon("check", size, cls);
