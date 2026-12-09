/* Rosetrykk — a folk-art riso poster. The room is lit flat and high-key, so that look-rosetrykk.css can print
   it in two inks (pink and federal blue) with a full range of tones: pale walls, a mid-tone table, the dark kept
   to edges and outlines. The colours chosen here only matter as values; the print takes them to two inks. */
{
  const P = LOOK.palette, O = LOOK.own;
  C.natt = '#3a3f52';                                   // the dark beyond the light: a mid value, not black
  LK.wallGlow('#f2e6d6', 1.15, 'grayscale(1) brightness(1.6)');   // a pale papered wall
  LK.tint(LK.wall().material, '#8a8478');
  LK.tint(LK.panel().material, '#9a8f7e', '#4a4438', 1);
  LK.tint(LK.rail().material, '#c9bca6', '#5a5244', 1);
  LK.wainscot('#a89a84', '#5a5040', '#e0d4bf', '#6a604e');      // light painted panels
  LK.tint(LK.crown().material, '#d8ccb6', '#5a5244', 1);
  LK.paintingsTo('#3a3f52', '#ffffff', 0.55);          // dark frames: the print's strongest blacks
  LK.sconcesTo('#ffffff', 0.6, 0.6);
  floor.material.color.set('#6a6458');
  // the table: the grain kept for texture, lifted to a mid value
  LK.wood('grayscale(1) brightness(1.35) contrast(1.15)', '#d2c4ac');
  tableTop.material[0].color.set('#8a7c66'); tableTop.material[2].color.set('#6a5e4c');
  rim.material.color.set('#9a8c74'); pedestal.material.color.set('#5a5040'); foot.material.color.set('#5a5040');
  for (const part of TABLE_PARTS) if (part.geometry && part.geometry.type === 'RingGeometry' && part.material !== goldM) part.material.color.set('#3a3f52');
  // flat light: the pendant softened, the room filled from everywhere
  LK.lamp({ key: '#ffffff', lux: 9, glow: '#fff4e0', shade: '#f0e0c0', bulbColor: '#ffffff' });
  hemi.color.set('#ffffff'); hemi.groundColor.set('#9a948a'); hemi.intensity = 1.5;
  bounce.color.set('#ffffff'); bounce.intensity = 1.8;
  asurRim.color.set('#ffffff'); asurRim.intensity = 0.6;
  PIC.color.set('#ffffff'); FILL.color.set('#ffffff');
  LK.board('#3a3f52', '#5a5f72', P.papirLys);
}
