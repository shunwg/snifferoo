/* Helpers for the look re-lights (render-table3d.cjs --look <name>). Runs in the film's module scope after
   assets.js and kit.js, so scene, room, tavle, tableTop, woodMat, the lights and C are all in reach.
   The room: room.children = [wall, panel, rail, 64 × (wainscot panel, lit edge), crown, 2 paintings, 2 sconces];
   the paintings are groups of five (picture + four frame bars), the sconces groups of four (plate, arm, shade, light). */
const LK = {
  /** A canvas texture redrawn through a 2D-canvas filter (grayscale, brightness, sepia…), so a material colour
   *  can then tint it cleanly instead of multiplying into the oak's brown. */
  filtered(tex, filter) {
    const src = tex.image; const c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
    const g = c.getContext('2d'); g.filter = filter; g.drawImage(src, 0, 0);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = tex.anisotropy;
    t.wrapS = tex.wrapS; t.wrapT = tex.wrapT; t.repeat.copy(tex.repeat); return t;
  },
  wall: () => room.children[0], panel: () => room.children[1], rail: () => room.children[2],
  paintings: () => room.children.filter((c) => c.isGroup && c.children.length === 5),
  sconces: () => room.children.filter((c) => c.isGroup && c.children.length === 4),
  crown: () => room.children.filter((c) => c.isMesh && c.geometry.type === 'TorusGeometry')[1],
  /** The 64 raised panels and their lit top edges share two materials. */
  wainscot(panel, panelGlow, edge, edgeGlow) {
    const boxes = room.children.filter((c) => c.isMesh && c.geometry.type === 'BoxGeometry');
    LK.tint(boxes[0].material, panel, panelGlow); LK.tint(boxes[1].material, edge, edgeGlow);
  },
  /** Every mesh under an object. */
  meshes(o) { const out = []; o.traverse((m) => { if (m.isMesh) out.push(m); }); return out; },
  /** Re-colour a material; emissive and its intensity are optional. */
  tint(m, color, emissive, ei) { if (color) m.color.set(color); if (emissive) m.emissive.set(emissive); if (ei !== undefined) m.emissiveIntensity = ei; },
  /** The wall's warm glow, cooled to grey first so `emissive` decides its colour. */
  wallGlow(emissive, intensity = 1, filter = 'grayscale(1) brightness(1.5)') {
    const m = LK.wall().material; m.emissiveMap = LK.filtered(m.emissiveMap, filter); m.emissive.set(emissive); m.emissiveIntensity = intensity; m.needsUpdate = true;
  },
  /** The table top's grain through a filter, then tinted. */
  wood(filter, color) { woodMat.map = LK.filtered(woodMat.map, filter); woodMat.color.set(color); woodMat.needsUpdate = true; },
  /** The board on the wall: [0] back plate, [1..4] frame, [5] card. */
  board(back, frame, card) { tavle.children[0].material.color.set(back); for (let i = 1; i <= 4; i++) tavle.children[i].material.color.set(frame); if (card) tavle.children[5].material.color.set(card); },
  /** The paintings' frames (one shared material) and the pictures' own glow. */
  paintingsTo(frame, artColor, artGlow) {
    for (const g of LK.paintings()) { const [art, ...bars] = g.children; if (artColor) art.material.color.set(artColor); if (artGlow !== undefined) art.material.emissiveIntensity = artGlow; for (const b of bars) LK.tint(b.material, frame, frame, 0.15); }
  },
  /** The two wall sconces: their shades and their lights. */
  sconcesTo(color, lux, shadeGlow) {
    for (const g of LK.sconces()) for (const c of g.children) { if (c.isLight) { c.color.set(color); c.intensity = lux; } else if (c.material && c.material.emissive && c.geometry.type === 'CylinderGeometry' && c.material.side === THREE.DoubleSide) { c.material.emissive.set(color); c.material.emissiveIntensity = shadeGlow; } }
  },
  /** The pendant lamp over the table, and the lights that come from it. */
  lamp({ key, lux, glow, shade, bulbColor }) {
    spot.color.set(key); if (lux !== undefined) spot.intensity = lux; bulbGlow.color.set(glow || key);
    shadeIn.material.emissive.set(shade || key); bulb.material.emissive.set(bulbColor || key);
  },
};
