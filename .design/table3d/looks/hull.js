/* Hull — bare bone plaster round one table of solid oak. «Hel ved», solid wood, is what Norwegian calls an honest
   person, so the one thing in the room left as it is, in its own grain and colour, is the table. Everything else
   is the look's three values: bone walls and wainscot, black fittings (the rail, the frames, the table's foot and rings),
   and where paintings hung, two solid black panels, as unproven as every claim on 11. No hole is drawn here: holes
   belong to a revealed lie on 13, and the room only waits. Faces stay in natural colour (house rule). */
{
  const P = LOOK.palette, O = LOOK.own;
  C.natt = '#2b2824';                                   // the dark beyond the light: warm graphite, not black
  LK.wallGlow('#f3efe6', 1.1, 'grayscale(1) brightness(1.55)');
  LK.tint(LK.wall().material, '#aaa396');
  LK.tint(LK.panel().material, '#a29b8e', '#3c3832', 1);
  LK.tint(LK.rail().material, O.kort, '#151515', 1);
  LK.wainscot('#b5aea1', '#3f3b34', '#ded8cc', '#4c4840');
  LK.tint(LK.crown().material, '#d9d3c7', '#4c4840', 1);
  LK.paintingsTo(O.kort, O.kort, 0);                    // black frames round black panels
  LK.sconcesTo('#fff3df', 0.55, 0.5);
  floor.material.color.set('#57514a');
  LK.wood('saturate(1.08) brightness(1.06)', '#ffffff'); // the oak, in its own grain
  tableTop.material[0].color.set('#7b5631'); tableTop.material[2].color.set('#4e3620');
  rim.material.color.set('#8a6238'); pedestal.material.color.set(O.kort); foot.material.color.set(O.kort);
  for (const part of TABLE_PARTS) if (part.geometry && part.geometry.type === 'RingGeometry' && part.material !== goldM) part.material.color.set(O.kort);
  LK.lamp({ key: '#fff6e8', lux: 7.8, glow: '#fff3df', shade: '#efe9dd', bulbColor: '#fffaf0' });
  hemi.color.set('#fbf6ec'); hemi.groundColor.set('#6b645a'); hemi.intensity = 1.4;
  bounce.color.set('#f4ede0'); bounce.intensity = 1.6;
  asurRim.color.set('#f1eee7'); asurRim.intensity = 0.5;
  PIC.color.set('#fbf7ef'); FILL.color.set('#f6f1e8');
  LK.board(O.kort, '#262626', P.papirLys);
}
