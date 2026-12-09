// table3d.js — the people at the table in the film's 3D look (Protokoll skin).
//
// The film (.design/video-01) renders its table, lamp and cast in three.js. The
// app does not ship a 3D engine: .design/table3d renders the same scene from
// your chair into layers and busts once, and these pure builders stack them
// (back wall · people · table) and draw the live state on top: names, who is
// still thinking, who holds the gavel, slips in the box, the scribble that
// grows as you type. Same contract as table-scene.js, which stays as the drawn
// fallback for the single offline file and for any load that fails.
//
// Everything here is a string builder over a manifest (Lab/media/table3d/
// table3d.json); no DOM, no fetch, so node can test what it may and may not show.
//
// The people are composed per player (avatar.js: your own look, multiplied into
// the 3D kit), so every picture of a person arrives as a ready URL on the seat
// (`src`), or not yet: a seat without one is drawn without its picture, and the
// caller re-renders when it lands.

const t3Esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const t3Pct = (v, of) => `${((v / of) * 100).toFixed(3)}%`;

/** True when a manifest has what the builders read. */
export function t3Ready(m) {
  return !!(m && Array.isArray(m.size) && m.seats && m.head && m.pad && m.box && m.near);
}

/** A bust as a round face icon (mirror, strips, menu, toasts, profile cards). src: the composed bust. */
export function t3Bust({ m, src = null, size = 46, cls = "" } = {}) {
  const { cx, cy, r } = m.head;
  const k = size / (r * 2 * 1.12);
  const w = (m.bustPx ?? 320) * k;
  return `<span class="t3-bust${cls ? " " + cls : ""}${src ? "" : " t3-wait"}" style="width:${size}px;height:${size}px" aria-hidden="true">`
    + (src ? `<img src="${t3Esc(src)}" alt="" draggable="false" decoding="async" `
    + `style="width:${w.toFixed(1)}px;left:${(size / 2 - cx * k).toFixed(1)}px;top:${(size / 2 - cy * k).toFixed(1)}px">` : "")
    + `</span>`;
}

/** A whole bust, head and shoulders, scaled to a box (the avatar builder's mirror). */
export function t3Portrait({ src = null, size = 220, cls = "" } = {}) {
  return `<span class="t3-portrait${cls ? " " + cls : ""}${src ? "" : " t3-wait"}" style="width:${size}px;height:${size}px" aria-hidden="true">`
    + (src ? `<img src="${t3Esc(src)}" alt="" draggable="false" decoding="async">` : "") + `</span>`;
}

/** The table from your chair. seats: [{seat, name, face, state: "thinking"|"done"|"gm", me}]
 *  post: {seat, t (ms since the slip left your hand), ms, still} plays your own hand tossing
 *  the folded slip into the box (still: Reduced Motion, the slip only lands). */
export function t3Table({ m, base, seats = [], slips = 0, label = "", post = null } = {}) {
  const [W, H] = m.size;
  const meAt = seats.findIndex((s) => s.me);
  const others = meAt < 0 ? seats : [...seats.slice(meAt + 1), ...seats.slice(0, meAt)];
  const k = Math.max(2, Math.min(7, others.length));
  const spots = m.seats[String(k)] ?? m.seats[k] ?? [];
  let marks = "";
  const busts = [];
  others.slice(0, spots.length).forEach((s, i) => {
    const p = spots[i];
    if (s.src) busts.push([p.z ?? 0, `<img class="t3-p t3-st-${t3Esc(s.state)}" src="${t3Esc(s.src)}" alt="" draggable="false" decoding="async" `
      + `style="left:${t3Pct(p.x, W)};top:${t3Pct(p.y - p.h, H)};height:${t3Pct(p.h, H)}">`]);
    // A name tag on each chest (the table edge belongs to the box and the slips),
    // then their slip or the gavel on the table in front of them.
    const ty = p.y + 26 * (p.h / 260);
    marks += `<text x="${p.x.toFixed(1)}" y="${(p.y - p.h * 0.1).toFixed(1)}" text-anchor="middle" class="t3-name">${t3Esc(s.name)}</text>`;
    const nx = m.box.x + (p.x - m.box.x) * 0.55, ny = m.box.y + (ty - m.box.y) * 0.55 + 10;
    if (s.state === "done") marks += `<path d="M${(nx - 12).toFixed(1)} ${ny.toFixed(1)}l20 -4 5 9 -20 4z" class="t3-slip"/>`;
    if (s.state === "gm") marks += `<g class="t3-gavel" transform="translate(${(nx - 12).toFixed(1)} ${(ny - 12).toFixed(1)})"><path d="M13.6 11.2l7.2-7.2 7.2 7.2-7.2 7.2z"/><path d="M17.2 14.8L5.3 26.7"/><path d="M4 28.3h12.7"/></g>`;
    if (s.state === "thinking") {
      const bx = p.x + p.h * 0.26, by = p.y - p.h * 0.98;
      marks += `<g class="t3-think" transform="translate(${bx.toFixed(1)} ${by.toFixed(1)})"><path d="M0 12a13 11 0 1 1 9 10.4L3 28l1-7.6A11 11 0 0 1 0 12z" class="t3-bubble"/>`
        + `<circle cx="6" cy="12" r="2.1" class="t3-d1"/><circle cx="13" cy="12" r="2.1" class="t3-d2"/><circle cx="20" cy="12" r="2.1" class="t3-d3"/></g>`;
    }
  });
  // Far before near (z is depth in metres), so neighbours overlap the right way round.
  const people = busts.sort((a, b) => b[0] - a[0]).map((b) => b[1]).join("");
  // Slips already in the box stand up out of its slot.
  const P = post && m.post ? { ...m.post, ...post, ms: post.ms ?? m.post.ms } : null;
  const n = Math.min(slips, 8);
  // Your own slip is the newest one in the box: it appears as the tossed one goes in.
  const landIn = P ? Math.max(0, Math.round(P.ms * P.land - P.t)) : 0;
  const box = Array.from({ length: n }, (_, j) =>
    `<path d="M${(m.box.x - 8 + j * 2.4).toFixed(1)} ${(m.box.y - 2 - j * 0.6).toFixed(1)}l9 -3.6 2 -9 -9 3.6z" class="t3-slip${P && j === n - 1 ? " t3-mine" : ""}"`
    + `${P && j === n - 1 ? ` style="animation-delay:${P.still ? 0 : landIn}ms"` : ""}/>`).join("");
  let hand = "";
  if (P && !P.still && P.t < P.ms && P.src) {
    const [cx, cy, cw, ch] = P.crop;
    hand = `<div class="t3-post" aria-hidden="true" style="left:${t3Pct(cx, W)};top:${t3Pct(cy, H)};width:${t3Pct(cw, W)};height:${t3Pct(ch, H)};`
      + `background-image:url(${t3Esc(P.src)});background-size:${P.frames * 100}% 100%;`
      + `animation:t3-post ${P.ms}ms steps(${P.frames}, jump-none) -${Math.round(P.t)}ms both"></div>`;
  }
  // Frame the people, not the near half of the table: one crop for every table
  // size, so the picture keeps its shape from round to round.
  const all = Object.values(m.seats).flat();
  const y0 = Math.max(0, Math.min(...all.map((p) => p.y - p.h)) - 40);
  const y1 = Math.min(H, Math.max(...all.map((p) => p.y)) + 110);
  const lift = !!(P && !P.still && P.t < P.ms && P.src);
  return `<div class="t3 t3-table${lift ? " t3-posting" : ""}" role="img" aria-label="${t3Esc(label)}" style="aspect-ratio:${W}/${(y1 - y0).toFixed(1)}">`
    + `<div class="t3-stage" style="top:${t3Pct(-y0, y1 - y0)};height:${t3Pct(H, y1 - y0)}${lift ? ";--t3-lift-delay:-" + Math.round(P.t) + "ms" : ""}">`
    + `<img class="t3-l" src="${base}/back.webp" alt="" draggable="false" decoding="async">`
    + people
    + `<img class="t3-l" src="${base}/front.webp" alt="" draggable="false" decoding="async">`
    + `<svg class="t3-over" viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false">${marks}${box}</svg>`
    + hand
    + `</div></div>`;
}

/* ------------------------------------------------ the score board (14) */

/** True when a manifest carries the board and the post (older asset sets have neither). */
export const t3HasBoard = (m) => !!(m && m.board && m.board.card && m.board.region);

/** Where every tally stroke sits on the card, in card pixels. Pure, so node pins it.
 *  rows: how many players; most: the highest count any row will reach; target: the goal. */
export function t3TallyLayout({ m, rows, most = 0, target = 15 }) {
  const [, , cw, ch] = m.board.card; const C = m.board.cols;
  const top = ch * C.head + 12, bottom = ch - 10;
  const rowH = (bottom - top) / Math.max(rows, 5);
  const x0 = cw * C.name + 14, x1 = cw * C.total - 10;
  const groups = Math.max(2, Math.min(8, Math.ceil(Math.max(target, most, 1) / 5)));
  const gw = Math.min(64, (x1 - x0) / groups);
  const gap = gw * 0.17, sh = Math.min(rowH * 0.62, 34);
  const font = Math.max(22, Math.min(34, rowH * 0.6));
  const at = (k) => (x0 + Math.floor((k - 1) / 5) * gw + ((k - 1) % 5) * gap);  // x of stroke k (1-based)
  return { cw, ch, top, rowH, x0, x1, gw, gap, sh, font, groups, totalX: cw * (C.total + 1) / 2 - 6, nameX: 22,
    goalX: target % 5 === 0 ? at(target) + gap * 1.5 : at(target) + gap * 0.5, at };
}

// a little wobble per stroke, the same on every phone (seeded by row and count)
const t3Jit = (r, k, s) => { const x = Math.sin(r * 127.1 + k * 311.7 + s * 74.7) * 43758.5453; return x - Math.floor(x) - 0.5; };

/** Stroke k (1-based) of row r as [x1, y1, x2, y2]: four uprights, then the fifth across them. */
export function t3TallyLine(L, r, k) {
  const cy = L.top + L.rowH * (r + 0.5), h = L.sh;
  if (k % 5 === 0) {
    const a = L.at(k - 4) - L.gap * 0.55, b = L.at(k - 1) + L.gap * 0.55;
    return [a, cy + h * 0.3 + t3Jit(r, k, 1) * 3, b, cy - h * 0.32 + t3Jit(r, k, 2) * 3];
  }
  const x = L.at(k) + t3Jit(r, k, 3) * 1.6;
  return [x + t3Jit(r, k, 4) * 2.2, cy - h / 2 + t3Jit(r, k, 5) * 2, x - t3Jit(r, k, 6) * 2.2, cy + h / 2 + t3Jit(r, k, 7) * 2];
}
/* Two hidden defs a look may use; Protokoll uses neither, and their colours come from CSS.
   - #t3-tip: a marker on the start of each stroke (Hyttekveld's match head), via marker-start.
   - #t3-flap: a tile with a seam behind a total (Sendetid's split-flap), via filter: url(#t3-flap). */
const T3_DEFS = `<defs><marker id="t3-tip" viewBox="-5 -5 10 10" markerWidth="1.5" markerHeight="1.5" markerUnits="strokeWidth" orient="auto"><ellipse class="t3-tip" rx="4.8" ry="4.4"/></marker>`
  + `<filter id="t3-flap" primitiveUnits="objectBoundingBox" x="-.45" y="-.1" width="1.9" height="1.2">`
  + `<feFlood class="t3-flap" x="-.45" y="-.1" width="1.9" height="1.2" result="tile"/>`
  + `<feFlood class="t3-flap-seam" x="-.45" y=".52" width="1.9" height=".035" result="seam"/>`
  + `<feMerge><feMergeNode in="tile"/><feMergeNode in="seam"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`;
export const t3TallySvg = (L, r, k, cls = "") => {
  const [a, b, c, d] = t3TallyLine(L, r, k);
  return `<line class="t3-tally${cls ? " " + cls : ""}" pathLength="1" data-r="${r}" data-k="${k}" x1="${a.toFixed(1)}" y1="${b.toFixed(1)}" x2="${c.toFixed(1)}" y2="${d.toFixed(1)}"/>`;
};

/** The board scene: the room from your chair, zoomed into the score card on the wall, with the
 *  names, every tally already on it and each total. rows: [{name, count, total}], one per player.
 *  zoom: play the move in from the wide shot (else start on the card). gmSeat: whose hand writes. */
export function t3Board({ m, base, seats = [], rows = [], target = 15, most = 0, zoom = false, handSrc = null, labels = {}, label = "" } = {}) {
  const [W, H] = m.size; const B = m.board; const [nw, nh] = B.near;
  // the wide region, grown or shrunk vertically to the close-up's shape (the close-up turns your head a little)
  const [rx, ry0, rw, rh0] = B.region; const rh = rw * nh / nw; const ry = ry0 + (rh0 - rh) / 2;
  // Zoom about the board's own centre, so it travels to the middle in a straight line while it grows
  // (scaling about the corner bends the path and drags the heads below through the frame).
  const k = W / rw, bx = (rx + rw / 2) / W, by = (ry + rh / 2) / H, vh = (nh / nw) / (H / W);   // viewport height / world height
  const z1 = `translate(${((0.5 - bx) * 100).toFixed(3)}%, ${((vh / 2 - by) * 100).toFixed(3)}%) scale(${k.toFixed(4)})`;
  const z0 = `translate(0%, ${(-(1 - vh) / 2 * 100).toFixed(3)}%) scale(1)`;
  const origin = `${(bx * 100).toFixed(3)}% ${(by * 100).toFixed(3)}%`;
  // people at the table, far to near, no names (the card carries them)
  const meAt = seats.findIndex((s) => s.me);
  const others = meAt < 0 ? seats : [...seats.slice(meAt + 1), ...seats.slice(0, meAt)];
  const spots = m.seats[String(Math.max(2, Math.min(7, others.length)))] ?? [];
  const people = others.slice(0, spots.length).filter((s) => s.src).map((s) => { const i = others.indexOf(s); return [spots[i].z ?? 0,
    `<img class="t3-p" src="${t3Esc(s.src)}" alt="" draggable="false" decoding="async" `
    + `style="left:${t3Pct(spots[i].x, W)};top:${t3Pct(spots[i].y - spots[i].h, H)};height:${t3Pct(spots[i].h, H)}">`]; })
    .sort((a, b) => b[0] - a[0]).map((p) => p[1]).join("");
  const L = t3TallyLayout({ m, rows: rows.length, most, target });
  let ink = "";
  rows.forEach((row, r) => {
    const cy = L.top + L.rowH * (r + 0.5);
    if (r) ink += `<line class="t3-rule" x1="10" y1="${(L.top + L.rowH * r).toFixed(1)}" x2="${(L.cw - 10).toFixed(1)}" y2="${(L.top + L.rowH * r).toFixed(1)}"/>`;
    const nm = String(row.name ?? ""); const short = [...nm].length > 12 ? [...nm].slice(0, 11).join("") + "…" : nm;
    // a long name steps down in size rather than running into the tallies
    const room = L.x0 - L.nameX - 12; const fs = Math.max(16, Math.min(L.font, room / ([...short].length * 0.56)));
    ink += `<text class="t3-cname" x="${L.nameX}" y="${(cy + fs * 0.35).toFixed(1)}" style="font-size:${fs.toFixed(1)}px">${t3Esc(short)}</text>`;
    for (let c = 1; c <= row.count; c++) ink += t3TallySvg(L, r, c);
    ink += `<text class="t3-ctotal" id="t3tot${r}" x="${L.totalX.toFixed(1)}" y="${(cy + L.font * 0.36).toFixed(1)}" text-anchor="middle" style="font-size:${(L.font * 1.05).toFixed(1)}px">${t3Esc(row.total)}</text>`;
  });
  const head = (L.top - 12) * 0.62;
  ink += `<text class="t3-chead" x="${L.nameX}" y="${head.toFixed(1)}">${t3Esc(labels.player ?? "")}</text>`
    + `<text class="t3-chead" x="${L.totalX.toFixed(1)}" y="${head.toFixed(1)}" text-anchor="middle">${t3Esc(labels.total ?? "")}</text>`
    + `<line class="t3-goal" x1="${L.goalX.toFixed(1)}" y1="${(L.top - 6).toFixed(1)}" x2="${L.goalX.toFixed(1)}" y2="${(L.ch - 12).toFixed(1)}"/>`
    + `<text class="t3-chead t3-goaltxt" x="${L.goalX.toFixed(1)}" y="${head.toFixed(1)}" text-anchor="middle">${t3Esc(labels.goal ?? "")}</text>`;
  const [cx, cy, cw, ch] = B.card;
  const hs = B.hand.size;
  return `<div class="t3 t3-board${zoom ? " t3-zoom-in" : ""}" role="img" aria-label="${t3Esc(label)}" style="aspect-ratio:${nw}/${nh};--t3-z0:${z0};--t3-z1:${z1};--t3-zo:${origin}">`
    + `<div class="t3-world">`
    + `<img class="t3-l" src="${base}/back.webp" alt="" draggable="false" decoding="async">${people}`
    + `<img class="t3-l" src="${base}/front.webp" alt="" draggable="false" decoding="async">`
    + `<img class="t3-near" src="${base}/tavle-near.webp" alt="" draggable="false" decoding="async" style="left:${t3Pct(rx, W)};top:${t3Pct(ry, H)};width:${t3Pct(rw, W)};height:${t3Pct(rh, H)}">`
    + `</div>`
    + `<svg class="t3-card" id="t3card" viewBox="0 0 ${cw} ${ch}" aria-hidden="true" focusable="false" style="left:${t3Pct(cx, nw)};top:${t3Pct(cy, nh)};width:${t3Pct(cw, nw)};height:${t3Pct(ch, nh)}">${T3_DEFS}${ink}</svg>`
    + (handSrc ? `<img class="t3-hand" id="t3hand" src="${t3Esc(handSrc)}" alt="" draggable="false" decoding="async" `
    + `data-tip="${(B.hand.tip[0] / nw).toFixed(4)},${(B.hand.tip[1] / nh).toFixed(4)}" data-card="${(cx / nw).toFixed(4)},${(cy / nh).toFixed(4)},${(cw / nw).toFixed(4)},${(ch / nh).toFixed(4)}" `
    + `style="width:${t3Pct(hs[0], nw)}">` : "")
    + `</div>`;
}

/** You at your notebook. The scribble shows HOW MUCH you wrote, never what. */
export function t3Write({ m, src = null, length = 0, writing = false } = {}) {
  const [TL, TR, BR, BL] = m.pad;
  const at = (u, v) => {
    const top = [TL[0] + (TR[0] - TL[0]) * u, TL[1] + (TR[1] - TL[1]) * u];
    const bot = [BL[0] + (BR[0] - BL[0]) * u, BL[1] + (BR[1] - BL[1]) * u];
    return [top[0] + (bot[0] - top[0]) * v, top[1] + (bot[1] - top[1]) * v];
  };
  const n = Math.max(0, Number(length) || 0);
  const full = Math.floor(n / 18), rest = (n % 18) / 18;
  const lines = Math.min(5, full + (rest > 0 ? 1 : 0));
  let ink = "";
  for (let i = 0; i < lines; i++) {
    const span = i < full ? 1 : rest;
    const v = 0.2 + i * 0.15, steps = Math.max(2, Math.round(10 * span));
    const pts = [];
    for (let j = 0; j <= steps; j++) {
      const u = 0.1 + 0.8 * span * (j / steps);
      const [x, y] = at(u, v + (j % 2 ? -0.025 : 0.02));
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    ink += `<polyline points="${pts.join(" ")}" class="t3-ink"/>`;
  }
  return `<div class="t3 t3-write${writing ? " writing" : ""}"${src ? ` style="background-image:url(${t3Esc(src)})"` : ""} aria-hidden="true">`
    + `<svg class="t3-over" viewBox="0 0 360 300" focusable="false">${ink}</svg></div>`;
}
