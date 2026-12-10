/* Napp — a boathouse in daylight. Cool, even light from the water side; sea-grey walls and panels, tarred dark
   frames, brass gone soft. The table top is a sea chart, drawn here on a canvas from the look's own tokens: pale
   water, depth contours that darken towards the deep, a scatter of soundings as small dots, and one red-and-white
   float on the surface near the middle. No text: from a chair the chart is the sign, and the word belongs to the
   screen. Faces stay in natural colour (house rule). */
{
  const P = LOOK.palette, O = LOOK.own;
  const FLOAT_TURN = -Math.PI / 2;
  C.natt = '#2d3c46';                                   // the dark beyond the light: cold slate, not black
  LK.wallGlow('#dde9ec', 1.05, 'grayscale(1) brightness(1.5)');
  LK.tint(LK.wall().material, '#7d9198');
  LK.tint(LK.panel().material, '#5f7880', '#233740', 1);
  LK.tint(LK.rail().material, '#a9bcc1', '#3a4d55', 1);
  LK.wainscot('#6c858d', '#2a3e46', '#9fb3b9', '#3f535b');
  LK.tint(LK.crown().material, '#b9c9cd', '#3f535b', 1);
  LK.paintingsTo(P.blekk, '#cfe2e7', 0.5);              // tarred frames round pale water
  LK.sconcesTo('#e9f3f5', 0.5, 0.5);
  floor.material.color.set('#4e5d63');

  // the sea chart: contour bands from shallow to deep, soundings, one float. A fixed seed, so every render matches.
  {
    const S = 1024; const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
    let seed = 7417;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    // depth field: a few soft basins, so the contours wander like a real fjord bottom
    const basins = Array.from({ length: 6 }, () => ({ x: rnd() * S, y: rnd() * S, r: 180 + rnd() * 320, d: 0.5 + rnd() * 0.7 }));
    const depth = (x, y) => basins.reduce((a, b) => a + b.d * Math.exp(-((x - b.x) ** 2 + (y - b.y) ** 2) / (b.r * b.r)), 0);
    const bands = [P.papirLys, P.papir, O.vann, P.papirLinje, P.gullLys];   // shallow → deep, all from the look's own water
    const img = g.createImageData(S, S), step = 0.32;
    const rgb = bands.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
    const ink = [1, 3, 5].map((i) => parseInt(O.overflate.slice(i, i + 2), 16));
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const v = depth(x, y) / step, k = Math.min(bands.length - 1, Math.floor(v)), f = v - Math.floor(v);
      const line = (f < 0.035 || f > 0.965) && v > 0.5;               // the contour itself, a thin line at each step
      const col = line ? ink : rgb[k];
      const o = (y * S + x) * 4; img.data[o] = col[0]; img.data[o + 1] = col[1]; img.data[o + 2] = col[2]; img.data[o + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    g.fillStyle = O.overflate;                           // soundings: small dots, denser in the deep
    for (let i = 0; i < 260; i++) {
      const x = rnd() * S, y = rnd() * S;
      if (rnd() < depth(x, y) * 0.9) { g.beginPath(); g.arc(x, y, 3.2, 0, Math.PI * 2); g.fill(); }
    }
    // the float, front left of the ballot box where a chair sees it: red over white, an ink edge, a ripple. The top
    // takes the canvas a quarter turn round, so the float is drawn upright in a frame turned to match.
    const fx = S * 0.3, fy = S * 0.64, fr = 30;
    g.save(); g.translate(fx, fy); g.rotate(FLOAT_TURN);
    g.save(); g.beginPath(); g.ellipse(0, 0, fr, fr * 1.25, 0, 0, Math.PI * 2); g.clip();
    g.fillStyle = O.flottor; g.fillRect(-fr, -fr * 1.3, fr * 2, fr * 1.3);
    g.fillStyle = O.flottorHvit; g.fillRect(-fr, 0, fr * 2, fr * 1.3); g.restore();
    g.lineWidth = 5; g.strokeStyle = P.blekk; g.beginPath(); g.ellipse(0, 0, fr, fr * 1.25, 0, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 3; g.strokeStyle = O.overflate; g.beginPath(); g.ellipse(0, fr * 1.1, fr * 2.1, fr * 0.55, 0, 0, Math.PI * 2); g.stroke();
    g.restore();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    woodMat.map = t; woodMat.color.set('#ffffff'); woodMat.roughness = 0.8; woodMat.needsUpdate = true;
  }
  tableTop.material[0].color.set('#3a4d55'); tableTop.material[2].color.set('#3a4d55');
  rim.material.color.set(P.blekk); pedestal.material.color.set('#24333a'); foot.material.color.set('#24333a');
  for (const part of TABLE_PARTS) if (part.geometry && part.geometry.type === 'RingGeometry' && part.material !== goldM) part.material.color.set(P.blekk);
  LK.lamp({ key: '#eef6ff', lux: 7.2, glow: '#e9f3f5', shade: '#dbe8eb', bulbColor: '#f4faff' });
  hemi.color.set('#e4f1ff'); hemi.groundColor.set('#55686f'); hemi.intensity = 1.35;
  bounce.color.set('#d8ecf2'); bounce.intensity = 1.5;
  asurRim.color.set('#cfe6ee'); asurRim.intensity = 0.6;
  PIC.color.set('#f2f8fb'); FILL.color.set('#e7f2f7');
  LK.board(P.blekk, '#24333a', P.papirLys);
}
