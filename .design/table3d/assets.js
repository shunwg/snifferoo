/* ======================================================================================
   table3d asset mode. render-table3d.cjs appends this file to the module script of
   ../video-01/scene.html, so it runs in the film's own scope: the same avatars (makeAvatar),
   table, lamp, valgurne, notebook and pencil, under the same light. Nothing here draws text.
   ====================================================================================== */
const TB = {};
window.__table3d = TB;

/* ------------------------------------------------ framing constants (shared by all assets) */
const T3 = {
  size: [720, 560],
  cam: { pos: V(0, 1.22, 1.62), pitch: -10, vfov: 54 },  // seated at the near edge, eye height
  farSeat: Math.PI,                                         // SEATS angle of the seat opposite the viewer
  bust: { px: 320, yb: 0.6, span: 0.9, zref: 0.05, pitch: 10, fov: 9 }, // bottom of the crop stays under the table line at every seat
  write: { w: 360, h: 300, frames: 6 },
  arcs: { 2: 24, 3: 38, 4: 48, 5: 55, 6: 60, 7: 64 },        // half-spread (deg) of the far arc per player count
};
const FACES = ['pokerfjes', 'lur', 'mistenksom', 'sjokk', 'ler', 'svett', 'tenker'];

/* ------------------------------------------------ the eight-person cast */
const CAST = {
  1: { cloth: '#23408E', skin: '#e6bf9b', hair: '#8f6538', hairStyle: 'bob', iris: '#2a3a52', smile: 0.18, build: 0.95 },
  2: { cloth: '#2F5F3E', skin: '#c99872', hair: '#2b1b12', hairStyle: 'crop', iris: '#2a1a10', smile: 0.3, build: 1.0 },
  3: { cloth: '#5E3B6E', skin: '#f0cfb2', hair: '#7a3420', hairStyle: 'bun', iris: '#3a4a2a', smile: 0.3, build: 0.92 },
  4: { cloth: '#8A4B1E', skin: '#8a5a3c', hair: '#2e2019', hairStyle: 'beard', iris: '#1a120c', smile: 0.22, build: 1.14 },
  5: { cloth: '#1D1F2B', skin: '#e8c3a6', hair: '#b9b2a8', hairStyle: 'bald', iris: '#2f3a48', smile: 0.15, build: 1.1, glasses: '#2a2420', moustache: true },
  6: { cloth: '#4A4A52', skin: '#d9a77f', hair: '#16110e', hairStyle: 'long', iris: '#1e140e', smile: 0.22, build: 0.9 },
  7: { cloth: '#7A5A12', skin: '#f1c9a5', hair: '#c9a35a', hairStyle: 'swoop', iris: '#3b5a7a', smile: 0.26, build: 0.98 },
  8: { cloth: '#1F5A60', skin: '#6b4430', hair: '#b3aa9c', hairStyle: 'puff', iris: '#1a120c', smile: 0.2, build: 1.03, glasses: C.gull },
};
const CASTAV = {};
const castKey = (n) => 'p' + n;
for (const n of Object.keys(CAST)) {
  const k = castKey(n); PEOPLE[k] = CAST[n]; SEATS[k] = T3.farSeat;
  const a = makeAvatar(k); CASTAV[n] = a; AV[k] = a;
  const P = CAST[n]; const S = HEAD_SCALE; const hairM = mat(P.hair, { roughness: 0.7, side: THREE.DoubleSide });
  const add = (m) => { a.head.add(m); return m; };
  if (P.hairStyle === 'bald') {
    const band = add(mesh(new THREE.SphereGeometry(HR * 1.05, 48, 12, Math.PI / 2 + 1.2, TAU - 2.4, Math.PI * 0.4, Math.PI * 0.24), hairM)); band.scale.copy(S);
  } else if (P.hairStyle === 'long') {
    const capM = add(mesh(new THREE.SphereGeometry(HR * 1.09, 48, 24, 0, TAU, 0, Math.PI / 2), hairM)); capM.scale.copy(S); capM.rotation.x = -0.36;
    const hang = add(mesh(new THREE.SphereGeometry(HR * 1.13, 48, 16, Math.PI / 2 + 1.0, TAU - 2.0, Math.PI * 0.3, Math.PI * 0.55), hairM));
    hang.scale.set(1.04, 1.45, 1.0); hang.position.y = -HR * 0.32;
    const part = add(mesh(new THREE.SphereGeometry(HR * 1.1, 32, 8, Math.PI / 2 - 1.15, 2.3, Math.PI * 0.2, Math.PI * 0.12), hairM)); part.scale.copy(S);
  } else if (P.hairStyle === 'swoop') {
    const capM = add(mesh(new THREE.SphereGeometry(HR * 1.05, 48, 24, 0, TAU, 0, Math.PI / 2), hairM)); capM.scale.copy(S); capM.rotation.x = -0.55;
    const sw = add(mesh(new THREE.SphereGeometry(HR * 0.6, 24, 14), hairM)); sw.scale.set(1.35, 0.75, 1.15);
    sw.position.set(-HR * 0.22, HR * 0.86, HR * 0.3); sw.rotation.z = 0.35;
  } else if (P.hairStyle === 'puff') {
    const puff = add(mesh(new THREE.SphereGeometry(HR * 1.3, 48, 24, 0, TAU, 0, Math.PI * 0.56), hairM));
    puff.scale.set(1.04, 0.92, 1.0); puff.rotation.x = -0.9; puff.position.set(0, HR * 0.06, -HR * 0.12);
    for (let i = 0; i < 11; i++) { // a soft, lumpy edge so it reads as hair
      const t = -1.25 + 2.5 * i / 10; const b = add(mesh(new THREE.SphereGeometry(HR * 0.32, 16, 12), hairM));
      b.position.set(Math.sin(t) * HR * 1.12, HR * (0.45 + 0.42 * Math.cos(t * 0.9)) , Math.cos(t) * HR * 0.62 - HR * 0.1);
    }
  }
  if (P.moustache) {
    const mus = add(mesh(new THREE.CapsuleGeometry(HR * 0.06, HR * 0.3, 6, 12), hairM));
    mus.rotation.z = Math.PI / 2; mus.position.set(0, -HR * 0.3, surfZ(0, -HR * 0.3) + HR * 0.05);
  }
  if (P.glasses) {
    const gm = mat(P.glasses, { roughness: 0.35, metalness: P.glasses === C.gull ? 0.8 : 0.1 });
    for (const sx of [-1, 1]) {
      const ex = sx * HR * 0.36, ey = HR * 0.08;
      const ring = add(mesh(new THREE.TorusGeometry(HR * 0.25, HR * 0.03, 8, 32), gm, { cast: false }));
      ring.position.set(ex, ey, surfZ(ex, ey) + HR * 0.1); ring.rotation.y = sx * 0.3;
      const arm = add(mesh(new THREE.BoxGeometry(HR * 0.03, HR * 0.03, HR * 0.8), gm, { cast: false }));
      arm.position.set(sx * HR * 0.9, ey + HR * 0.02, HR * 0.25);
    }
    const bridge = add(mesh(new THREE.BoxGeometry(HR * 0.22, HR * 0.03, HR * 0.03), gm, { cast: false }));
    bridge.position.set(0, HR * 0.12, surfZ(0, HR * 0.12) + HR * 0.1);
  }
  // build: wider or narrower through the body, never the head (all busts keep one framing)
  a.upper.scale.x = P.build; a.headPivot.scale.x = 1 / P.build;
  // a sweat drop for "svett", hidden otherwise
  const dropM = new THREE.MeshStandardMaterial({ color: '#d4ecf7', roughness: 0.08, metalness: 0.1, emissive: '#5f9cc2', emissiveIntensity: 0.35 });
  const drop = new THREE.Group();
  const db = mesh(new THREE.SphereGeometry(HR * 0.1, 20, 14), dropM, { cast: false }); drop.add(db);
  const dt = mesh(new THREE.ConeGeometry(HR * 0.096, HR * 0.2, 20), dropM, { cast: false }); dt.position.y = HR * 0.12; drop.add(dt);
  const dx = HR * 0.72, dy = HR * 0.34; drop.position.set(dx, dy, surfZ(dx, dy) + HR * 0.08); drop.rotation.z = -0.25;
  drop.visible = false; a.head.add(drop); a.sweat = drop;
  // laughing eyes: dark upward arcs that replace the eyeballs for "ler"
  a.squint = [];
  for (const e of a.eyes) {
    const arc = mesh(new THREE.TorusGeometry(HR * 0.13, HR * 0.035, 8, 20, Math.PI), mat('#1a120c', { roughness: 0.6 }), { cast: false });
    arc.position.set(e.position.x, e.position.y - HR * 0.03, surfZ(e.position.x, e.position.y) + HR * 0.015); arc.visible = false; a.head.add(arc); a.squint.push(arc);
  }
  // the chair is not part of any sprite
  const armParts = new Set(a.arms.flatMap((x) => [x.ua, x.el, x.fa, x.cuff, x.hand]));
  a.chair = a.root.children.filter((c) => c !== a.upper && !armParts.has(c));
}

/* ------------------------------------------------ a blank notebook page (rules only, no letters) */
function drawBlankPage(s) {
  const { g, w, h } = s.ct; paper(g, w, h);
  flipped(g, w, h, () => {
    g.fillStyle = 'rgba(29,31,43,0.30)'; for (let x = 26; x < w - 16; x += 20) { g.beginPath(); g.arc(x, 18, 4, 0, TAU); g.fill(); }
    g.strokeStyle = 'rgba(156,42,34,0.45)'; g.lineWidth = 2; g.beginPath(); g.moveTo(30, 40); g.lineTo(30, h); g.stroke();
    g.strokeStyle = 'rgba(35,64,142,0.22)'; g.lineWidth = 2;
    for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(0, 164 + i * 64); g.lineTo(w, 164 + i * 64); g.stroke(); }
  });
  s.ct.tex.needsUpdate = true; s.ct.sig = 'blank';
}
const WPAGE = makeWSlip(); drawBlankPage(WPAGE);
const WPENCIL = makePencil();
const WPAD = (() => { // one pad, recoloured per writer
  const g = new THREE.Group();
  const coverM = mat('#ffffff', { roughness: 0.7 });
  const cover = mesh(new THREE.BoxGeometry(SLIP_W + 0.014, 0.0025, SLIP_D + 0.016), coverM); cover.position.set(0, 0.00125, 0.002); g.add(cover);
  const blk = mesh(new THREE.BoxGeometry(SLIP_W + 0.002, NB_H - 0.0025, SLIP_D + 0.002), mat(C.papir, { roughness: 0.9 })); blk.position.y = 0.0025 + (NB_H - 0.0025) / 2; g.add(blk);
  const ringGeo = new THREE.TorusGeometry(0.0046, 0.0008, 6, 18); const ringM = mat('#9a958c', { metalness: 0.85, roughness: 0.3 });
  for (let i = 0; i < 10; i++) { const r = mesh(ringGeo, ringM, { cast: false }); r.rotation.y = Math.PI / 2; r.position.set(-SLIP_W / 2 + 0.006 + i * (SLIP_W - 0.012) / 9, NB_H * 0.55, SLIP_D / 2 + 0.003); g.add(r); }
  scene.add(g); g.userData.coverM = coverM; return g;
})();

/* ------------------------------------------------ room wall for the back plate */
const room = new THREE.Group(); scene.add(room);
{
  const gc = document.createElement('canvas'); gc.width = 1024; gc.height = 512; const gg = gc.getContext('2d');
  const vg = gg.createLinearGradient(0, 0, 0, 512); vg.addColorStop(0, '#0e0806'); vg.addColorStop(0.45, '#2a190f'); vg.addColorStop(1, '#1c110a');
  gg.fillStyle = vg; gg.fillRect(0, 0, 1024, 512);
  const rg = gg.createRadialGradient(0, 0, 10, 0, 0, 300); rg.addColorStop(0, 'rgba(150,96,48,0.75)'); rg.addColorStop(0.5, 'rgba(110,68,34,0.32)'); rg.addColorStop(1, 'rgba(80,48,24,0)');
  gg.save(); gg.translate(512, 250); gg.scale(1.7, 1); gg.fillStyle = rg; gg.fillRect(-400, -260, 800, 520); gg.restore();
  gg.strokeStyle = 'rgba(0,0,0,0.18)'; gg.lineWidth = 3; for (let x = 0; x < 1024; x += 64) { gg.beginPath(); gg.moveTo(x, 0); gg.lineTo(x, 512); gg.stroke(); }
  const glowTex = new THREE.CanvasTexture(gc); glowTex.colorSpace = THREE.SRGBColorSpace;
  const wallM = mat('#2a1a10', { roughness: 0.92, emissive: '#ffffff', emissiveMap: glowTex, emissiveIntensity: 1.0 });
  const wall = mesh(new THREE.CylinderGeometry(3.6, 3.6, 3.4, 96, 1, true), wallM, { cast: false }); wall.material.side = THREE.BackSide; wall.position.y = 1.7; room.add(wall);
  const panel = mesh(new THREE.CylinderGeometry(3.58, 3.58, 0.95, 96, 1, true), mat('#2e1d12', { roughness: 0.8, side: THREE.BackSide, emissive: '#2a170c', emissiveIntensity: 1 }), { cast: false }); panel.position.y = 0.475; room.add(panel);
  const rail = mesh(new THREE.TorusGeometry(3.56, 0.025, 8, 160), mat('#5a3c24', { roughness: 0.5, emissive: '#4a2c16', emissiveIntensity: 1 }), { cast: false }); rail.rotation.x = Math.PI / 2; rail.position.y = 0.96; room.add(rail);
}

/* ------------------------------------------------ visibility per layer */
const LAMP_MESHES = lamp.children.filter((c) => c.isMesh);
const TABLE_PARTS = [tableTop, rim, pedestal, foot];
function showOnly(list, { lampMeshes = false } = {}) {
  const keep = new Set(list);
  for (const c of scene.children) c.visible = c.isLight || c === lamp || keep.has(c);
  for (const m of LAMP_MESHES) m.visible = lampMeshes;
}

/* ------------------------------------------------ cameras */
function tableCamera(w = T3.size[0], h = T3.size[1]) {
  const cam = new THREE.PerspectiveCamera(T3.cam.vfov, w / h, 0.05, 40);
  cam.position.copy(T3.cam.pos); cam.rotation.order = 'YXZ'; cam.rotation.set(T3.cam.pitch * Math.PI / 180, 0, 0);
  cam.updateMatrixWorld(true); cam.updateProjectionMatrix(); return cam;
}
function toPx(cam, p, w, h) { const v = p.clone().project(cam); return [(v.x * 0.5 + 0.5) * w, (-v.y * 0.5 + 0.5) * h]; }
const seatRoot = (phi) => ({ pos: V(SEAT_R * Math.sin(phi), 0, -SEAT_R * Math.cos(phi)), yaw: -phi }); // facing the table centre

// bust camera: near-orthographic, 10 degrees above the eyes, framing [yb, yb + span] at the chest plane
function bustCamera(a) {
  const B = T3.bust; const p = B.pitch * Math.PI / 180;
  const d = V(0, -Math.sin(p), -Math.cos(p)), u = V(0, Math.cos(p), -Math.sin(p));
  const Pb = V(0, B.yb, B.zref); const Pc = Pb.clone().addScaledVector(u, B.span / 2);
  const D = (B.span / 2) / Math.tan(B.fov / 2 * Math.PI / 180);
  const posL = Pc.clone().addScaledVector(d, -D);
  const cam = new THREE.PerspectiveCamera(B.fov, 1, 0.5, 40);
  cam.position.copy(a.root.localToWorld(posL)); cam.up.copy(UP); cam.lookAt(a.root.localToWorld(Pc));
  cam.updateMatrixWorld(true); cam.updateProjectionMatrix(); return cam;
}

/* ------------------------------------------------ posing */
function placeAvatar(a, phi) { const s = seatRoot(phi); a.root.position.copy(s.pos); a.root.rotation.set(0, s.yaw, 0); a.root.updateMatrixWorld(true); }
function bodyPose(a, lean) {
  a.upper.rotation.x = lean; a.upper.position.y = 0.5; a.torso.scale.set(1, 1, 0.62);
  for (const s of a.shoulders) s.position.y = 0.5;
}
const FACE = {
  pokerfjes: { lids: -0.92, raise: 0, inner: 0, smile: 0, pressed: 0.7 },
  lur: { lids: -0.42, raise: 0.1, inner: 0.05, one: 0.95, smile: 0.62, mRot: 0.3, mX: 0.07, eye: [0.9, 0.05], roll: 0.07, yaw: -0.08 },
  mistenksom: { lids: -0.28, raise: -0.65, inner: -0.6, smile: -0.06, pressed: 0.6, mRot: -0.08, eye: [-0.95, -0.02], yaw: 0.12, pitch: 0.05 },
  sjokk: { lids: -1.36, raise: 1.6, inner: 0.6, smile: -0.12, open: 0.95, shock: 1, oh: 0.15, ow: 0.1, pitch: -0.1 },
  ler: { squint: true, lids: 1.68, raise: 0.55, inner: 0.25, smile: 1.1, open: 0.6, mW: 1.35, oh: 0.2, ow: 0.27, oy: 0.1, teeth: true, pitch: -0.16, roll: -0.06 },
  svett: { lids: -1.0, raise: 0.35, inner: 0.85, smile: -0.2, pressed: 0.9, mW: 0.8, eye: [0.35, -0.05], sweat: true },
  tenker: { lids: -0.7, raise: 0.25, inner: -0.1, one: 0.5, smile: -0.04, mW: 0.45, open: 0.2, oh: 0.045, ow: 0.04, eye: [0.7, 0.85], roll: 0.1, yaw: 0.1 },
};
// writes the face straight onto the film's rig (lids, brows, lip, mouth opening, eyes, head)
function applyFace(a, f, eyeTarget, lean) {
  for (const l of a.lids) l.rotation.x = clamp(f.lids, -1.4, 1.68);
  for (const b of a.brows) {
    const sx = b.userData.sx; const one = f.one ? f.one * (sx > 0 ? 1 : -0.3) : 0;
    b.position.y = b.userData.by + ((f.raise || 0) + one) * HR * 0.12;
    b.rotation.z = -sx * (f.inner || 0) * 0.5 + (f.one ? -0.25 * f.one * (sx > 0 ? 1 : 0) * sx : 0);
  }
  const smile = f.smile || 0, openM = f.open || 0, shock = f.shock || 0, pressed = f.pressed || 0;
  const sy = Math.abs(smile) < 0.07 ? 0.07 * Math.sign(smile || 1) : smile * 0.7;
  a.mouth.scale.set((1 - 0.12 * pressed + 0.1 * Math.max(0, smile - 0.5)) * (1 - 0.3 * shock) * (f.mW || 1), sy * (1 - 0.5 * openM), 1);
  const msy = Math.abs(a.mouth.scale.y);
  // the opening is sized in head units, undoing the lip group's squash (f.oh/f.ow: height/width)
  const msx = Math.abs(a.mouth.scale.x), sgn = Math.sign(a.mouth.scale.y || 1);
  a.mouthIn.scale.set(HR * (f.ow || 0.12) / msx, HR * (f.oh || 0) / Math.max(0.03, msy) + 0.00001, HR * 0.05);
  a.mouthIn.position.y = -HR * (f.oy != null ? f.oy : 0.5 * (f.oh || 0)) / Math.max(0.03, msy) * sgn;
  a.mouthIn.visible = (f.oh || 0) > 0.005; a.teeth.visible = !!f.teeth;
  a.teeth.scale.set(HR * 0.15 / msx, HR * 0.04 / Math.max(0.03, msy), HR * 0.03); a.teeth.position.y = -HR * 0.02 / Math.max(0.03, msy) * sgn;
  a.mouth.rotation.z = f.mRot || 0; a.mouth.position.x = HR * (f.mX || 0);
  a.headPivot.rotation.set(-lean + (f.pitch || 0), f.yaw || 0, f.roll || 0);
  a.sweat.visible = !!f.sweat;
  for (const e of a.eyes) e.visible = !f.squint; for (const l of a.lids) l.visible = !f.squint; for (const q of a.squint) q.visible = !!f.squint;
  a.root.updateMatrixWorld(true);
  for (const e of a.eyes) e.lookAt(eyeTarget);
}
function armsDown(a, lean) {
  for (const arm of a.arms) layArm(a, arm, V(arm.sx * 0.13, 0.56, 0.24), arm.sx * 0.15, 1, lean);
}
function poseBust(n, faceName, cam) {
  const a = CASTAV[n]; const f = FACE[faceName]; const lean = 0.06;
  placeAvatar(a, 0); bodyPose(a, lean);
  // eye target: the lens, pushed sideways/up for glances
  const camL = a.root.worldToLocal(cam.position.clone());
  const eyeL = camL.clone(); if (f.eye) { eyeL.x += f.eye[0] * 2.4; eyeL.y += f.eye[1] * 2.4; }
  armsDown(a, lean);
  applyFace(a, f, a.root.localToWorld(eyeL), lean);
  for (const c of a.chair) c.visible = false;
  return a;
}

/* ------------------------------------------------ rendering helpers */
const OUT = document.createElement('canvas'); const OG = OUT.getContext('2d');
function renderTo(cam, w, h, { clear = true, fog = false } = {}) {
  renderer.setSize(w, h, false);
  scene.background = clear ? null : new THREE.Color(C.natt);
  scene.fog = fog ? new THREE.FogExp2(C.natt, 0.075) : null;
  renderer.setClearColor(0x000000, clear ? 0 : 1);
  cam.aspect = w / h; cam.updateProjectionMatrix();
  renderer.render(scene, cam);
  return renderer.domElement;
}
function encode(src, w, h, q) { OUT.width = w; OUT.height = h; OG.clearRect(0, 0, w, h); OG.drawImage(src, 0, 0, w, h); return OUT.toDataURL('image/webp', q); }

TB.back = (q = 0.8) => {
  showOnly([floor, room], { lampMeshes: true });
  const [w, h] = T3.size; const cam = tableCamera();
  return encode(renderTo(cam, w, h, { clear: false, fog: true }), w, h, q);
};
TB.front = (q = 0.82) => {
  lid.rotation.x = 0; box.position.set(0, TABLE_Y, 0); box.rotation.set(0, 0, 0);
  showOnly([...TABLE_PARTS, box]);
  const [w, h] = T3.size; const cam = tableCamera();
  return encode(renderTo(cam, w, h, { clear: true, fog: true }), w, h, q);
};
TB.bust = (n, face, q = 0.86) => {
  const a = CASTAV[n]; placeAvatar(a, 0);
  const cam = bustCamera(a); poseBust(n, face, cam);
  showOnly([a.root]);
  const s = T3.bust.px; return encode(renderTo(cam, s, s), s, s, q);
};

/* ------------------------------------------------ the writing sheet */
const WCAM = { off: V(0.5, 1.46, 1.52), look: V(0.0, 1.0, 0.55), fov: 32 };
const PAD_SCALE = 1.6; // the sprite's notebook is drawn larger than the film's so the scribble area reads // three-quarter, front-right, in the writer's local frame
function poseWriter(n, frame) {
  const a = CASTAV[n]; const lean = 0.3; placeAvatar(a, 0); bodyPose(a, lean);
  for (const c of a.chair) c.visible = false;
  // pad and page on the table in front of the writer
  const padL = V(0.0, TABLE_Y, 0.64);
  WPAD.position.copy(a.root.localToWorld(padL.clone())); WPAD.rotation.set(0, a.root.rotation.y + 0.06, 0); WPAD.scale.set(PAD_SCALE, 1, PAD_SCALE); WPAD.userData.coverM.color.set(CAST[n].cloth);
  WPAGE.m.position.copy(a.root.localToWorld(V(padL.x, TABLE_Y + NB_H + 0.0013, padL.z))); WPAGE.m.rotation.set(0, a.root.rotation.y + 0.06, 0); WPAGE.m.scale.set(PAD_SCALE, 1, PAD_SCALE);
  WPAGE.m.updateMatrixWorld(true);
  // pencil point on the page: resting (0) or one of five beats of a looping stroke (1..5)
  let px = 300, py = 430, lift = 0.0016;
  if (frame > 0) { const ph = TAU * (frame - 1) / 5; px += 48 * Math.cos(ph); py += 22 * Math.sin(2 * ph); lift += 0.004 * Math.max(0, Math.sin(ph + 0.6)); }
  const tip = WPAGE.m.localToWorld(canvasToLocal(px, py, SLIP_CW, SLIP_CH, SLIP_W, SLIP_D, lift));
  const tipL = a.root.worldToLocal(tip.clone());
  // hands: the pencil hand beside the line, the other steadying the pad
  const rest = frame === 0;
  for (const arm of a.arms) {
    let hp, roll;
    if (arm.sx === -1) { hp = tipL.clone().add(rest ? V(-0.08, 0.04, -0.06) : V(-0.075, 0.05, -0.055)); roll = -0.5; }
    else { hp = V(padL.x + 0.15, 0.778, padL.z + 0.02); roll = 0.4; }
    layArm(a, arm, hp, roll, 1, lean);
  }
  const dirL = rest ? V(-0.075, 0.06, -0.04).normalize() : V(-0.06 + 0.01 * Math.cos(TAU * (frame - 1) / 5), 0.085, -0.05).normalize();
  WPENCIL.position.copy(tip); WPENCIL.quaternion.setFromUnitVectors(UP, dirL.applyQuaternion(a.root.quaternion));
  // head bent to the page, eyes on the point
  const piv = V(0, 0.5 + Math.cos(lean) * 0.66, Math.sin(lean) * 0.66); const d = tipL.clone().sub(piv);
  const pitch = Math.atan2(0.17 - d.y, Math.hypot(d.x, d.z));
  applyFace(a, { lids: -0.5, raise: 0, inner: -0.14, smile: 0.1 }, tip, lean);
  a.headPivot.rotation.set(clamp(pitch * 0.8, -0.4, 0.75) - lean, Math.atan2(d.x, d.z) * 0.62, 0);
  a.root.updateMatrixWorld(true); for (const e of a.eyes) e.lookAt(tip);
  return a;
}
function writeCamera(a) {
  const cam = new THREE.PerspectiveCamera(WCAM.fov, T3.write.w / T3.write.h, 0.05, 40);
  cam.position.copy(a.root.localToWorld(WCAM.off.clone())); cam.lookAt(a.root.localToWorld(WCAM.look.clone()));
  cam.updateMatrixWorld(true); cam.updateProjectionMatrix(); return cam;
}
TB.write = (n, q = 0.72) => {
  const { w, h, frames } = T3.write; const sheet = document.createElement('canvas'); sheet.width = w * frames; sheet.height = h;
  const sg = sheet.getContext('2d');
  for (let f = 0; f < frames; f++) {
    const a = poseWriter(n, f); showOnly([a.root, WPAD, WPAGE.m, WPENCIL]);
    const cam = writeCamera(a); sg.drawImage(renderTo(cam, w, h), f * w, 0, w, h);
  }
  return sheet.toDataURL('image/webp', q);
};

/* ------------------------------------------------ layout JSON from the real camera */
TB.layout = () => {
  const [w, h] = T3.size; const cam = tableCamera(); const f = (h / 2) / Math.tan(T3.cam.vfov / 2 * Math.PI / 180);
  const fwd = V(0, 0, -1).applyQuaternion(cam.quaternion);
  const r1 = (x) => Math.round(x * 10) / 10;
  const seats = {};
  for (let k = 2; k <= 7; k++) {
    const A = T3.arcs[k]; const list = [];
    for (let i = 0; i < k; i++) {
      const phi = (-A + (2 * A) * i / (k - 1)) * Math.PI / 180;
      const s = seatRoot(phi);
      // the bust's bottom-centre point, in the seat's frame (same point the bust camera pins to the bottom edge)
      const Pb = V(0, T3.bust.yb, T3.bust.zref).applyAxisAngle(UP, s.yaw).add(s.pos);
      const [x, y] = toPx(cam, Pb, w, h); const depth = Pb.clone().sub(cam.position).dot(fwd);
      list.push({ x: r1(x), y: r1(y), h: r1(T3.bust.span * f / depth), z: Math.round(depth * 100) / 100 });
    }
    seats[k] = list;
  }
  const slot = V(0.02, TABLE_Y + BOX_H + 0.008, -BOX_D / 2 + BOX_D * 0.46);
  const [bx, by] = toPx(cam, slot, w, h); const [nx, ny] = toPx(cam, V(0, TABLE_Y, TABLE_R - 0.12), w, h);
  // head circle in the bust frame
  const a = CASTAV[1]; placeAvatar(a, 0); const bc = bustCamera(a); poseBust(1, 'pokerfjes', bc); a.root.updateMatrixWorld(true);
  const hc = a.head.getWorldPosition(V(0, 0, 0)).add(V(0, HR * 0.08, 0)); const s = T3.bust.px;
  const [hx, hy] = toPx(bc, hc, s, s); const rpx = HR * 1.25 / T3.bust.span * s;
  // notebook page corners in a write frame (TL, TR, BR, BL as the writer reads the page)
  const wa = poseWriter(1, 0); const wc = writeCamera(wa); const W2 = T3.write.w, H2 = T3.write.h;
  const pad = [[0, 0], [SLIP_CW, 0], [SLIP_CW, SLIP_CH], [0, SLIP_CH]].map(([px, py]) =>
    toPx(wc, WPAGE.m.localToWorld(canvasToLocal(px, py, SLIP_CW, SLIP_CH, SLIP_W, SLIP_D, 0.00125)), W2, H2).map(r1));
  return { size: [w, h], seats, box: { x: r1(bx), y: r1(by) }, near: { x: r1(nx), y: r1(ny) }, head: { cx: r1(hx), cy: r1(hy), r: r1(rpx) }, pad };
};
/* ======================================================================================
   v2 (2026-12-08): your own hand posting the slip (09 -> 10), and the score board on the
   wall that the camera zooms into (14). Both from the same table camera, so every layer
   lines up with back.webp / front.webp and the busts.
   ====================================================================================== */

/* ------------------------------------------------ a hand with a sleeve (yours, or the GM's at the board) */
function makeHand() {
  const g = new THREE.Group(); scene.add(g);
  const cloth = mat('#ffffff', { roughness: 0.82 }), cuffM = mat('#ffffff', { roughness: 0.8 }), skin = mat('#ffffff', { roughness: 0.6 });
  const fa = limb(0.05, 0.043, cloth); g.add(fa);
  const cuff = mesh(new THREE.CylinderGeometry(0.047, 0.047, 0.026, 24), cuffM); g.add(cuff);
  const hand = new THREE.Group(); g.add(hand);                      // local -Z points along the fingers, +Y is the back of the hand
  const palm = mesh(new THREE.SphereGeometry(0.05, 24, 16), skin); palm.scale.set(0.95, 0.46, 1.08); palm.position.set(0, 0, -0.045); hand.add(palm);
  const fgeo = new THREE.CapsuleGeometry(0.0098, 0.034, 6, 12);
  const fingers = [-0.029, -0.0095, 0.0095, 0.028].map((x, i) => {
    const p = new THREE.Group(); p.position.set(x, 0.003, -0.086 + Math.abs(i - 1.2) * 0.004); hand.add(p);
    const f = mesh(fgeo, skin); f.rotation.x = Math.PI / 2; f.position.z = -0.022; p.add(f);
    if (i === 3) f.scale.setScalar(0.85);
    return p;
  });
  const thumb = new THREE.Group(); thumb.position.set(-0.045, -0.01, -0.035); hand.add(thumb);
  const th = mesh(new THREE.CapsuleGeometry(0.0115, 0.032, 6, 12), skin); th.rotation.x = Math.PI / 2; th.position.z = -0.022; thumb.add(th);
  const pinch = new THREE.Object3D(); pinch.position.set(0, -0.014, -0.05); fingers[0].add(pinch); // between index tip and thumb
  return { g, fa, cuff, hand, fingers, thumb, pinch, cloth, cuffM, skin };
}
function dressHand(H, n) { const P = CAST[n]; H.cloth.color.set(P.cloth); H.cuffM.color.set(new THREE.Color(P.cloth).multiplyScalar(0.6)); H.skin.color.set(P.skin); }
// open: 0 = pinching, 1 = fingers spread. armDir: world direction from the wrist back to the elbow.
function poseHand(H, wrist, yaw, pitch, roll, open, armDir, len = 1.4) {
  H.hand.position.copy(wrist); H.hand.rotation.set(pitch, yaw, roll, 'YXZ');
  const curls = [-0.55, -0.75, -1.55, -1.7];
  H.fingers.forEach((f, i) => f.rotation.set(lerp(curls[i], i < 2 ? 0.08 : -0.45, open), 0, 0));
  H.thumb.rotation.set(lerp(-0.25, 0.1, open), lerp(-0.6, 0.3, open), 0, 'YXZ');
  const back = armDir.clone().normalize();
  placeLimb(H.fa, wrist.clone().addScaledVector(back, 0.008), wrist.clone().addScaledVector(back, len));
  H.cuff.position.copy(wrist).addScaledVector(back, 0.02); H.cuff.quaternion.setFromUnitVectors(UP, back);
  H.g.updateMatrixWorld(true);
}

/* ------------------------------------------------ the post: your hand tosses the folded slip into the valgurne */
const POST = { frames: 20, ms: 1250, release: 0.36, fly: 0.78, land: 0.88 };
const FPH = makeHand(); const FP_ARM = 0.34; // forearm length: ends off-frame, short of the camera plane
const FSLIP = mesh(new THREE.BoxGeometry(SLIP_W, 0.005, SLIP_D / 2), paperSide); scene.add(FSLIP);
const CATCH = mesh(new THREE.CircleGeometry(TABLE_R, 96), new THREE.ShadowMaterial({ opacity: 0.3 }), { cast: false, receive: true });
CATCH.rotation.x = -Math.PI / 2; CATCH.position.y = TABLE_Y + 0.0006; scene.add(CATCH);
const SLOT_W = V(0.02, TABLE_Y + BOX_H + 0.004, -BOX_D / 2 + BOX_D * 0.46);
const POSTK = [ // u, wrist, yaw, pitch, roll, open
  [0.00, V(0.31, 0.78, 1.30), 0.22, 0.05, -0.25, 0],
  [0.20, V(0.20, 0.99, 1.24), 0.30, 0.6, -0.15, 0],
  [0.33, V(0.14, 1.04, 1.12), 0.32, -0.3, -0.1, 0],
  [0.40, V(0.13, 1.02, 1.09), 0.32, -0.55, -0.1, 1],
  [0.58, V(0.16, 0.95, 1.14), 0.28, -0.35, -0.15, 1],
  [0.82, V(0.32, 0.74, 1.30), 0.22, -0.1, -0.25, 0.6],
  [1.00, V(0.40, 0.62, 1.36), 0.2, 0, -0.25, 0.6],
];
function keyAt(K, u) {
  let i = 0; while (i < K.length - 2 && u > K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1]; const k = easeIO((u - a[0]) / (b[0] - a[0]));
  return [a[1].clone().lerp(b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k), lerp(a[4], b[4], k), lerp(a[5], b[5], k)];
}
function posePost(u) {
  const [w, yaw, pitch, roll, open] = keyAt(POSTK, u);
  poseHand(FPH, w, yaw, pitch, roll, open, V(0.35, -0.45, 1).applyAxisAngle(UP, yaw * 0.6), FP_ARM);
  const held = () => {
    const p = FPH.pinch.getWorldPosition(V(0, 0, 0)); const q = FPH.hand.getWorldQuaternion(new THREE.Quaternion());
    return { p: p.add(V(0, 0, -0.02).applyQuaternion(q)), q };
  };
  if (u <= POST.release) { const h = held(); FSLIP.visible = true; FSLIP.position.copy(h.p); FSLIP.quaternion.copy(h.q); return; }
  const save = [w, yaw, pitch, roll, open];
  const [w0, y0, p0, r0, o0] = keyAt(POSTK, POST.release);
  poseHand(FPH, w0, y0, p0, r0, o0, V(0.35, -0.45, 1).applyAxisAngle(UP, y0 * 0.6), FP_ARM); const h0 = held();
  poseHand(FPH, save[0], save[1], save[2], save[3], save[4], V(0.35, -0.45, 1).applyAxisAngle(UP, save[1] * 0.6), FP_ARM);
  const top = SLOT_W.clone().add(V(0, 0.085, 0)); const inside = SLOT_W.clone().add(V(0, -0.07, 0));
  FSLIP.visible = u < POST.land + 0.04;
  if (u < POST.fly) {
    const k = (u - POST.release) / (POST.fly - POST.release);
    FSLIP.position.copy(h0.p.clone().lerp(top, k)); FSLIP.position.y += 0.2 * Math.sin(Math.PI * k);
    FSLIP.rotation.set(lerp(p0, TAU + Math.PI / 2, easeOut(k)), lerp(y0, 0, easeOut(k)), 0, 'YXZ');
  } else {
    const k = clamp((u - POST.fly) / (POST.land - POST.fly));
    FSLIP.position.copy(top.clone().lerp(inside, k * k)); FSLIP.rotation.set(Math.PI / 2, 0, 0, 'YXZ');
  }
}
const DEPTH_ONLY = new THREE.MeshBasicMaterial({ colorWrite: false });
function withDepthBox(fn) { // the box hides the slip as it goes in, but draws nothing itself
  const saved = []; box.traverse((o) => { if (o.isMesh) { saved.push([o, o.material, o.castShadow]); o.material = DEPTH_ONLY; o.castShadow = false; } });
  lid.rotation.x = 0; box.position.set(0, TABLE_Y, 0); box.rotation.set(0, 0, 0);
  try { return fn(); } finally { for (const [o, m, c] of saved) { o.material = m; o.castShadow = c; } }
}
const alphaBox = (cv) => { // tight bbox of non-transparent pixels
  const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let x0 = cv.width, y0 = cv.height, x1 = -1, y1 = -1;
  for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) if (d[(y * cv.width + x) * 4 + 3] > 6) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return x1 < 0 ? null : [x0, y0, x1, y1];
};
function postFrames(n) {
  dressHand(FPH, n); const [w, h] = T3.size; const cam = tableCamera(); const out = [];
  withDepthBox(() => {
    FILL.intensity = 1.4;
    for (let f = 0; f < POST.frames; f++) {
      posePost(f / (POST.frames - 1));
      showOnly([FPH.g, FSLIP, box, CATCH]);
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      c.getContext('2d').drawImage(renderTo(cam, w, h, { clear: true, fog: true }), 0, 0); out.push(c);
    }
    FILL.intensity = 0;
  });
  return out;
}
TB.postFrame = (n, f, q = 0.85) => { const fr = postFrames(n); const [w, h] = T3.size; return encode(fr[f], w, h, q); };
TB.post = (n, q = 0.78) => {
  const fr = postFrames(n);
  if (!TB.postCrop) { // one crop for every colour (the geometry is the same), padded and even
    let u = null; for (const c of fr) { const b = alphaBox(c); if (b) u = u ? [Math.min(u[0], b[0]), Math.min(u[1], b[1]), Math.max(u[2], b[2]), Math.max(u[3], b[3])] : b; }
    const [w, h] = T3.size; const x0 = Math.max(0, u[0] - 4), y0 = Math.max(0, u[1] - 4);
    TB.postCrop = [x0, y0, Math.min(w, u[2] + 5) - x0, Math.min(h, u[3] + 5) - y0];
  }
  const [cx, cy, cw, ch] = TB.postCrop; const sheet = document.createElement('canvas'); sheet.width = cw * fr.length; sheet.height = ch;
  const sg = sheet.getContext('2d'); fr.forEach((c, i) => sg.drawImage(c, cx, cy, cw, ch, i * cw, 0, cw, ch));
  return sheet.toDataURL('image/webp', q);
};

/* ------------------------------------------------ the score board on the wall (a protocol card, no letters) */
const TAVLE = { az: -22 * Math.PI / 180, y: 2.05, r: 3.4, w: 0.8, h: 0.58, cw: 0.7, ch: 0.48 };
const tavle = new THREE.Group(); scene.add(tavle);
const CARDC = canvasTex(1024, Math.round(1024 * TAVLE.ch / TAVLE.cw));
{
  const { w, h, cw, ch } = TAVLE; const t = 0.04;
  const frameM = mat('#3a2112', { roughness: 0.5 }); const backM = mat('#2e1d12', { roughness: 0.85 });
  const add = (geo, m, x, y, z) => { const o = mesh(geo, m); o.position.set(x, y, z); tavle.add(o); return o; };
  add(new THREE.BoxGeometry(w, h, 0.025), backM, 0, 0, 0);
  for (const sy of [-1, 1]) add(new THREE.BoxGeometry(w + t, t, 0.05), frameM, 0, sy * h / 2, 0.0125);
  for (const sx of [-1, 1]) add(new THREE.BoxGeometry(t, h, 0.05), frameM, sx * w / 2, 0, 0.0125);
  // the card: paper, a header rule, the name column and the totals column. Rows and every mark are live.
  const { g, w: W, h: H } = CARDC; paper(g, W, H);
  g.strokeStyle = 'rgba(29,31,43,0.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(24, H * 0.13); g.lineTo(W - 24, H * 0.13); g.stroke();
  g.lineWidth = 1.5; g.beginPath(); g.moveTo(24, H * 0.13 + 7); g.lineTo(W - 24, H * 0.13 + 7); g.stroke();
  g.strokeStyle = 'rgba(156,42,34,0.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(W * 0.3, 18); g.lineTo(W * 0.3, H - 18); g.stroke();
  g.strokeStyle = 'rgba(29,31,43,0.25)'; g.beginPath(); g.moveTo(W * 0.88, H * 0.13 + 7); g.lineTo(W * 0.88, H - 18); g.stroke();
  CARDC.tex.needsUpdate = true;
  const cardM = mat('#ffffff', { map: CARDC.tex, roughness: 0.85, emissive: '#ffffff', emissiveMap: CARDC.tex, emissiveIntensity: 0.12 });
  const cardMesh = add(new THREE.PlaneGeometry(cw, ch), cardM, 0, 0, 0.0135); cardMesh.castShadow = false; tavle.userData.card = cardMesh;
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) add(new THREE.SphereGeometry(0.008, 14, 10), goldM, sx * (cw / 2 - 0.02), sy * (ch / 2 - 0.02), 0.017);
  // a brass picture lamp over the frame
  const arm = add(new THREE.CylinderGeometry(0.006, 0.006, 0.12, 10), goldM, 0, h / 2 + 0.05, 0.055); arm.rotation.x = Math.PI / 2;
  const bar = add(new THREE.CylinderGeometry(0.02, 0.02, 0.34, 20), goldM, 0, h / 2 + 0.055, 0.11); bar.rotation.z = Math.PI / 2;
  const glow = add(new THREE.BoxGeometry(0.3, 0.005, 0.016), new THREE.MeshStandardMaterial({ color: '#fff4d6', emissive: '#ffe2a0', emissiveIntensity: 2.5 }), 0, h / 2 + 0.036, 0.11); glow.castShadow = false;
}
tavle.position.set(TAVLE.r * Math.sin(TAVLE.az), TAVLE.y, -TAVLE.r * Math.cos(TAVLE.az)); tavle.lookAt(T3.cam.pos); tavle.updateMatrixWorld(true);
const PIC = new THREE.SpotLight('#ffd9a0', 0, 0, 0.95, 0.95, 2); // off unless a board render turns it on
PIC.position.copy(tavle.localToWorld(V(0, TAVLE.h / 2 + 0.14, 0.5))); PIC.target.position.copy(tavle.localToWorld(V(0, -0.05, 0))); scene.add(PIC); scene.add(PIC.target);
TB.picLux = 1.6;
// a soft fill from your own side, only for the post frames (your sleeve and the slip face away from the lamp)
const FILL = new THREE.PointLight('#ffd9a0', 0, 1.6, 2); FILL.position.set(0.12, 1.4, 1.5); scene.add(FILL);

// the close-up: the same camera with a view offset, so it is an exact, sharper crop of the wide shot
function tavleRegion() {
  const [w, h] = T3.size; const cam = tableCamera(); const m = 0.06; const { w: tw, h: th } = TAVLE;
  const pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => toPx(cam, tavle.localToWorld(V(sx * (tw / 2 + m), sy * (th / 2 + m), 0.03)), w, h));
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys); return [x0, y0, Math.max(...xs) - x0, Math.max(...ys) - y0];
}
const NEAR_W = 780, NEAR_M = 0.05;
// the close-up turns your head to the board (same eye, narrower lens), so the card reads square-on
function nearBase() {
  const c = tavle.getWorldPosition(V(0, 0, 0)); const d = c.distanceTo(T3.cam.pos);
  const fov = 2 * Math.atan((TAVLE.h / 2 + NEAR_M) / d) * 180 / Math.PI; const aspect = (TAVLE.w + 2 * NEAR_M) / (TAVLE.h + 2 * NEAR_M);
  return { c, fov, aspect, nh: Math.round(NEAR_W / aspect) };
}
function nearCamera(offset) {
  const B = nearBase(); const cam = new THREE.PerspectiveCamera(B.fov, B.aspect, 0.05, 40);
  cam.position.copy(T3.cam.pos); cam.up.copy(UP); cam.lookAt(B.c);
  if (offset) cam.setViewOffset(NEAR_W, B.nh, offset[0], offset[1], offset[2], offset[3]);
  cam.updateMatrixWorld(true); cam.updateProjectionMatrix(); return cam;
}
function renderOffset(cam, w, h, opts) { // renderTo() resets the aspect; keep the view offset's own projection
  renderer.setSize(w, h, false);
  scene.background = opts.clear ? null : new THREE.Color(C.natt); scene.fog = new THREE.FogExp2(C.natt, 0.075);
  renderer.setClearColor(0x000000, opts.clear ? 0 : 1); cam.updateProjectionMatrix(); renderer.render(scene, cam); return renderer.domElement;
}
TB.backBoard = (q = 0.8) => { // back.webp with the board on the wall
  showOnly([floor, room, tavle], { lampMeshes: true }); PIC.intensity = TB.picLux;
  const [w, h] = T3.size; const cam = tableCamera();
  try { return encode(renderTo(cam, w, h, { clear: false, fog: true }), w, h, q); } finally { PIC.intensity = 0; }
};
TB.near = (q = 0.84) => {
  showOnly([floor, room, tavle], { lampMeshes: true }); PIC.intensity = TB.picLux;
  const nh = nearBase().nh; const cam = nearCamera();
  try { return encode(renderOffset(cam, NEAR_W, nh, { clear: false }), NEAR_W, nh, q); } finally { PIC.intensity = 0; }
};

/* ------------------------------------------------ the GM's hand writing on the card */
const GMH = makeHand(); const GPEN = makePencil(); TB.gmRoll = 0.8;
const HAND_IMG = { scale: 2, tip: [0.22, 0.24] }; // image is 2x the close-up, the pencil point at 22 % / 24 %
function poseGM(n) {
  dressHand(GMH, n);
  const tip = tavle.localToWorld(V(0, 0, 0.016));
  const toL = (x, y, z) => V(x, y, z).applyQuaternion(tavle.quaternion);   // board frame: x right, y up, z out of the card
  const pdir = toL(0.78, 0.3, 0.55).normalize();                            // pencil top up-right and out, lying along the board
  GPEN.scale.setScalar(1.7); GMH.hand.scale.setScalar(1.3);   // read at board scale: a bigger pencil and hand than life
  GPEN.position.copy(tip); GPEN.quaternion.setFromUnitVectors(UP, pdir);
  const grip = tip.clone().addScaledVector(pdir, 0.045);                      // fingers close here; the point sticks out past them
  const wrist = grip.clone().addScaledVector(pdir, 0.13).add(toL(0.0, -0.075, 0.03));
  const f = grip.clone().sub(wrist).normalize();
  const yaw = Math.atan2(-f.x, -f.z), pitch = Math.asin(clamp(f.y, -1, 1));
  poseHand(GMH, wrist, yaw, pitch, TB.gmRoll, 0, toL(0.62, -0.62, 0.48));
  return tip;
}
TB.hand = (n, q = 0.82) => {
  const tip = poseGM(n);
  showOnly([GMH.g, GPEN]); PIC.intensity = TB.picLux;
  const nh = nearBase().nh; const HW = Math.round(NEAR_W * HAND_IMG.scale), HH = Math.round(nh * HAND_IMG.scale);
  const [tx, ty] = toPx(nearCamera(), tip, NEAR_W, nh);
  const cam = nearCamera([tx - HAND_IMG.tip[0] * NEAR_W * HAND_IMG.scale, ty - HAND_IMG.tip[1] * nh * HAND_IMG.scale, NEAR_W * HAND_IMG.scale, nh * HAND_IMG.scale]);
  try { return encode(renderOffset(cam, HW, HH, { clear: true }), HW, HH, q); } finally { PIC.intensity = 0; }
};
TB.boardLayout = () => {
  const R = tavleRegion(); const nh = nearBase().nh; const cam = nearCamera();
  const r1 = (x) => Math.round(x * 10) / 10;
  const c = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([sx, sy]) => { const v = tavle.localToWorld(V(sx * TAVLE.cw / 2, sy * TAVLE.ch / 2, 0.0135)).project(cam); return [(v.x * 0.5 + 0.5) * NEAR_W, (-v.y * 0.5 + 0.5) * nh]; });
  const xs = c.map((p) => p[0]), ys = c.map((p) => p[1]);
  const HW = Math.round(NEAR_W * HAND_IMG.scale), HH = Math.round(nh * HAND_IMG.scale);
  return {
    region: R.map(r1), near: [NEAR_W, nh],
    card: [r1(Math.min(...xs)), r1(Math.min(...ys)), r1(Math.max(...xs) - Math.min(...xs)), r1(Math.max(...ys) - Math.min(...ys))],
    cols: { name: 0.3, total: 0.88, head: 0.13 },
    hand: { size: [HW, HH], tip: [r1(HAND_IMG.tip[0] * HW), r1(HAND_IMG.tip[1] * HH)] },
  };
};

TB.faces = FACES; TB.T3 = T3; TB.POST = POST;
TB.ready = window.__ready.then(() => true);
