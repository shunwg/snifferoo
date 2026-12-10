/* Kryssord — a crossword turned inside out. The room is newsprint: pale warm walls, print-black edges, high-key
   light like Høylytt's so the paper reads as paper. The table top is the puzzle page itself: a 15 × 15 grid of
   white answer squares, black squares and pale-yellow clue cells, drawn here on a canvas from the look's own
   tokens (rute, gitter, ledetekst) and laid on the round top where the oak's grain was. No letters: from a chair
   the grid is the sign, and the word belongs to the screen. */
{
  const P = LOOK.palette, O = LOOK.own;
  C.natt = '#3c3a36';                                   // the dark beyond the light: a warm mid value, not black
  LK.wallGlow('#f7f5ee', 1.2, 'grayscale(1) brightness(1.65)');
  LK.tint(LK.wall().material, '#8e8a80');
  LK.tint(LK.panel().material, '#9d998e', '#4a4740', 1);
  LK.tint(LK.rail().material, '#d2cec2', '#58554c', 1);
  LK.wainscot('#b2aea2', '#58554c', '#e8e5dc', '#6a675e');
  LK.tint(LK.crown().material, '#dcd8cc', '#58554c', 1);
  LK.paintingsTo(O.gitter, '#ffffff', 0.6);             // print-black frames: the strongest darks in the room
  LK.sconcesTo('#ffffff', 0.6, 0.6);
  floor.material.color.set('#6e6a60');

  // the puzzle page: a symmetric grid, black squares placed by a fixed seed so every render is the same
  {
    const N = 15, S = 1024, cell = S / N, line = Math.max(3, Math.round(cell * 0.07));
    const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
    let seed = 1912;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const kind = [];
    for (let r = 0; r < N; r++) { kind.push([]); for (let k = 0; k < N; k++) kind[r].push('rute'); }
    for (let r = 0; r < N; r++) for (let k = 0; k < N; k++) {
      if (kind[r][k] !== 'rute') continue;
      const v = rnd();
      const t = v < 0.13 ? 'gitter' : v < 0.22 ? 'ledetekst' : 'rute';
      kind[r][k] = t; kind[N - 1 - r][N - 1 - k] = t;   // rotational symmetry, as a constructed grid has
    }
    for (let r = 0; r < N; r++) for (let k = 0; k < N; k++) {
      g.fillStyle = kind[r][k] === 'gitter' ? O.gitter : kind[r][k] === 'ledetekst' ? O.ledetekst : O.rute;
      g.fillRect(k * cell, r * cell, cell, cell);
      if (kind[r][k] === 'ledetekst') {                 // the clue cell's small arrow, pointing at its answer
        g.fillStyle = O.gitter; g.beginPath();
        const x = (k + 1) * cell - line * 0.5, y = (r + 0.5) * cell;
        g.moveTo(x - cell * 0.16, y - cell * 0.13); g.lineTo(x, y); g.lineTo(x - cell * 0.16, y + cell * 0.13); g.fill();
      }
    }
    g.fillStyle = O.gitter;
    for (let i = 0; i <= N; i++) { const p = Math.round(i * cell - line / 2); g.fillRect(p, 0, line, S); g.fillRect(0, p, S, line); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    woodMat.map = t; woodMat.color.set('#ffffff'); woodMat.roughness = 0.85; woodMat.needsUpdate = true;
  }
  tableTop.material[0].color.set(O.gitter); tableTop.material[2].color.set(O.gitter);
  rim.material.color.set('#2a2926'); pedestal.material.color.set('#2a2926'); foot.material.color.set('#2a2926');
  for (const part of TABLE_PARTS) if (part.geometry && part.geometry.type === 'RingGeometry' && part.material !== goldM) part.material.color.set(O.gitter);
  LK.lamp({ key: '#ffffff', lux: 8.5, glow: '#fffbea', shade: '#f4f0e2', bulbColor: '#ffffff' });
  hemi.color.set('#ffffff'); hemi.groundColor.set('#9c988c'); hemi.intensity = 1.55;
  bounce.color.set('#ffffff'); bounce.intensity = 1.8;
  asurRim.color.set('#ffffff'); asurRim.intensity = 0.5;
  PIC.color.set('#ffffff'); FILL.color.set('#ffffff');
  LK.board(O.gitter, '#3c3a36', P.papirLys);
}
