/* Sendetid — a 1970s Saturday-night studio. The wall glows signal orange behind a teak panel run; the two
   pictures become teal studio monitors; the sconces turn into hard warm spots; the table is teak with a
   signal-orange ring; the board hangs in a teal frame like the scoreboard on the set. */
{
  const P = LOOK.palette, O = LOOK.own;
  C.natt = '#1a0e08';                                   // the studio beyond the lights: warm brown-black
  LK.wallGlow('#d4561c', 0.72, 'grayscale(1) brightness(1.35)');   // orange backdrop
  LK.tint(LK.wall().material, '#3a1a0c');
  LK.tint(LK.panel().material, '#4a2414', '#2a1208', 1);
  LK.tint(LK.rail().material, '#9a5a2a', '#4a2410', 1);
  LK.wainscot('#5a2e16', '#341808', '#a8682e', '#5a3010');     // teak panels, brass-ish edges
  LK.tint(LK.crown().material, '#8a4a20', '#3a1a08', 1);
  LK.paintingsTo('#2a1810');                            // dark bezels
  for (const g of LK.paintings()) {                      // the pictures become lit teal monitors
    const art = g.children[0].material; art.color.set('#3a9c95'); art.emissive.set('#58d8cc'); art.emissiveIntensity = 0.85;
  }
  LK.sconcesTo('#fff0d0', 1.25, 1.2);                    // hard studio spots
  floor.material.color.set('#24120a');
  // teak: the grain kept and warmed toward red-brown
  LK.wood('sepia(0.5) saturate(1.4) brightness(0.95) contrast(1.1)', '#c8743c');
  tableTop.material[0].color.set('#7a3e1c'); tableTop.material[2].color.set('#5a2c12');
  rim.material.color.set('#8a4a22'); pedestal.material.color.set('#4a2410'); foot.material.color.set('#4a2410');
  for (const part of TABLE_PARTS) if (part.geometry && part.geometry.type === 'RingGeometry' && part.material !== goldM) part.material.color.set(O.signal);
  // the key light: a bright warm studio spot, harder than Protokoll's pendant
  LK.lamp({ key: '#ffe2b0', lux: 26, glow: '#ffc070', shade: '#f0a040', bulbColor: '#fff0c8' });
  hemi.color.set('#6a3a1e'); hemi.groundColor.set('#120804'); hemi.intensity = 0.55;
  bounce.color.set('#ff8a3c'); bounce.intensity = 1.6;
  asurRim.color.set('#4fd0c4'); asurRim.intensity = 1.6;            // teal rim from the monitors
  PIC.color.set('#ffe2b0'); FILL.color.set('#ffd0a0');
  // the board: the set's scoreboard, a teal frame on dark teak
  LK.board('#2a1408', P.segl);
}
