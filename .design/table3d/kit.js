/* ======================================================================================
   v3 (2026-12-09): the avatar kit and a more detailed room.

   Every person at the table is now built in the app from layers instead of being one of
   eight finished pictures. This file renders ONE generic person (white skin, white
   sweater, no hair) in every pose the app shows, and splits each picture into:

     base   the lit person, tintable parts in white, natural parts (eyes, teeth, collar,
            paper, pencil) in their own colour
     mask   the same pixels, flat and unlit: red = skin, green = sweater, blue = brows.
            The app multiplies base by the player's skin, seat and hair colour per pixel.
     opts   each hairstyle, beard and pair of glasses on its own, rendered behind a
            depth-only copy of the person, so a fringe covers the forehead but the hair
            at the back of the head is hidden by the head. Tinted by the hair colour
            (glasses keep their own colour).

   Everything is rendered at KIT.res times the layout size; table3d.json keeps the
   layout in the old logical pixels, so no position in the app moves.
   Original geometry in code only; three.js r160 is MIT. Nothing here draws text.
   ====================================================================================== */
const KIT = {
  res: 1.5,
  hair: ['band', 'crop', 'swoop', 'mop', 'bob', 'long', 'bun', 'braids', 'curls', 'afro'],
  beard: ['stubble', 'moustache', 'goatee', 'full'],
  glasses: ['round', 'square'],
};
const RES = KIT.res;

/* ------------------------------------------------ textures */
function knitBump() { // rows of V stitches, as a bump map for the sweaters
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) for (let x = 0; x < 256; x += 16) {
    for (const s of [-1, 1]) {
      const gr = g.createLinearGradient(x + 8, y, x + 8 + s * 8, y + 16);
      gr.addColorStop(0, '#d8d8d8'); gr.addColorStop(1, '#5a5a5a');
      g.fillStyle = gr; g.beginPath(); g.moveTo(x + 8, y + 14); g.lineTo(x + 8 + s * 7, y + 2); g.lineTo(x + 8 + s * 3, y + 1); g.lineTo(x + 8, y + 9); g.closePath(); g.fill();
    }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 10); return t;
}
function strandBump(seed = 5) { // fine strands running pole to pole (sphere UV v), so hair reads as hair
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); const r = mulberry32(seed);
  g.fillStyle = '#7a7a7a'; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 900; i++) {
    const x = r() * 512, w = 0.6 + r() * 1.6, v = Math.round(60 + r() * 150);
    g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = w; g.beginPath();
    let xx = x; g.moveTo(xx, 0); for (let y = 0; y <= 256; y += 16) { xx += (r() - 0.5) * 3; g.lineTo(xx, y); } g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 1); return t;
}
function irisTex() { // the iris sphere's visible cap is ~61 deg around u=0.25, v=0.5: draw a round iris there
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); const r = mulberry32(17);
  g.fillStyle = '#1a100a'; g.fillRect(0, 0, 256, 128);
  const cx = 64, cy = 64, R = 43;
  const gr = g.createRadialGradient(cx, cy, 4, cx, cy, R);
  gr.addColorStop(0, '#120a06'); gr.addColorStop(0.3, '#3b2416'); gr.addColorStop(0.62, '#6e4a32'); gr.addColorStop(0.88, '#4a2e1e'); gr.addColorStop(1, '#170d08');
  g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill();
  for (let i = 0; i < 80; i++) { const a = r() * TAU, d = 12 + r() * 28; g.strokeStyle = `rgba(196,146,96,${0.08 + r() * 0.14})`; g.lineWidth = 1 + r(); g.beginPath(); g.moveTo(cx + Math.cos(a) * 10, cy + Math.sin(a) * 10); g.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const KNIT = knitBump(), STRANDS = strandBump(5), IRIS = irisTex();

/* ------------------------------------------------ materials: L (lit, white where tinted) and M (flat mask) */
const KL = {
  skin: new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.52, sheen: 0.35, sheenRoughness: 0.55, sheenColor: new THREE.Color('#ffd2c4') }),
  skinIn: new THREE.MeshPhysicalMaterial({ color: '#d2cccc', roughness: 0.6 }),                 // inner ear, nostril rims
  blush: new THREE.MeshPhysicalMaterial({ color: '#fff0ec', roughness: 0.5, sheen: 0.3, sheenColor: new THREE.Color('#ffc8b8') }),
  lid: new THREE.MeshPhysicalMaterial({ color: '#f4eeee', roughness: 0.55, side: THREE.DoubleSide }),
  cloth: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.92, bumpMap: KNIT, bumpScale: 1.4 }),
  cuff: new THREE.MeshStandardMaterial({ color: '#9a9a9a', roughness: 0.9, bumpMap: KNIT, bumpScale: 1.6 }),
  brow: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85, bumpMap: STRANDS, bumpScale: 1.2 }),
  lip: new THREE.MeshPhysicalMaterial({ color: '#e7aaa0', roughness: 0.42, side: THREE.DoubleSide }),
  hair: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.62, side: THREE.DoubleSide, bumpMap: STRANDS, bumpScale: 2.2 }),
  hairDark: new THREE.MeshStandardMaterial({ color: '#5a5a5a', roughness: 0.6 }),                // a hair tie reads as darker hair
  stubble: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, transparent: true, opacity: 0.32, depthWrite: false, bumpMap: STRANDS, bumpScale: 1 }),
};
const flat = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, fog: false });
const KM = { skin: flat('#ff0000'), cloth: flat('#00ff00'), brow: flat('#0000ff'), nat: flat('#000000') };
const MASK_OF = { skin: 'skin', cloth: 'cloth', brow: 'brow', nat: 'nat' };

/* ------------------------------------------------ the generic person */
PEOPLE.gen = { cloth: '#ffffff', skin: '#ffffff', hair: '#ffffff', hairStyle: 'none', iris: '#ffffff', smile: 0 };
CAST.gen = PEOPLE.gen; SEATS.gen = T3.farSeat;
const GEN = makeAvatar('gen'); AV.gen = GEN; CASTAV.gen = GEN;
const tagK = (m, k, L) => { m.userData.kit = k; if (L) m.material = L; return m; };
{
  const a = GEN; const S = HEAD_SCALE; const add = (m) => { a.head.add(m); return m; };
  // sweat drop and laughing eyes, as the cast had them
  const dropM = new THREE.MeshStandardMaterial({ color: '#d4ecf7', roughness: 0.08, metalness: 0.1, emissive: '#5f9cc2', emissiveIntensity: 0.35 });
  const drop = new THREE.Group();
  drop.add(mesh(new THREE.SphereGeometry(HR * 0.1, 20, 14), dropM, { cast: false }));
  const dt = mesh(new THREE.ConeGeometry(HR * 0.096, HR * 0.2, 20), dropM, { cast: false }); dt.position.y = HR * 0.12; drop.add(dt);
  const dx = HR * 0.72, dy = HR * 0.34; drop.position.set(dx, dy, surfZ(dx, dy) + HR * 0.08); drop.rotation.z = -0.25;
  drop.visible = false; add(drop); a.sweat = drop;
  a.squint = [];
  for (const e of a.eyes) {
    const arc = mesh(new THREE.TorusGeometry(HR * 0.13, HR * 0.035, 8, 20, Math.PI), mat('#1a120c', { roughness: 0.6 }), { cast: false });
    arc.position.set(e.position.x, e.position.y - HR * 0.03, surfZ(e.position.x, e.position.y) + HR * 0.015); arc.visible = false; add(arc); a.squint.push(arc);
  }
  // detail on the face: cheeks, a nose bridge, nostrils, a chin, inner ears, lid creases, lower lashes
  for (const sx of [-1, 1]) {
    const ch = add(mesh(new THREE.SphereGeometry(HR * 0.3, 32, 20), KL.blush)); ch.scale.set(1, 0.72, 0.45);
    const cx = sx * HR * 0.42, cy = -HR * 0.16; ch.position.set(cx, cy, surfZ(cx, cy) - HR * 0.105); tagK(ch, 'skin');
    const noseZ = surfZ(0, -HR * 0.14) + HR * 0.02;                  // the film's nose sits here
    const ns = add(mesh(new THREE.SphereGeometry(HR * 0.035, 12, 8), mat('#2a1410', { roughness: 0.9 }), { cast: false }));
    ns.position.set(sx * HR * 0.055, -HR * 0.225, noseZ + HR * 0.075); ns.scale.set(1.2, 0.6, 1); tagK(ns, 'nat');
    const wing = add(mesh(new THREE.SphereGeometry(HR * 0.06, 14, 10), KL.skin, { cast: false })); wing.scale.set(0.8, 0.75, 0.8);
    wing.position.set(sx * HR * 0.095, -HR * 0.2, noseZ); tagK(wing, 'skin');
    const inner = add(mesh(new THREE.SphereGeometry(HR * 0.12, 14, 10), KL.skinIn, { cast: false })); inner.scale.set(0.3, 0.8, 0.55);
    inner.position.set(sx * HR * 1.02, -HR * 0.06, HR * 0.02); tagK(inner, 'skin');
  }
  const bridge = add(mesh(new THREE.CapsuleGeometry(HR * 0.05, HR * 0.2, 6, 12), KL.skin, { cast: false }));
  bridge.position.set(0, HR * 0.0, surfZ(0, 0) + HR * 0.0); bridge.rotation.x = -0.25; tagK(bridge, 'skin');
  const chin = add(mesh(new THREE.SphereGeometry(HR * 0.22, 20, 14), KL.skin)); chin.scale.set(1.1, 0.7, 0.7);
  chin.position.set(0, -HR * 0.66, surfZ(0, -HR * 0.6) - HR * 0.08); tagK(chin, 'skin');
  for (const e of a.eyes) { // lower lash line, a soft dark arc under each eye
    const low = mesh(new THREE.TorusGeometry(HR * 0.17, HR * 0.012, 6, 20, Math.PI * 0.8), mat('#2a1a12', { roughness: 0.8, transparent: true, opacity: 0.55 }), { cast: false });
    low.rotation.z = Math.PI + Math.PI * 0.1; low.position.set(e.position.x, e.position.y - HR * 0.005, surfZ(e.position.x, e.position.y) + HR * 0.004);
    add(low); tagK(low, 'nat');
  }
  // eyes: textured iris
  for (const e of a.eyes) e.traverse((o) => { if (o.isMesh && o.material.color && o.material.color.getHexString() === 'ffffff' && o.geometry.parameters.radius < HR * 0.165 * 0.6) o.material = new THREE.MeshStandardMaterial({ map: IRIS, roughness: 0.18 }); });
  // brows: soft tapered strokes instead of boxes (applyFace still moves and tilts them)
  for (const b of a.brows) { b.geometry.dispose(); b.geometry = new THREE.CapsuleGeometry(HR * 0.038, HR * 0.26, 4, 14); b.geometry.rotateZ(Math.PI / 2); b.geometry.scale(1, 1, 0.7); }
  // classify the film's parts into tint groups
  const armSkin = new Set(a.arms.flatMap((x) => [x.palm, ...x.hand.children]));
  const armCloth = new Set(a.arms.flatMap((x) => [x.ua, x.el, x.fa]));
  const cuffs = new Set(a.arms.map((x) => x.cuff));
  a.root.traverse((o) => {
    if (!o.isMesh || o.userData.kit) return;
    if (armSkin.has(o)) return tagK(o, 'skin', KL.skin);
    if (armCloth.has(o)) return tagK(o, 'cloth', KL.cloth);
    if (cuffs.has(o)) return tagK(o, 'cloth', KL.cuff);
    if (a.brows.includes(o)) return tagK(o, 'brow', KL.brow);
    if (o === a.lip) return tagK(o, 'skin', KL.lip);
    if (o.parent === a.upper) {
      if (o.geometry.type === 'TorusGeometry') { o.material = new THREE.MeshStandardMaterial({ color: '#e2d8c4', roughness: 0.9, bumpMap: KNIT, bumpScale: 1.2 }); return tagK(o, 'nat'); }
      if (o.geometry.type === 'CylinderGeometry' && o.geometry.parameters.radiusTop < 0.06) return tagK(o, 'skin', KL.skin);
      return tagK(o, 'cloth', KL.cloth);
    }
    const isWhite = o.material && o.material.color && o.material.color.getHexString() === 'ffffff' && !o.material.map;
    if (isWhite) {
      if (o.material.side === THREE.DoubleSide && o.parent && o.parent.parent && a.lids.includes(o.parent)) return tagK(o, 'skin', KL.lid);
      let p = o.parent; let inHead = false; while (p) { if (p === a.head) inHead = true; p = p.parent; }
      if (inHead) return tagK(o, 'skin', KL.skin);
    }
    return tagK(o, 'nat');
  });
  const armParts = new Set(a.arms.flatMap((x) => [x.ua, x.el, x.fa, x.cuff, x.hand]));
  a.chair = a.root.children.filter((c) => c !== a.upper && !armParts.has(c));
}

/* ------------------------------------------------ options: hair, beards, glasses */
const OPT = {};          // 'hair-crop' -> Group
function optGroup(key) { const g = new THREE.Group(); g.visible = false; g.userData.opt = key; GEN.head.add(g); OPT[key] = g; return g; }
function hm(geo, g, M = KL.hair) { const m = mesh(geo, M); m.userData.kit = 'opt'; g.add(m); return m; }
{
  const S = HEAD_SCALE; const sph = (r, ...a) => new THREE.SphereGeometry(HR * r, 48, 24, ...a);
  const cap = (g, r, rotX, thetaLen = Math.PI / 2) => { const m = hm(sph(r, 0, TAU, 0, thetaLen), g); m.scale.copy(S); m.rotation.x = rotX; return m; };
  let g;
  g = optGroup('hair-band'); { const b = hm(sph(1.05, Math.PI / 2 + 1.2, TAU - 2.4, Math.PI * 0.4, Math.PI * 0.24), g); b.scale.copy(S); }
  g = optGroup('hair-crop'); cap(g, 1.05, -0.6, Math.PI * 0.5);
  { const q = hm(new THREE.SphereGeometry(HR * 0.5, 24, 12), g); q.scale.set(1.4, 0.55, 0.9); q.position.set(HR * 0.12, HR * 0.82, HR * 0.38); q.rotation.z = -0.2; }
  g = optGroup('hair-swoop'); cap(g, 1.05, -0.55);
  { const sw = hm(new THREE.SphereGeometry(HR * 0.6, 24, 14), g); sw.scale.set(1.35, 0.75, 1.15); sw.position.set(-HR * 0.22, HR * 0.86, HR * 0.3); sw.rotation.z = 0.35; }
  g = optGroup('hair-mop'); cap(g, 1.08, -0.3);
  { const f = hm(sph(1.12, Math.PI / 2 - 1.2, 2.4, Math.PI * 0.18, Math.PI * 0.2), g); f.scale.copy(S);
    const s = hm(sph(1.1, Math.PI / 2 + 0.95, TAU - 1.9, Math.PI * 0.3, Math.PI * 0.32), g); s.scale.copy(S); }
  g = optGroup('hair-bob'); cap(g, 1.09, -0.42);
  { const c = hm(sph(1.11, Math.PI / 2 + 1.05, TAU - 2.1, Math.PI * 0.3, Math.PI * 0.5), g); c.scale.copy(S);
    const f = hm(sph(1.1, Math.PI / 2 - 1.1, 2.2, Math.PI * 0.22, Math.PI * 0.14), g); f.scale.copy(S); }
  g = optGroup('hair-long'); cap(g, 1.09, -0.36);
  { const h = hm(sph(1.13, Math.PI / 2 + 1.0, TAU - 2.0, Math.PI * 0.3, Math.PI * 0.55), g); h.scale.set(1.04, 1.45, 1.0); h.position.y = -HR * 0.32;
    const p = hm(sph(1.1, Math.PI / 2 - 1.15, 2.3, Math.PI * 0.2, Math.PI * 0.12), g); p.scale.copy(S); }
  g = optGroup('hair-bun'); cap(g, 1.06, -0.86);
  { const s = hm(sph(1.08, Math.PI / 2 + 1.25, TAU - 2.5, Math.PI * 0.35, Math.PI * 0.25), g); s.scale.copy(S);
    const b = hm(new THREE.SphereGeometry(HR * 0.42, 28, 18), g); b.position.set(0, HR * 0.86, -HR * 0.55);
    const t = hm(new THREE.TorusGeometry(HR * 0.3, HR * 0.05, 8, 24), g, KL.hairDark); t.position.set(0, HR * 0.7, -HR * 0.45); t.rotation.x = 0.9; }
  g = optGroup('hair-braids'); cap(g, 1.07, -0.5);
  { const s = hm(sph(1.09, Math.PI / 2 + 1.15, TAU - 2.3, Math.PI * 0.3, Math.PI * 0.3), g); s.scale.copy(S);
    for (const sx of [-1, 1]) for (let i = 0; i < 7; i++) {
      const k = hm(new THREE.SphereGeometry(HR * (0.17 - i * 0.008), 18, 12), g); k.scale.set(1, 1.25, 0.9);
      k.position.set(sx * HR * (0.98 - i * 0.02), -HR * (0.15 + i * 0.27), HR * (0.12 + i * 0.07)); k.rotation.z = sx * (i % 2 ? 0.35 : -0.35);
    }
    for (const sx of [-1, 1]) { const t = hm(new THREE.SphereGeometry(HR * 0.07, 12, 8), g, KL.hairDark); t.position.set(sx * HR * 0.84, -HR * 2.0, HR * 0.6); } }
  g = optGroup('hair-curls'); cap(g, 1.04, -0.5);
  { const r = mulberry32(23); for (let i = 0; i < 46; i++) {
      const th = r() * TAU, ph = 0.1 + r() * 1.05; const rr = HR * 1.1;
      const x = Math.sin(ph) * Math.sin(th) * rr, y = Math.cos(ph) * rr * 0.95 + HR * 0.02, z = Math.sin(ph) * Math.cos(th) * rr * 0.96;
      if (z > HR * 0.55 && y < HR * 0.62) continue;                   // keep the forehead clear
      const c = hm(new THREE.SphereGeometry(HR * (0.16 + r() * 0.07), 16, 12), g); c.position.set(x, y, z - HR * 0.04);
    } }
  g = optGroup('hair-afro');
  { const p = hm(sph(1.3, 0, TAU, 0, Math.PI * 0.56), g); p.scale.set(1.04, 0.92, 1.0); p.rotation.x = -0.9; p.position.set(0, HR * 0.06, -HR * 0.12);
    for (let i = 0; i < 11; i++) { const t = -1.25 + 2.5 * i / 10; const b = hm(new THREE.SphereGeometry(HR * 0.32, 16, 12), g);
      b.position.set(Math.sin(t) * HR * 1.12, HR * (0.45 + 0.42 * Math.cos(t * 0.9)), Math.cos(t) * HR * 0.62 - HR * 0.1); } }
  // beards
  g = optGroup('beard-stubble');
  { const s = hm(sph(1.012, Math.PI / 2 - 1.35, 2.7, Math.PI * 0.58, Math.PI * 0.36), g, KL.stubble); s.scale.copy(S);
    const j = hm(new THREE.SphereGeometry(HR * 0.81, 32, 20, Math.PI / 2 - 1.4, 2.8, Math.PI * 0.45, Math.PI * 0.5), g, KL.stubble); j.scale.set(0.95, 0.75, 0.95); j.position.set(0, -HR * 0.3, HR * 0.08); }
  const mous = (g, w = 0.3) => { const m = hm(new THREE.CapsuleGeometry(HR * 0.06, HR * w, 6, 12), g); m.rotation.z = Math.PI / 2; m.position.set(0, -HR * 0.31, surfZ(0, -HR * 0.31) + HR * 0.05); return m; };
  g = optGroup('beard-moustache'); mous(g, 0.32);
  g = optGroup('beard-goatee'); mous(g, 0.24);
  { const c = hm(new THREE.SphereGeometry(HR * 0.3, 24, 14), g); c.scale.set(1.0, 0.85, 0.75); c.position.set(0, -HR * 0.74, HR * 0.52); }
  g = optGroup('beard-full'); mous(g, 0.28);
  { const b = hm(sph(1.04, Math.PI / 2 - 1.3, 2.6, Math.PI * 0.69, Math.PI * 0.26), g); b.scale.copy(S);
    const c = hm(new THREE.SphereGeometry(HR * 0.42, 24, 14), g); c.scale.set(1.25, 0.8, 0.9); c.position.set(0, -HR * 0.78, HR * 0.5); }
  // glasses (their own colour)
  const glasses = (key, gm, square) => {
    const g = optGroup(key);
    for (const sx of [-1, 1]) {
      const ex = sx * HR * 0.36, ey = HR * 0.08;
      let geo; if (square) { geo = new THREE.TorusGeometry(HR * 0.27, HR * 0.04, 6, 4); geo.rotateZ(Math.PI / 4); geo.scale(1.15, 0.8, 1); } else geo = new THREE.TorusGeometry(HR * 0.25, HR * 0.028, 8, 36);
      const ring = hm(geo, g, gm); ring.position.set(ex, ey, surfZ(ex, ey) + HR * 0.1); ring.rotation.y = sx * 0.3;
      const arm = hm(new THREE.BoxGeometry(HR * 0.03, HR * 0.035, HR * 0.8), g, gm); arm.position.set(sx * HR * 0.92, ey + HR * 0.02, HR * 0.25);
    }
    const br = hm(new THREE.BoxGeometry(HR * 0.22, HR * 0.03, HR * 0.03), g, gm); br.position.set(0, HR * 0.12, surfZ(0, HR * 0.12) + HR * 0.1);
  };
  glasses('glasses-round', mat(C.gull, { roughness: 0.3, metalness: 0.85 }), false);
  glasses('glasses-square', mat('#1e1714', { roughness: 0.35 }), true);
}
const OPT_KEYS = [...KIT.hair.map((s) => 'hair-' + s), ...KIT.beard.map((s) => 'beard-' + s), ...KIT.glasses.map((s) => 'glasses-' + s)];
const OPT_NAT = (k) => k.startsWith('glasses-');

/* ------------------------------------------------ the hands are kit parts too */
for (const H of [FPH, GMH]) {
  H.cloth = KL.cloth; H.cuffM = KL.cuff; H.skin = KL.skin;
  H.g.traverse((o) => {
    if (!o.isMesh) return;
    if (o === H.cuff) return tagK(o, 'cloth', KL.cuff);
    let p = o; let inHand = false; while (p) { if (p === H.hand) inHand = true; p = p.parent; }
    return inHand ? tagK(o, 'skin', KL.skin) : tagK(o, 'cloth', KL.cloth);
  });
}
// the writer's pad cover is in the writer's colour
WPAD.children.forEach((o, i) => { if (o.isMesh) tagK(o, i === 0 ? 'cloth' : 'nat'); });

/* ------------------------------------------------ portrait light for the kit: a warm bounce off the table and a cool rim */
const KIT_FILL = new THREE.PointLight('#ffd2a0', 0, 2.2, 2); scene.add(KIT_FILL);
const KIT_RIM = new THREE.PointLight('#9fb4ff', 0, 2.4, 2); scene.add(KIT_RIM);
function kitLights(a, on) {
  if (on) {
    KIT_FILL.position.copy(a.root.localToWorld(V(0.15, 0.95, 0.75))); KIT_FILL.intensity = 0.9;
    KIT_RIM.position.copy(a.root.localToWorld(V(-0.55, 1.45, -0.45))); KIT_RIM.intensity = 1.6;
  } else { KIT_FILL.intensity = 0; KIT_RIM.intensity = 0; }
}

/* ------------------------------------------------ passes */
function kitMeshes() { const out = []; scene.traverse((o) => { if (o.isMesh && o.visible !== undefined) out.push(o); }); return out; }
function visibleInScene(o) { let p = o; while (p) { if (!p.visible) return false; p = p.parent; } return true; }
// mode 'L': as lit. 'M': flat mask. Returns a canvas copy of the frame.
function kitShot(cam, w, h, mode, opt = null, extraHide = []) {
  const saved = [];
  for (const k of OPT_KEYS) { saved.push([OPT[k], 'visible', OPT[k].visible]); OPT[k].visible = (mode === 'O' && k === opt); }
  for (const o of extraHide) { saved.push([o, 'visible', o.visible]); o.visible = false; }
  const all = kitMeshes();
  for (const o of all) {
    if (!visibleInScene(o)) continue;
    if (mode === 'M') {
      saved.push([o, 'material', o.material]);
      if (o.material === DEPTH_ONLY) continue;
      if (o.material && o.material.isShadowMaterial) { saved.push([o, 'visible', o.visible]); o.visible = false; continue; }
      o.material = KM[MASK_OF[o.userData.kit] || 'nat'];
      if (o.userData.kit === 'opt' && o.material) o.material = KM.nat;
    } else if (mode === 'O') {
      const inOpt = o.userData.kit === 'opt';
      if (!inOpt && o.material !== DEPTH_ONLY && !(o.material && o.material.isShadowMaterial)) { saved.push([o, 'material', o.material]); o.material = DEPTH_ONLY; }
      if (o.material && o.material.isShadowMaterial) { saved.push([o, 'visible', o.visible]); o.visible = false; }
    }
  }
  const src = renderTo(cam, w, h, { clear: true, fog: false });
  const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(src, 0, 0);
  for (let i = saved.length - 1; i >= 0; i--) { const [o, k, v] = saved[i]; o[k] = v; }
  return c;
}
const toURL = (c, type = 'image/webp', q = 0.84) => c.toDataURL(type, q);
function strip(frames) { const w = frames[0].width, h = frames[0].height; const s = document.createElement('canvas'); s.width = w * frames.length; s.height = h; const g = s.getContext('2d'); frames.forEach((f, i) => g.drawImage(f, i * w, 0)); return s; }
function cropAll(frames, [x, y, w, h]) { return frames.map((f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(f, x, y, w, h, 0, 0, w, h); return c; }); }

/* ------------------------------------------------ the kit renders */
// one emotion of the generic person: base, mask and every option, as data URLs
TB.kitBust = (face, q = 0.84) => {
  const a = GEN; placeAvatar(a, 0);
  const cam = bustCamera(a); poseBust('gen', face, cam);
  showOnly([a.root]);
  const s = Math.round(T3.bust.px * RES); kitLights(a, true);
  try {
    const out = { base: toURL(kitShot(cam, s, s, 'L'), 'image/webp', q), mask: toURL(kitShot(cam, s, s, 'M'), 'image/png'), opts: {} };
    for (const k of OPT_KEYS) out.opts[k] = toURL(kitShot(cam, s, s, 'O', k), 'image/webp', q);
    return out;
  } finally { kitLights(a, false); }
};
// you, writing: six frames per layer, as strips
TB.kitWrite = (q = 0.78) => {
  const W = Math.round(T3.write.w * RES), H = Math.round(T3.write.h * RES);
  const L = [], M = [], O = Object.fromEntries(OPT_KEYS.map((k) => [k, []]));
  for (let f = 0; f < T3.write.frames; f++) {
    const a = poseWriter('gen', f); showOnly([a.root, WPAD, WPAGE.m, WPENCIL]);
    const cam = writeCamera(a); kitLights(a, true); KIT_FILL.intensity = 0.6;
    L.push(kitShot(cam, W, H, 'L')); M.push(kitShot(cam, W, H, 'M'));
    for (const k of OPT_KEYS) O[k].push(kitShot(cam, W, H, 'O', k));
    kitLights(a, false);
  }
  const out = { base: toURL(strip(L), 'image/webp', q), mask: toURL(strip(M), 'image/png'), opts: {} };
  for (const k of OPT_KEYS) out.opts[k] = toURL(strip(O[k]), 'image/webp', q);
  return out;
};
// your hand tossing the slip: one strip, base and mask, cropped to the union of every frame
TB.kitPost = (q = 0.8) => {
  dressHand(FPH, 'gen'); const [w, h] = T3.size; const RW = Math.round(w * RES), RH = Math.round(h * RES); const cam = tableCamera();
  const L = [], M = [];
  withDepthBox(() => {
    FILL.intensity = 1.4;
    for (let f = 0; f < POST.frames; f++) {
      posePost(f / (POST.frames - 1)); showOnly([FPH.g, FSLIP, box, CATCH]);
      L.push(kitShot(cam, RW, RH, 'L')); M.push(kitShot(cam, RW, RH, 'M'));
    }
    FILL.intensity = 0;
  });
  let u = null; for (const c of L) { const b = alphaBox(c); if (b) u = u ? [Math.min(u[0], b[0]), Math.min(u[1], b[1]), Math.max(u[2], b[2]), Math.max(u[3], b[3])] : b; }
  // the crop in layout pixels (even, padded), then the same crop in render pixels
  const x0 = Math.max(0, Math.floor(u[0] / RES) - 4), y0 = Math.max(0, Math.floor(u[1] / RES) - 4);
  const x1 = Math.min(w, Math.ceil(u[2] / RES) + 5), y1 = Math.min(h, Math.ceil(u[3] / RES) + 5);
  TB.postCrop = [x0, y0, x1 - x0, y1 - y0];
  const rc = [Math.round(x0 * RES), Math.round(y0 * RES), Math.round((x1 - x0) * RES), Math.round((y1 - y0) * RES)];
  return { base: toURL(strip(cropAll(L, rc)), 'image/webp', q), mask: toURL(strip(cropAll(M, rc)), 'image/png') };
};
// the Chair's hand on the score card
TB.kitHand = (q = 0.82) => {
  const tip = poseGM('gen'); showOnly([GMH.g, GPEN]); PIC.intensity = TB.picLux;
  const nh = nearBase().nh; const HW = Math.round(NEAR_W * HAND_IMG.scale), HH = Math.round(nh * HAND_IMG.scale);
  const [tx, ty] = toPx(nearCamera(), tip, NEAR_W, nh);
  const cam = nearCamera([tx - HAND_IMG.tip[0] * NEAR_W * HAND_IMG.scale, ty - HAND_IMG.tip[1] * nh * HAND_IMG.scale, NEAR_W * HAND_IMG.scale, nh * HAND_IMG.scale]);
  const RW = Math.round(HW * RES * 0.75), RH = Math.round(HH * RES * 0.75);   // already 2x the close-up; 1.125x more is plenty
  // renderOffset keeps the view offset (kitShot's renderTo would reset the aspect)
  const one = (mode) => {
    const saved = [];
    if (mode === 'M') for (const o of kitMeshes()) { if (!visibleInScene(o)) continue; saved.push([o, o.material]); o.material = KM[MASK_OF[o.userData.kit] || 'nat']; }
    const src = renderOffset(cam, RW, RH, { clear: true });
    const c = document.createElement('canvas'); c.width = RW; c.height = RH; c.getContext('2d').drawImage(src, 0, 0);
    for (const [o, m] of saved) o.material = m; return c;
  };
  try { return { base: toURL(one('L'), 'image/webp', q), mask: toURL(one('M'), 'image/png') }; } finally { PIC.intensity = 0; }
};

/* ------------------------------------------------ a more detailed room */
{
  // wallpaper: a quiet lozenge damask over the lamp's warm glow, original pattern
  const gc = document.createElement('canvas'); gc.width = 2048; gc.height = 1024; const gg = gc.getContext('2d');
  const vg = gg.createLinearGradient(0, 0, 0, 1024); vg.addColorStop(0, '#0d0806'); vg.addColorStop(0.42, '#2c1b10'); vg.addColorStop(1, '#1d120b');
  gg.fillStyle = vg; gg.fillRect(0, 0, 2048, 1024);
  for (let y = 0; y < 1024; y += 64) for (let x = (y / 64) % 2 ? 32 : 0; x < 2048; x += 64) {
    gg.fillStyle = 'rgba(214,170,110,0.05)'; gg.beginPath(); gg.moveTo(x, y + 4); gg.lineTo(x + 18, y + 32); gg.lineTo(x, y + 60); gg.lineTo(x - 18, y + 32); gg.closePath(); gg.fill();
    gg.strokeStyle = 'rgba(0,0,0,0.12)'; gg.lineWidth = 2; gg.stroke();
    gg.fillStyle = 'rgba(214,170,110,0.07)'; gg.beginPath(); gg.arc(x + 32, y + 32, 3, 0, TAU); gg.fill();
  }
  const rg = gg.createRadialGradient(0, 0, 20, 0, 0, 600); rg.addColorStop(0, 'rgba(160,104,52,0.78)'); rg.addColorStop(0.5, 'rgba(112,70,34,0.3)'); rg.addColorStop(1, 'rgba(80,48,24,0)');
  gg.save(); gg.translate(1024, 500); gg.scale(1.7, 1); gg.fillStyle = rg; gg.fillRect(-800, -520, 1600, 1040); gg.restore();
  const wallTex = new THREE.CanvasTexture(gc); wallTex.colorSpace = THREE.SRGBColorSpace; wallTex.anisotropy = 8;
  const wall = room.children[0]; wall.material.emissiveMap = wallTex; wall.material.needsUpdate = true;
  // raised wainscot panels with a lit top edge, a chair rail and a crown moulding
  const panelM = mat('#3a2416', { roughness: 0.55, emissive: '#2c180c', emissiveIntensity: 1 });
  const edgeM = mat('#5a3a22', { roughness: 0.45, emissive: '#3e2412', emissiveIntensity: 1 });
  for (let i = 0; i < 64; i++) {
    const az = i / 64 * TAU; const p = mesh(new THREE.BoxGeometry(0.28, 0.62, 0.02), panelM, { cast: false });
    p.position.set(3.53 * Math.sin(az), 0.48, -3.53 * Math.cos(az)); p.lookAt(0, 0.48, 0); room.add(p);
    const t = mesh(new THREE.BoxGeometry(0.29, 0.012, 0.03), edgeM, { cast: false }); t.position.set(3.52 * Math.sin(az), 0.795, -3.52 * Math.cos(az)); t.lookAt(0, 0.795, 0); room.add(t);
  }
  const crown = mesh(new THREE.TorusGeometry(3.56, 0.05, 10, 200), mat('#4a2e1a', { roughness: 0.5, emissive: '#2a170b', emissiveIntensity: 1 }), { cast: false });
  crown.rotation.x = Math.PI / 2; crown.position.y = 3.12; room.add(crown);
  // two framed paintings (abstract fjord evenings, drawn here) and two brass sconces
  function painting(seed) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 384; const g = c.getContext('2d'); const r = mulberry32(seed);
    const sky = g.createLinearGradient(0, 0, 0, 384); sky.addColorStop(0, '#2a3a5a'); sky.addColorStop(0.55, '#c88a4a'); sky.addColorStop(1, '#3a2a22');
    g.fillStyle = sky; g.fillRect(0, 0, 512, 384);
    for (let l = 0; l < 4; l++) { g.fillStyle = ['#2a2a3a', '#23263a', '#1c1e2c', '#141622'][l]; g.beginPath(); g.moveTo(0, 384);
      for (let x = 0; x <= 512; x += 16) g.lineTo(x, 170 + l * 40 + Math.sin(x * 0.01 + seed + l) * (40 - l * 6) + r() * 6); g.lineTo(512, 384); g.closePath(); g.fill(); }
    g.fillStyle = 'rgba(240,200,140,0.6)'; g.beginPath(); g.arc(150 + r() * 200, 150, 18, 0, TAU); g.fill();
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,240,220' : '0,0,0'},${r() * 0.05})`; g.fillRect(r() * 512, r() * 384, 2, 2); }   // brush texture
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  const frameM = mat('#5a3a1e', { roughness: 0.4, metalness: 0.3, emissive: '#2a170b', emissiveIntensity: 0.8 });
  for (const [deg, seed, w, h] of [[16, 3, 0.62, 0.46], [42, 9, 0.5, 0.62]]) {
    const az = deg * Math.PI / 180; const g = new THREE.Group(); room.add(g);
    g.position.set(3.45 * Math.sin(az), 1.95, -3.45 * Math.cos(az)); g.lookAt(0, 1.95, 0);
    const art = mesh(new THREE.PlaneGeometry(w, h), mat('#ffffff', { map: painting(seed), roughness: 0.8, emissive: '#ffffff', emissiveMap: painting(seed), emissiveIntensity: 0.32 }), { cast: false }); art.position.z = 0.018; g.add(art);
    for (const sy of [-1, 1]) { const b = mesh(new THREE.BoxGeometry(w + 0.07, 0.035, 0.04), frameM, { cast: false }); b.position.set(0, sy * (h / 2 + 0.017), 0.02); g.add(b); }
    for (const sx of [-1, 1]) { const b = mesh(new THREE.BoxGeometry(0.035, h + 0.035, 0.04), frameM, { cast: false }); b.position.set(sx * (w / 2 + 0.017), 0, 0.02); g.add(b); }
  }
  for (const deg of [-52, 64]) {
    const az = deg * Math.PI / 180; const g = new THREE.Group(); room.add(g);
    g.position.set(3.5 * Math.sin(az), 1.7, -3.5 * Math.cos(az)); g.lookAt(0, 1.7, 0);
    const plate = mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.012, 24), goldM, { cast: false }); plate.rotation.x = Math.PI / 2; g.add(plate);
    const arm = mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 8), goldM, { cast: false }); arm.rotation.x = Math.PI / 2; arm.position.z = 0.08; g.add(arm);
    const shade = mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.1, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#f3d58e', emissive: '#e0a850', emissiveIntensity: 1.6, side: THREE.DoubleSide }), { cast: false }); shade.position.set(0, 0.06, 0.16); g.add(shade);
    const glow = new THREE.PointLight('#ffc27a', 0.9, 1.2, 2); glow.position.set(0, 0.06, 0.2); g.add(glow);
  }
  // the table: a lighter inlay ring and a brass line inside the rim
  const inlay = mesh(new THREE.RingGeometry(TABLE_R - 0.085, TABLE_R - 0.07, 128), mat('#a07a4a', { roughness: 0.4 }), { cast: false });
  inlay.rotation.x = -Math.PI / 2; inlay.position.y = TABLE_Y + 0.0008; scene.add(inlay); TABLE_PARTS.push(inlay);
  const brass = mesh(new THREE.RingGeometry(TABLE_R - 0.05, TABLE_R - 0.046, 128), goldM, { cast: false });
  brass.rotation.x = -Math.PI / 2; brass.position.y = TABLE_Y + 0.0009; scene.add(brass); TABLE_PARTS.push(brass);
}

/* ------------------------------------------------ back, front and the board at RES */
const _enc = encode;
TB.back = (q = 0.82) => {
  showOnly([floor, room], { lampMeshes: true });
  const [w, h] = T3.size; const cam = tableCamera();
  return _enc(renderTo(cam, w * RES, h * RES, { clear: false, fog: true }), w * RES, h * RES, q);
};
TB.backBoard = (q = 0.82) => {
  showOnly([floor, room, tavle], { lampMeshes: true }); PIC.intensity = TB.picLux;
  const [w, h] = T3.size; const cam = tableCamera();
  try { return _enc(renderTo(cam, w * RES, h * RES, { clear: false, fog: true }), w * RES, h * RES, q); } finally { PIC.intensity = 0; }
};
TB.front = (q = 0.84) => {
  lid.rotation.x = 0; box.position.set(0, TABLE_Y, 0); box.rotation.set(0, 0, 0);
  showOnly([...TABLE_PARTS, box]);
  const [w, h] = T3.size; const cam = tableCamera();
  return _enc(renderTo(cam, w * RES, h * RES, { clear: true, fog: true }), w * RES, h * RES, q);
};
TB.near = (q = 0.86) => {
  showOnly([floor, room, tavle], { lampMeshes: true }); PIC.intensity = TB.picLux;
  const nh = nearBase().nh; const cam = nearCamera();
  try { return _enc(renderOffset(cam, NEAR_W * RES, nh * RES, { clear: false }), NEAR_W * RES, nh * RES, q); } finally { PIC.intensity = 0; }
};
const _layout = TB.layout;
TB.layout = () => ({ ..._layout(), res: RES, bustPx: T3.bust.px, kit: { faces: FACES, hair: KIT.hair, beard: KIT.beard, glasses: KIT.glasses } });
TB.KIT = KIT;
