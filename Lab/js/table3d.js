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

const t3Esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const t3N = (seat) => (((Number(seat) || 0) % 8) + 8) % 8 + 1;      // seat 0 → av-1 (--color-player-1)
const T3_FACES = ["pokerfjes", "lur", "mistenksom", "sjokk", "ler", "svett"];
const t3Face = (f) => (T3_FACES.includes(f) ? f : "pokerfjes");
const t3Pct = (v, of) => `${((v / of) * 100).toFixed(3)}%`;

/** True when a manifest has what the builders read. */
export function t3Ready(m) {
  return !!(m && Array.isArray(m.size) && m.seats && m.head && m.pad && m.box && m.near);
}

/** A bust as a round face icon (mirror, strips, menu, toasts). */
export function t3Bust({ m, base, seat = 0, face = "pokerfjes", size = 46, cls = "" } = {}) {
  const { cx, cy, r } = m.head;
  const k = size / (r * 2 * 1.12);
  const w = 320 * k;
  return `<span class="t3-bust${cls ? " " + cls : ""}" style="width:${size}px;height:${size}px" aria-hidden="true">`
    + `<img src="${base}/av-${t3N(seat)}-${t3Face(face)}.webp" alt="" draggable="false" decoding="async" `
    + `style="width:${w.toFixed(1)}px;left:${(size / 2 - cx * k).toFixed(1)}px;top:${(size / 2 - cy * k).toFixed(1)}px"></span>`;
}

/** The table from your chair. seats: [{seat, name, face, state: "thinking"|"done"|"gm", me}] */
export function t3Table({ m, base, seats = [], slips = 0, label = "" } = {}) {
  const [W, H] = m.size;
  const meAt = seats.findIndex((s) => s.me);
  const others = meAt < 0 ? seats : [...seats.slice(meAt + 1), ...seats.slice(0, meAt)];
  const k = Math.max(2, Math.min(7, others.length));
  const spots = m.seats[String(k)] ?? m.seats[k] ?? [];
  let marks = "";
  const busts = [];
  others.slice(0, spots.length).forEach((s, i) => {
    const p = spots[i];
    const face = s.state === "thinking" ? "tenker" : t3Face(s.face);
    busts.push([p.z ?? 0, `<img class="t3-p t3-st-${t3Esc(s.state)}" src="${base}/av-${t3N(s.seat)}-${face}.webp" alt="" draggable="false" decoding="async" `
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
  const box = Array.from({ length: Math.min(slips, 8) }, (_, j) =>
    `<path d="M${(m.box.x - 8 + j * 2.4).toFixed(1)} ${(m.box.y - 2 - j * 0.6).toFixed(1)}l9 -3.6 2 -9 -9 3.6z" class="t3-slip"/>`).join("");
  // Frame the people, not the near half of the table: one crop for every table
  // size, so the picture keeps its shape from round to round.
  const all = Object.values(m.seats).flat();
  const y0 = Math.max(0, Math.min(...all.map((p) => p.y - p.h)) - 40);
  const y1 = Math.min(H, Math.max(...all.map((p) => p.y)) + 110);
  return `<div class="t3 t3-table" role="img" aria-label="${t3Esc(label)}" style="aspect-ratio:${W}/${(y1 - y0).toFixed(1)}">`
    + `<div class="t3-stage" style="top:${t3Pct(-y0, y1 - y0)};height:${t3Pct(H, y1 - y0)}">`
    + `<img class="t3-l" src="${base}/back.webp" alt="" draggable="false" decoding="async">`
    + people
    + `<img class="t3-l" src="${base}/front.webp" alt="" draggable="false" decoding="async">`
    + `<svg class="t3-over" viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false">${marks}${box}</svg>`
    + `</div></div>`;
}

/** You at your notebook. The scribble shows HOW MUCH you wrote, never what. */
export function t3Write({ m, base, seat = 0, length = 0, writing = false } = {}) {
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
  return `<div class="t3 t3-write${writing ? " writing" : ""}" style="background-image:url(${base}/write-${t3N(seat)}.webp)" aria-hidden="true">`
    + `<svg class="t3-over" viewBox="0 0 360 300" focusable="false">${ink}</svg></div>`;
}
