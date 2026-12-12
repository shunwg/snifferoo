/* Falsk — a rehearsal room. Cream plaster and warm wainscot under an even, warm light; where paintings hung, two
   framed manuscript pages, drawn here on a canvas from the look's own tokens: five-line staves, bar lines, and a
   scatter of notes in engraving black, no text and no colour. The table is the one dark thing in the room: piano
   black, polished, with an ivory ring inside the rim like the edge of a key. Faces stay in natural colour (house rule). */
{
  const P = LOOK.palette, O = LOOK.own;
  C.natt = '#2a241c';                                   // the dark beyond the light: warm umber, not black
  LK.wallGlow('#f6efe0', 1.05, 'grayscale(1) brightness(1.5)');
  LK.tint(LK.wall().material, '#b9ad96');
  LK.tint(LK.panel().material, '#a8997e', '#3e3528', 1);
  LK.tint(LK.rail().material, '#d9ccb2', '#4a3f30', 1);
  LK.wainscot('#b5a68a', '#43392b', '#e2d6bd', '#4f4434');
  LK.tint(LK.crown().material, '#e4d9c2', '#4f4434', 1);
  LK.sconcesTo('#fff1d6', 0.55, 0.6);
  floor.material.color.set('#6b5842');

  // two manuscript pages, one per frame, drawn at the frame's own proportions. A fixed seed, so every render matches.
  let seed = 2917;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const page = (W, H) => {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    g.fillStyle = P.papirLys; g.fillRect(0, 0, W, H);
    const m = W * 0.09, sp = H * 0.018, gap = sp * 9;   // margin, line spacing, staff to staff
    g.lineCap = 'round';
    for (let top = H * 0.12; top + sp * 4 < H * 0.92; top += gap) {
      g.strokeStyle = O.linje; g.lineWidth = Math.max(1, sp * 0.14);
      for (let l = 0; l < 5; l++) { g.beginPath(); g.moveTo(m, top + l * sp); g.lineTo(W - m, top + l * sp); g.stroke(); }
      g.strokeStyle = O.note; g.lineWidth = Math.max(1.5, sp * 0.18);
      const bars = 3 + Math.floor(rnd() * 2), bw = (W - 2 * m) / bars;
      for (let b = 0; b <= bars; b++) { g.beginPath(); g.moveTo(m + b * bw, top); g.lineTo(m + b * bw, top + sp * 4); g.stroke(); }
      for (let b = 0; b < bars; b++) {
        const n = 2 + Math.floor(rnd() * 3);
        for (let k = 0; k < n; k++) {
          const x = m + b * bw + bw * (k + 0.7) / (n + 0.4);
          const step = Math.floor(rnd() * 9) - 1;              // a position from just above the staff to just below it
          const y = top + sp * 4 - step * sp / 2;
          g.fillStyle = O.note; g.save(); g.translate(x, y); g.rotate(-0.38);
          g.beginPath(); g.ellipse(0, 0, sp * 0.62, sp * 0.44, 0, 0, Math.PI * 2); g.fill(); g.restore();
          const up = step < 4;                                  // below the middle line the stem goes up, as engraved
          g.beginPath(); g.moveTo(x + (up ? sp * 0.55 : -sp * 0.55), y); g.lineTo(x + (up ? sp * 0.55 : -sp * 0.55), y + (up ? -sp * 3.3 : sp * 3.3)); g.stroke();
        }
      }
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  };
  for (const g of LK.paintings()) {
    const [art, ...bars] = g.children; const { width: w, height: h } = art.geometry.parameters;
    const tex = page(Math.round(w * 1600), Math.round(h * 1600));
    art.material.map = tex; art.material.emissiveMap = tex; art.material.emissiveIntensity = 0.18; art.material.color.set('#ffffff'); art.material.needsUpdate = true;
    for (const b of bars) LK.tint(b.material, P.blekk, P.blekk, 0.1);
  }

  // the table: piano black, polished; an ivory ring inside the rim
  woodMat.map = null; woodMat.color.set(P.blekk); woodMat.roughness = 0.16; woodMat.metalness = 0; woodMat.needsUpdate = true;
  tableTop.material[0].color.set(P.blekk); tableTop.material[2].color.set(P.blekk);
  rim.material.color.set('#0f0d0b'); pedestal.material.color.set('#0f0d0b'); foot.material.color.set('#0f0d0b');
  for (const part of TABLE_PARTS) if (part.geometry && part.geometry.type === 'RingGeometry' && part.material !== goldM) part.material.color.set(P.papirLys);
  LK.lamp({ key: '#fff3dc', lux: 7.6, glow: '#fff0d4', shade: '#efe3c8', bulbColor: '#fff8ea' });
  hemi.color.set('#fbf3e3'); hemi.groundColor.set('#6a5a44'); hemi.intensity = 1.35;
  bounce.color.set('#f4e8d2'); bounce.intensity = 1.5;
  asurRim.color.set('#efe6d2'); asurRim.intensity = 0.5;
  PIC.color.set('#fbf5e8'); FILL.color.set('#f6eedd');
  LK.board(P.blekk, '#2a2622', P.papirLys);
}
