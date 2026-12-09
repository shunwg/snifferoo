/* Nattmøte — a lamplit hearing after midnight. One sodium lamp over a steel-grey table; the room falls away
   into blue dark; the sconces are off; the board on the wall is a manila case card under its own lamp. */
{
  const P = LOOK.palette, O = LOOK.own;
  C.natt = '#05080d';                                   // background and fog: blue-black, a step under papir
  LK.wallGlow('#3d5378', 0.62);                          // the wall's glow, cooled to blue
  LK.tint(LK.wall().material, '#0b1119');
  LK.tint(LK.panel().material, '#0e141c', '#0b1118', 1);
  LK.tint(LK.rail().material, '#2b3644', '#141b25', 1);
  LK.wainscot('#141b25', '#0c121a', '#2a3543', '#151d28');
  LK.tint(LK.crown().material, '#1d2632', '#0c1219', 1);
  LK.paintingsTo('#1e2632', '#7d8ca3', 0.1);            // pictures barely there, frames gone grey
  LK.sconcesTo('#ffb050', 0, 0.15);                      // one lamp only
  floor.material.color.set('#080c12');
  // the table: the oak's grain kept, its colour taken out, then steel-grey
  LK.wood('grayscale(1) brightness(1.05) contrast(1.08)', '#8f9bad');
  tableTop.material[0].color.set('#1a212b'); tableTop.material[2].color.set('#141a22');
  rim.material.color.set('#26303c'); pedestal.material.color.set('#10151c'); foot.material.color.set('#10151c');
  for (const part of TABLE_PARTS) if (part.geometry && part.geometry.type === 'RingGeometry' && part.material !== goldM) part.material.color.set('#5f6d7f');
  // the lamp: sodium amber, a little harder than Protokoll's
  LK.lamp({ key: '#ffbf6e', lux: 22, glow: '#ffa640', shade: '#e08a2a', bulbColor: '#ffc06a' });
  hemi.color.set('#22385a'); hemi.groundColor.set('#020305'); hemi.intensity = 0.42;
  bounce.color.set('#c98238'); bounce.intensity = 1.1;
  asurRim.color.set(P.asur); asurRim.intensity = 1.8;
  PIC.color.set('#ffc070'); FILL.color.set('#ffcf90');
  // the board: a manila case card in a gunmetal frame
  LK.board('#10161e', '#222b37', O.manila);
}
