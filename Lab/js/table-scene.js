// table-scene.js — the people at the table, drawn for the opt-in Protokoll skin.
//
// Three pictures, all pure SVG strings (no DOM, no state), so ui.js decides when
// and this file only decides how it looks:
//   tsAvatar   a player, head and shoulders, wearing one of the TS_FACES
//   tsSketch   you, bent over a notebook, the pencil and the scribble growing
//              with what you have typed (09 BLUFF)
//   tsTable    the table seen from your own chair: everyone else across it,
//              who is still writing, whose slip is in, the box in the middle
//              (10 WAIT)
//
// Faces are the only thing a player can show the table that is not a move. They
// are chosen by the player (or a bot), travel as ordinary public state, and never
// touch the rules: the engine has no idea they exist.
//
// Stroke language is marks.js's: blekk outlines, round caps, colours only through
// tokens (var(--pk-*), var(--color-player-N)). Bundle note: every top-level name
// carries the ts prefix (build-standalone.mjs concatenates modules into one scope).

/** Faces a player can pull, in menu order. The first is the resting face. */
export const TS_FACES = ["pokerfjes", "lur", "mistenksom", "sjokk", "ler", "svett", "tenker"];

const tsTint = (seat) => (seat >= 0 ? `var(--color-player-${(seat % 8) + 1})` : "var(--pk-blekk2)");
const tsEsc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* Facial features on the 60×64 avatar box; head centre (30, 27). Each face is
   only eyes, brows and mouth: the head never changes, so a change of face reads
   as the person reacting, not as a different person. */
const TS_FEATURES = {
  pokerfjes:
    '<path d="M21.5 22.5h6M32.5 22.5h6"/><circle cx="25" cy="27.6" r="1.4" class="ts-ink"/><circle cx="35" cy="27.6" r="1.4" class="ts-ink"/>'
    + '<path d="M25.5 35.5h9"/>',
  lur:
    '<path d="M21.5 23.5l6-.6M32.5 21.2l6 1.6"/><path d="M22 27.4q3-1.6 6 0M32 27.4q3-1.6 6 0"/>'
    + '<circle cx="26.8" cy="28.2" r="1.3" class="ts-ink"/><circle cx="36.8" cy="28.2" r="1.3" class="ts-ink"/>'
    + '<path d="M25 35.6q5 2.2 10.4-2"/>',
  mistenksom:
    '<path d="M21.5 21.4l6 2.2M32.5 22.4l6-.4"/><path d="M22 28h6M32 27.6h6"/>'
    + '<circle cx="25" cy="28" r="1.1" class="ts-ink"/><circle cx="35" cy="27.6" r="1.1" class="ts-ink"/>'
    + '<path d="M27 36h6.5"/>',
  sjokk:
    '<path d="M21.5 20.4q3-2 6 0M32.5 20.4q3-2 6 0"/><circle cx="25" cy="27.4" r="2.6"/><circle cx="35" cy="27.4" r="2.6"/>'
    + '<circle cx="25" cy="27.4" r="1" class="ts-ink"/><circle cx="35" cy="27.4" r="1" class="ts-ink"/>'
    + '<ellipse cx="30" cy="36" rx="2.4" ry="3.2"/>',
  ler:
    '<path d="M21.5 21.6q3-1.4 6 0M32.5 21.6q3-1.4 6 0"/><path d="M22 28.4q3-3.2 6 0M32 28.4q3-3.2 6 0"/>'
    + '<path d="M24.6 33.4h10.8q-.6 5.8-5.4 5.8t-5.4-5.8z" class="ts-ink"/>',
  svett:
    '<path d="M21.5 23.2l6-1.6M32.5 21.6l6 1.6"/><circle cx="25" cy="27.6" r="1.4" class="ts-ink"/><circle cx="35" cy="27.6" r="1.4" class="ts-ink"/>'
    + '<path d="M25 36q1.3-1.4 2.6 0t2.6 0 2.6 0 2.4 0"/>'
    + '<path d="M44.2 19.6q2.4 3.6 0 5.2-2.4-1.6 0-5.2z" class="ts-sweat"/>',
  tenker:
    '<path d="M21.5 21.4l6 .9M32.5 20.6l6-1.6"/><circle cx="26.6" cy="26.4" r="1.3" class="ts-ink"/><circle cx="36.6" cy="26" r="1.3" class="ts-ink"/>'
    + '<path d="M26.5 36.2q3.5-1.6 7 .6"/>',
  // Not in the menu: the face you wear while you write (looking down at the page).
  skriver:
    '<path d="M21.5 22.2l6 .8M32.5 23l6-.8"/><path d="M22 28.6q3 1.6 6 0M32 28.6q3 1.6 6 0"/>'
    + '<path d="M27 35.4q3 1 6 0"/>',
};

/* The drawn stand-in for the avatar kit (avatar.js), used where the rendered kit
   cannot load (the one-file bundle on file://). Indexes follow AV_HAIR, AV_BEARD and
   AV_GLASSES so every choice on 26 still shows: a hairstyle is a back layer (behind
   the head) plus a front layer (over the brow), a beard sits under the face lines,
   glasses over them. Simple shapes on purpose: it reads at 34 px. */
const TS_CAP = "M16.9 25C16.4 11.6 43.6 11.6 43.1 25 38.6 18.4 23 17.8 16.9 25Z";
const TS_HAIR = [
  { },                                                                                   // none
  { front: "M17 31Q15.6 22 19.6 19.4Q18.6 25 20.2 30ZM43 31Q44.4 22 40.4 19.4Q41.4 25 39.8 30Z" }, // band
  { front: TS_CAP },                                                                     // crop
  { front: "M16.9 25C16.4 11 43.6 10 43.6 24 40 19 30 16.5 22 21 20.5 22 18.4 23.4 16.9 25Z" }, // swoop
  { front: "M16.5 27C15.5 10 44.5 10 43.5 27Q42 21.6 30 21.4Q18 21.6 16.5 27Z" },        // mop
  { back: "M15.6 36C13 12 47 12 44.4 36Z", front: TS_CAP },                              // bob
  { back: "M14.6 48C11 12 49 12 45.4 48Z", front: TS_CAP },                              // long
  { back: '<circle cx="30" cy="10.4" r="4.8"/>', front: TS_CAP },                         // bun
  { back: "M14.4 26h4v24a2 2 0 0 1-4 0ZM41.6 26h4v24a2 2 0 0 1-4 0Z", front: TS_CAP },  // braids
  { back: '<circle cx="19" cy="18" r="5.4"/><circle cx="25" cy="13.4" r="5.4"/><circle cx="32" cy="12.6" r="5.4"/><circle cx="38.6" cy="15" r="5.4"/><circle cx="42.4" cy="21" r="5"/><circle cx="17" cy="24" r="4.6"/>',
    front: '<circle cx="21.6" cy="17.6" r="3.8"/><circle cx="27" cy="15.6" r="4"/><circle cx="33" cy="15.6" r="4"/><circle cx="38.4" cy="17.6" r="3.8"/>' }, // curls
  { back: '<ellipse cx="30" cy="20.6" rx="20" ry="16.4"/>', front: TS_CAP },              // afro
];
const TS_STACHE = "M24.6 33.4Q30 30.8 35.4 33.4Q33 34.6 30 33.6Q27 34.6 24.6 33.4Z";
const TS_BEARD = [
  "",
  '<path d="M17.6 31Q19 41.5 30 42.2Q41 41.5 42.4 31Q40 38 30 38.6Q20 38 17.6 31Z" opacity=".38"/>',  // stubble
  `<path d="${TS_STACHE}"/>`,                                                                       // moustache
  `<path d="${TS_STACHE}"/><path d="M26.4 38.4Q30 37.2 33.6 38.4Q33 42.6 30 43.2Q27 42.6 26.4 38.4Z"/>`, // goatee
  `<path d="M16.9 28Q17.4 44.4 30 45Q42.6 44.4 43.1 28Q41 37 36 37.6Q33 35.4 30 35.4Q27 35.4 24 37.6Q19 37 16.9 28Z"/><path d="${TS_STACHE}"/>`, // full
];
const TS_GLASSES = [
  "",
  '<circle cx="25" cy="27.4" r="3.8"/><circle cx="35" cy="27.4" r="3.8"/><path d="M28.8 27.1q1.2-.9 2.4 0M21.2 26.6l-4 -1M38.8 26.6l4 -1"/>',
  '<rect x="20.6" y="24.4" width="8.6" height="6.2" rx="1.2"/><rect x="30.8" y="24.4" width="8.6" height="6.2" rx="1.2"/><path d="M29.2 27.2h1.6M20.6 26.4l-3.4-1M39.4 26.4l3.4-1"/>',
];
const tsPart = (d, cls, style = "") => !d ? "" : d.startsWith("<")
  ? `<g class="${cls}"${style}>${d}</g>` : `<path d="${d}" class="${cls}"${style}/>`;
const tsPick = (list, i) => (Number.isInteger(i) && i >= 0 && i < list.length ? list[i] : null);

/** The body as SVG markup on the 60×64 box (no <svg> wrapper), so the table can place many. */
// look: {skin, hair, h, b, g} from the player's own look (avatar.js), so the drawn
// fallback still shows who you made yourself; without it the drawing keeps the skin's
// own inks and a short crop. `bald` is the older spelling of h === 0.
function tsBody(seat, face, look = null) {
  const f = TS_FEATURES[face] ?? TS_FEATURES.pokerfjes;
  const okHex = (v) => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v.trim());
  const skin = look && okHex(look.skin) ? ` style="fill:${look.skin.trim()}"` : "";
  const hair = look && okHex(look.hair) ? ` style="fill:${look.hair.trim()}"` : "";
  const style = tsPick(TS_HAIR, look?.h) ?? (look?.bald ? TS_HAIR[0] : TS_HAIR[2]);
  const beard = tsPick(TS_BEARD, look?.b) ?? "";
  const specs = tsPick(TS_GLASSES, look?.g) ?? "";
  return tsPart(style.back, "ts-hair", hair)
    + `<path d="M5 64C7 47 18 42.5 30 42.5S53 47 55 64Z" style="fill:${tsTint(seat)}" class="ts-line"/>`
    + `<path d="M24 42.8q6 5.4 12 0" class="ts-line" fill="none"/>`
    + `<ellipse cx="30" cy="27" rx="13.2" ry="15.2" class="ts-line ts-skin"${skin}/>`
    + (beard ? `<g class="ts-hair ts-beard"${hair}>${beard}</g>` : "")
    + tsPart(style.front, "ts-hair", hair)
    + `<g class="ts-face" fill="none">${f}</g>`
    + (specs ? `<g class="ts-glasses" fill="none">${specs}</g>` : "");
}

/** One player, head and shoulders. `size` is the rendered height in px. */
export function tsAvatar({ seat = -1, face = "pokerfjes", size = 64, cls = "", look = null } = {}) {
  const w = Math.round(size * 60 / 64);
  return `<svg class="ts ts-avatar${cls ? " " + cls : ""}" viewBox="0 0 60 64" width="${w}" height="${size}" aria-hidden="true" focusable="false">${tsBody(seat, face, look)}</svg>`;
}

/* ---------- 09 BLUFF: you, writing the lie ----------
   The scribble is a picture of how much you have written, not of what: one line
   per ~18 characters, the last one as long as the remainder, so a player across
   the table glancing at your screen learns nothing they could not hear. */
export function tsSketch({ seat = -1, length = 0, look = null } = {}) {
  const per = 18, maxLines = 5;
  const n = Math.min(length, per * maxLines);
  const full = Math.floor(n / per), rest = n % per;
  const lines = [];
  for (let i = 0; i < full; i++) lines.push(1);
  if (rest > 0 && lines.length < maxLines) lines.push(rest / per);
  // The notebook page in its own skewed plane (x 58..112, y 62..92).
  const row = (i) => 68 + i * 5;
  const pen = { x: 64, y: row(0) };
  const scrib = lines.map((f, i) => {
    const x0 = 63, x1 = x0 + 42 * f, y = row(i);
    let d = `M${x0} ${y}`;
    for (let x = x0; x < x1; x += 4) d += `q1 -1.6 2 0t2 0`;
    pen.x = x1; pen.y = y;
    return `<path d="${d}" class="ts-scrib"/>`;
  }).join("");
  return `<svg class="ts ts-sketch" viewBox="0 0 120 96" width="120" height="96" aria-hidden="true" focusable="false">`
    + `<g transform="translate(4 18) scale(.95)">${tsBody(seat, "skriver", look)}</g>`
    + `<path d="M60 60L116 58 118 94 56 95Z" class="ts-line ts-page"/>`
    + `<path d="M58 66.2L117 64.4M58 71.2L117 69.4M58 76.2L117 74.4M58 81.2L117 79.4M58 86.2L117 84.4" class="ts-rule"/>`
    + `<g transform="skewY(-1.8)">${scrib}</g>`
    + `<g class="ts-pen" transform="translate(${pen.x.toFixed(1)} ${(pen.y - 1.8 - pen.x * 0.031).toFixed(1)})">`
    + `<g transform="rotate(-38)"><rect x="0" y="-2.2" width="22" height="4.4" rx="1" class="ts-line ts-pencil"/>`
    + `<path d="M0 -2.2L-5 0 0 2.2Z" class="ts-line ts-skin"/><path d="M-5 0l1.6-.64v1.28z" class="ts-ink"/></g>`
    + `<circle cx="9" cy="-9" r="5.2" class="ts-line ts-skin"/></g>`
    + `</svg>`;
}

/* ---------- 10 WAIT: the table from your chair ----------
   You sit at the near edge, so you never see your own face: your notebook and
   your shield lie in front of you instead, and the table carries everyone else
   across from you, left to right in seat order starting after you, the way they
   would actually sit. */
const TS_W = 360, TS_H = 280, TS_CX = 180, TS_CY = 196, TS_RX = 170, TS_RY = 62;
const tsEdgeY = (x) => TS_CY - TS_RY * Math.sqrt(Math.max(0, 1 - ((x - TS_CX) / TS_RX) ** 2));

/**
 * @param seats  [{ seat, name, face, state: "thinking"|"done"|"gm", me }] in seat order
 * @param slips  how many slips are in the box
 * @param label  accessible description of the whole picture
 */
export function tsTable({ seats = [], slips = 0, label = "" } = {}) {
  const meAt = seats.findIndex((s) => s.me);
  const others = meAt < 0 ? seats : [...seats.slice(meAt + 1), ...seats.slice(0, meAt)];
  const me = meAt < 0 ? null : seats[meAt];
  const k = others.length;
  let people = "", props = "";
  others.forEach((s, i) => {
    // Spread across the far arc; the outer two sit a little forward and larger.
    const tpos = k === 1 ? 0.5 : i / (k - 1);
    const x = 50 + tpos * (TS_W - 100);
    const depth = 1 - Math.sin(Math.PI * tpos) * 0.2;      // 1 at the ends, .8 at the far middle
    const h = (k > 5 ? 84 : 100) * depth, w = h * 60 / 64;
    const top = tsEdgeY(x) + 24 * depth - h;
    people += `<g class="ts-seat ts-st-${s.state}" transform="translate(${(x - w / 2).toFixed(1)} ${top.toFixed(1)}) scale(${(h / 64).toFixed(3)})">${tsBody(s.seat, s.face, s.look ?? null)}`
      + (s.state === "thinking" ? `<g class="ts-think" transform="translate(40 -4)"><path d="M0 8a8 7 0 1 1 6 6.6L2 18l.6-4.8A7 7 0 0 1 0 8z" class="ts-line ts-bubble"/><circle cx="4" cy="8" r="1.3" class="ts-ink ts-d1"/><circle cx="8" cy="8" r="1.3" class="ts-ink ts-d2"/><circle cx="12" cy="8" r="1.3" class="ts-ink ts-d3"/></g>` : "")
      + `</g>`;
    // On the table in front of each person: their slip, or the gavel for the chair.
    const ey = tsEdgeY(x);
    const lx = TS_CX + (x - TS_CX) * 0.9;
    props += `<text x="${lx.toFixed(1)}" y="${(ey + 30 * depth).toFixed(1)}" text-anchor="middle" class="ts-name">${tsEsc(s.name)}</text>`;
    const nx = TS_CX + (x - TS_CX) * 0.62, ny = ey + 44 * depth;
    if (s.state === "done") props += `<path d="M${(nx - 9).toFixed(1)} ${(ny + 2).toFixed(1)}l14 -3 4 7 -14 3z" class="ts-line ts-slip"/>`;
    if (s.state === "gm") props += `<g transform="translate(${(nx - 9).toFixed(1)} ${(ny - 8).toFixed(1)}) scale(.8)" class="ts-gavel"><path d="M10.2 8.4l5.4-5.4 5.4 5.4-5.4 5.4z"/><path d="M12.9 11.1L4 20"/><path d="M3 21.2h9.5"/></g>`;
  });
  // The ballot box in the middle, and its count as slips sticking out of the slot.
  const box = `<g transform="translate(${TS_CX - 20} ${TS_CY - 22})" class="ts-box">`
    + `<path d="M0 12L20 4 40 12 40 30 20 38 0 30Z" class="ts-line ts-page"/><path d="M0 12L20 20 40 12M20 20V38" class="ts-line" fill="none"/>`
    + `<path d="M14 11.6l8 -3.2" class="ts-line" stroke-width="2.6"/>`
    + Array.from({ length: Math.min(slips, 8) }, (_, j) => `<path d="M${13 + j * 1.6} ${8.6 - j * .4}l6 -2.4 1.4 -6 -6 2.4z" class="ts-line ts-slip"/>`).join("")
    + `</g>`;
  // You: a notebook and your shield at the near edge.
  const mine = me ? `<g transform="translate(${TS_CX - 46} ${TS_H - 34})"><path d="M0 4L62 0 66 26 2 30Z" class="ts-line ts-page"/><path d="M8 10l40-2.4M8 16l30-1.8" class="ts-rule"/></g>`
    + `<g transform="translate(${TS_CX + 30} ${TS_H - 38})"><path d="M2 2H28V19C28 28 21 32 15 34C9 32 2 28 2 19Z" style="fill:${tsTint(me.seat)}" class="ts-line"/></g>` : "";
  return `<svg class="ts ts-table" viewBox="0 0 ${TS_W} ${TS_H}" role="img" aria-label="${tsEsc(label)}" focusable="false">`
    + `<ellipse cx="${TS_CX}" cy="${TS_CY + 8}" rx="${TS_RX}" ry="${TS_RY}" class="ts-under"/>`
    + people
    + `<ellipse cx="${TS_CX}" cy="${TS_CY}" rx="${TS_RX}" ry="${TS_RY}" class="ts-wood"/>`
    + `<ellipse cx="${TS_CX}" cy="${TS_CY - 4}" rx="${TS_RX * 0.6}" ry="${TS_RY * 0.55}" class="ts-pool"/>`
    + props + box + mine
    + `</svg>`;
}
