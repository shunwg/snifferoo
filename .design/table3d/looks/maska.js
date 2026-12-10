/* Maska — the room keeps a poker face. Walls, wainscot, table and floor are all greys, lit evenly from the lamp,
   so nothing in the room gives anything away. The cast's faces are composited by the Lab on top and keep their
   natural colour (house rule): in this room they are the only colour, which is the look's point, since a face is
   where a bluff shows. Utslag and Svart på hvitt use the same faces-only-in-colour device; here the greys are
   kept warm and mid-key instead of printed or dithered. */
{
  const P = LOOK.palette;
  C.natt = '#3a3937';                                   // the dark beyond the light: warm graphite
  LK.wallGlow('#ecebe8', 1.05, 'grayscale(1) brightness(1.5)');
  LK.tint(LK.wall().material, '#8f8d89');
  LK.tint(LK.panel().material, '#9a9894', '#3e3d3a', 1);
  LK.tint(LK.rail().material, '#c9c6c0', '#4e4d4a', 1);
  LK.wainscot('#a9a7a2', '#484744', '#dcd9d3', '#5a5955');
  LK.tint(LK.crown().material, '#d3d0ca', '#4e4d4a', 1);
  LK.paintingsTo('#2c2b29', '#d6d3cd', 0.45);           // dark frames
  for (const g of LK.paintings()) {                     // and the fjord evenings in them drained to grey
    const art = g.children[0].material;
    art.map = LK.filtered(art.map, 'grayscale(1)'); art.emissiveMap = LK.filtered(art.emissiveMap, 'grayscale(1)'); art.needsUpdate = true;
  }
  goldM.color.set('#a5a39f');                           // the brass (sconces, board lamp, table ring) turns to steel
  LK.sconcesTo('#f4f3f0', 0.55, 0.55);
  floor.material.color.set('#5d5c59');
  LK.wood('grayscale(1) brightness(1.3) contrast(1.15)', '#cfccc6');
  tableTop.material[0].color.set('#7d7b77'); tableTop.material[2].color.set('#565552');
  rim.material.color.set('#8a8884'); pedestal.material.color.set('#3c3b39'); foot.material.color.set('#3c3b39');
  for (const part of TABLE_PARTS) if (part.geometry && part.geometry.type === 'RingGeometry' && part.material !== goldM) part.material.color.set('#242322');
  LK.lamp({ key: '#f7f6f3', lux: 8.2, glow: '#f4f3f0', shade: '#e9e7e3', bulbColor: '#fbfaf8' });
  hemi.color.set('#f4f3f0'); hemi.groundColor.set('#7a7874'); hemi.intensity = 1.45;
  bounce.color.set('#efeeeb'); bounce.intensity = 1.6;
  asurRim.color.set('#ecebe8'); asurRim.intensity = 0.5;
  PIC.color.set('#f6f5f2'); FILL.color.set('#f1f0ed');
  LK.board('#2c2b29', '#4a4946', P.papirLys);
  { const card = tavle.userData.card.material;          // the card's red margin rule goes grey with the rest
    card.map = LK.filtered(card.map, 'grayscale(1)'); card.emissiveMap = LK.filtered(card.emissiveMap, 'grayscale(1)'); card.needsUpdate = true; }
}
