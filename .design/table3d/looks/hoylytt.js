/* Høylytt — the phone you can read from across the room. The room is lit flat and high-key, like Rosetrykk's,
   because look-hoylytt.css prints it as a duotone in the phase's colour (grayscale, then multiplied into the
   field): yellow while people write, blue while they vote, signal red on the board. Only values matter here;
   the colour comes from the field. The dark is kept to edges so the print stays light and legible. */
{
  const P = LOOK.palette;
  C.natt = '#4a4a4a';                                   // the dark beyond the light: a mid value, not black
  LK.wallGlow('#f4f4f4', 1.2, 'grayscale(1) brightness(1.7)');
  LK.tint(LK.wall().material, '#8c8c8c');
  LK.tint(LK.panel().material, '#9c9c9c', '#4a4a4a', 1);
  LK.tint(LK.rail().material, '#cfcfcf', '#5a5a5a', 1);
  LK.wainscot('#b0b0b0', '#585858', '#e6e6e6', '#6a6a6a');
  LK.tint(LK.crown().material, '#dadada', '#5a5a5a', 1);
  LK.paintingsTo('#2a2a2a', '#ffffff', 0.6);
  LK.sconcesTo('#ffffff', 0.6, 0.6);
  floor.material.color.set('#6c6c6c');
  LK.wood('grayscale(1) brightness(1.45) contrast(1.1)', '#d8d8d8');
  tableTop.material[0].color.set('#8c8c8c'); tableTop.material[2].color.set('#6a6a6a');
  rim.material.color.set('#9a9a9a'); pedestal.material.color.set('#545454'); foot.material.color.set('#545454');
  for (const part of TABLE_PARTS) if (part.geometry && part.geometry.type === 'RingGeometry' && part.material !== goldM) part.material.color.set('#2a2a2a');
  LK.lamp({ key: '#ffffff', lux: 9, glow: '#ffffff', shade: '#f0f0f0', bulbColor: '#ffffff' });
  hemi.color.set('#ffffff'); hemi.groundColor.set('#9a9a9a'); hemi.intensity = 1.6;
  bounce.color.set('#ffffff'); bounce.intensity = 1.9;
  asurRim.color.set('#ffffff'); asurRim.intensity = 0.5;
  PIC.color.set('#ffffff'); FILL.color.set('#ffffff');
  LK.board('#2a2a2a', '#4a4a4a', P.papirLys);
}
