/**
 * Valgurne: a ballot box with its lid stood open on a back hinge, a slot cut
 * through the lid and a hasp on its free edge, a staple on the box front, and
 * folded slips lying in a loose pile inside. The pile is the figure's number:
 * the slips in the box. A hand over the opening posts slips: one on arrival
 * and one for every stretch it moves, each dropping in on the 700ms lift
 * curve, up to eight. A hand over the lid tips it further back on a spring.
 * Leaving lifts the posted slips out again, the top one first.
 *
 * The pattern: discrete items (tweens, staggered from the top of the pile)
 * with one continuous part (the lid's spring), picked on fixed planes.
 */
const {
  Cam, clamp, facing, fillet, fit, hull, open, poly, proj, rrect, ringAt, run, seg, unproj,
  spring, stepS, tween, tset, tval, tdone, disposer, mk, pointer, reflect, register,
} = HL;

const X0 = 0, X1 = 76, Y0 = 0, Y1 = 56, H = 26, R = 8, WT = 2.6;
const D = 58, LT = 2.2, HY = Y0 - 1, LID_REST = 92, LID_MAX = 116, REACH = 70;
const MAX = 8, TH = 3.4, TENT = 2.6, SU = 15, SV = 10, DROP = H + 46, STEP = 30, STAG = 45;
// The first three lie apart so a count of 1, 2 or 3 reads at a glance; later ones pile on top.
const ROT = [-14, 12, -4, 16, -10, 5, -17, 11], OFF = [[-12, -6], [12, -7], [0, 1], [5, -2], [-6, -1], [8, 2], [-4, -4], [1, -1]];
const CX = 31, CY = 20;
// The pile rests on a false floor so the front wall never hides the first slips.
const FLOOR = 7;

/** Left-to-right order for a run of screen points. */
const LR = (pts) => (pts[0][0] <= pts[pts.length - 1][0] ? pts : pts.slice().reverse());

/** The box body, which never moves: `far` goes before the pile, `near` after it. */
function box(P, front, outer, inner) {
  const far = [
    [poly(hull(ringAt(P, outer, 0).concat(ringAt(P, outer, H)))), "sil"],
    [poly(ringAt(P, inner, H)), "nf"],
    [open(ringAt(P, run(inner, (q) => !front(q)), 1.5)), "nf lo"],
  ];
  const iF = LR(ringAt(P, run(inner, front), H)), oT = LR(ringAt(P, run(outer, front), H)), oB = LR(ringAt(P, run(outer, front), 0));
  const onFront = (ring) => ring.map((q) => P(q.u, Y1, q.v)), mx = (X0 + X1) / 2;
  const near = [
    [poly([...iF, oT[oT.length - 1], ...oB.slice().reverse(), oT[0]]), "fo"],
    [open(oT), "nf lo"],
    [open(iF), "nf"],
    [open([oT[0], ...oB, oT[oT.length - 1]]), "nf sil"],
    // the seat the lid closes on, a band round the front a little under the rim
    [open(LR(ringAt(P, run(outer, front), H - 6))), "nf lo"],
    // the staple the hasp drops over: a plate and its loop
    [poly(onFront(rrect(mx - 5, H - 15, mx + 5, H - 3.5, 2.2, 4))), ""],
    [poly(onFront(rrect(mx - 1.6, H - 11, mx + 1.6, H - 6, 1.4, 4))), "nf lo"],
  ];
  return { far, near };
}

/** The lid's outline in its own plane (u along the hinge, w away from it), the hasp a tab on the free edge. */
const LID = fillet(
  [[X0 - 2, 0], [X1 + 2, 0], [X1 + 2, D], [42, D], [42, D + 8], [34, D + 8], [34, D], [X0 - 2, D]],
  [2, 2, 6, 1.5, 2.5, 2.5, 1.5, 6],
);
const SLOT = rrect(CX - 14 + 4, D * 0.46 - 2.2, CX + 14 + 4, D * 0.46 + 2.2, 2.2, 4).map((q) => [q.u, q.v]);
const EYE = rrect(36.4, D + 2.6, 39.6, D + 5.6, 1.5, 4).map((q) => [q.u, q.v]);

/** The lid stood at `a` degrees from shut: its far face, near face, slot and hasp eye. */
function lidPose(P, a) {
  const c = Math.cos((a * Math.PI) / 180), s = Math.sin((a * Math.PI) / 180);
  const w = (u, v, t = 0) => P(u, HY + v * c - t * s, H + v * s + t * c);
  const at = (pts, t) => poly(pts.map((p) => w(p[0], p[1], t)));
  return { back: at(LID, LT), face: at(LID, 0), slot: at(SLOT, 0) + at(SLOT, LT), eye: at(EYE, 0) };
}

/** Slip i folded in two, lying at height z: its outline and the ridge of the fold. */
function slipPose(P, i, z) {
  const r = (ROT[i] * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r), [ox, oy] = OFF[i];
  const w = (u, v, h) => P(CX + ox + u * c - v * s, CY + oy + u * s + v * c, FLOOR + z + h);
  const pts = [w(-SU, -SV, 0), w(-SU, SV, 0), w(0, SV, TENT), w(SU, SV, 0), w(SU, -SV, 0), w(0, -SV, TENT)];
  const out = hull(pts);
  return { sil: poly(fillet(out, out.map(() => 1.2), 3)), ridge: seg(w(0, -SV, TENT), w(0, SV, TENT)) };
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.95);
  const lidTop = (a) => { const t = (a * Math.PI) / 180; return [[X0, HY + (D + 8) * Math.cos(t), H + (D + 8) * Math.sin(t)], [X1, HY + (D + 8) * Math.cos(t), H + (D + 8) * Math.sin(t)]]; };
  fit(C, [[X0, Y0, 0], [X1, Y1, 0], [X1, Y0, 0], [X0, Y1, 0], [X0, Y1, -12], ...lidTop(90), ...lidTop(LID_MAX)], 200, 160);
  const P = proj(C), front = facing(C);
  const outer = rrect(X0, Y0, X1, Y1, R, 6), inner = rrect(X0 + WT, Y0 + WT, X1 - WT, Y1 - WT, R - WT, 6);
  const body = box(P, front, outer, inner);

  const g = mk("g", {}, svg);
  reflect(svg, g, P, front, outer, 0, 12);
  const lid = { back: mk("path", { class: "lo" }, g), face: mk("path", { class: "sil" }, g), slot: mk("path", { class: "nf" }, g), eye: mk("path", { class: "nf lo" }, g) };
  for (const [d, cls] of body.far) mk("path", { d, class: cls }, g);
  const slips = [];
  let base = clamp(Math.round(value), 0, MAX), added = 0;
  for (let i = 0; i < MAX; i++) {
    const grp = mk("g", {}, g);
    slips.push({ sil: mk("path", { class: "sil" }, grp), ridge: mk("path", { class: "nf lo" }, grp), z: tween(i < base ? i * TH : DROP), drawn: NaN });
  }
  for (const [d, cls] of body.near) mk("path", { d, class: cls }, g);

  const ang = spring(LID_REST);
  let lidDrawn = NaN;
  const count = () => Math.min(MAX, base + added);

  const B = register(stage, (dt, now) => {
    let moving = stepS(ang, dt);
    if (ang.x !== lidDrawn) {
      lidDrawn = ang.x;
      const q = lidPose(P, ang.x);
      for (const k of ["back", "face", "slot", "eye"]) lid[k].setAttribute("d", q[k]);
    }
    const n = count();
    slips.forEach((sl, i) => {
      const z = tval(sl.z, now);
      if (!tdone(sl.z, now)) moving = true;
      if (z === sl.drawn) return;
      sl.drawn = z;
      const gone = i >= n && z >= DROP - 0.01;
      const q = slipPose(P, i, z);
      sl.sil.setAttribute("d", gone ? "" : q.sil);
      sl.ridge.setAttribute("d", gone ? "" : q.ridge);
    });
    return moving;
  });
  bag.add(B.unregister);

  // Two fixed planes: the rim's, for the opening and the front, and the
  // upright plane of the hinge, for the lid. Neither moves with the lid.
  const s10 = P(0, HY, H + 10), q10 = unproj(C, s10[0], s10[1], H), ax = q10[0] / 10, ay = (q10[1] - HY) / 10;
  function where([x, y]) {
    const q = unproj(C, x, y, H);
    if (q[0] > X0 && q[0] < X1 + 12 && q[1] > Y0 && q[1] < Y1 + 12) return { part: "box", q };
    const h = (q[1] - HY) / ay, u = q[0] - h * ax;
    if (h > 2 && h < D + 8 && u > X0 - 4 && u < X1 + 4) return { part: "lid", q };
    return { part: null, q };
  }

  let over = null, last = null, acc = 0, shown = base;
  /** Lands every slip where the count says, the stagger running down from the top of the pile. */
  function settle() {
    const now = performance.now(), n = count(), was = shown;
    shown = n;
    // new slips fall one after another from the lowest; leaving ones lift from the top down
    slips.forEach((sl, i) => tset(sl.z, i < n ? i * TH : DROP, now, (i < n ? Math.max(0, i - was) : Math.max(0, was - 1 - i)) * STAG));
    const lit = over === "lid" ? -2 : n - 1;
    slips.forEach((sl, i) => sl.sil.classList.toggle("hi", i === lit));
    lid.face.classList.toggle("hi", over === "lid");
    lid.slot.classList.toggle("hi", n === 0 && over !== "lid");
    read.textContent = over === "box" ? String(n).padStart(2, "0") : over === "lid" ? "lid" : "rest";
    B.wake();
  }

  function move(p) {
    const w = where(p);
    if (w.part === "box") {
      if (over !== "box") added += 1;
      else { acc += Math.hypot(w.q[0] - last[0], w.q[1] - last[1]); while (acc >= STEP) { acc -= STEP; added += 1; } }
      added = Math.min(added, MAX - base);
    } else acc = 0;
    last = w.q;
    over = w.part;
    // the lid tips back as the hand nears its hinge, with a floor past the reach
    const dist = Math.hypot(clamp(w.q[0], X0, X1) - w.q[0], Math.max(0, w.q[1] - HY));
    ang.t = w.part === "lid" ? LID_MAX : LID_REST + (LID_MAX - LID_REST) * 0.45 * clamp(1 - dist / REACH, 0, 1);
    settle();
  }
  function leave() { over = null; added = 0; acc = 0; ang.t = LID_REST; settle(); }

  bag.add(pointer(stage, { move, leave }));
  bag.add(() => svg.replaceChildren());
  settle();

  return {
    set: (v) => { base = clamp(Math.round(v), 0, MAX); added = Math.min(added, MAX - base); settle(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "valgurne",
  means: "A ballot box with its lid stood open: a hand over it posts folded slips into the pile, and the pile is the count.",
  rules: [1, 2, 5, 8],
  range: [0, 3, 8],
  tour: [[188, 182], [205, 86], [232, 196], null],
  mount,
});
