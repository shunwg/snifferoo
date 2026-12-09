/* Hyttekveld — a snowed-in cabin evening at the low table. Pale birch for the table, honey pine on the walls,
   the pendant dimmed, a candle's warmth at the table's heart, and blue hour in the two pictures (the windows'
   stand-ins). The board is a birch-framed card. */
{
  const P = LOOK.palette, O = LOOK.own;
  C.natt = '#0d1420';                                   // the dark beyond the lamp is blue hour, not black
  LK.wallGlow('#c48a52', 0.95, 'grayscale(1) brightness(1.55)');   // honey pine
  LK.tint(LK.wall().material, '#2a1c10');
  LK.tint(LK.panel().material, '#4a3220', '#2c1c10', 1);
  LK.tint(LK.rail().material, '#8a6a44', '#4a3420', 1);
  LK.wainscot('#5a3e26', '#3a2614', '#9a7a52', '#5a4228');      // knotty pine boards
  LK.tint(LK.crown().material, '#7a5a38', '#3a2614', 1);
  LK.paintingsTo('#c9a77c', '#a9c0e6', 0.42);           // birch frames; the pictures turn to blue hour
  LK.sconcesTo('#ffb565', 0.55, 0.9);                    // two small warm lamps on the walls
  floor.material.color.set('#2a1d12');
  // pale birch: the grain lifted and bleached, a cream tint
  LK.wood('grayscale(0.55) sepia(0.35) brightness(1.75) contrast(0.9)', '#f2e4c8');
  tableTop.material[0].color.set('#b89a72'); tableTop.material[2].color.set('#8a6e4c');
  rim.material.color.set('#c9ab82'); pedestal.material.color.set('#a88a62'); foot.material.color.set('#a88a62');
  for (const part of TABLE_PARTS) if (part.geometry && part.geometry.type === 'RingGeometry' && part.material !== goldM) part.material.color.set(O.ull);
  // the pendant dimmed; the candle carries the table
  LK.lamp({ key: '#ffc888', lux: 13, glow: '#ffb060', shade: '#e8a050', bulbColor: '#ffd08a' });
  // a stubby candle beside the urn, parented to the table top so it renders with the front layer
  const cx = 0.27, cz = 0.26, top = 0.025;
  const wax = mesh(new THREE.CylinderGeometry(0.028, 0.03, 0.085, 28), mat('#f4ecdc', { roughness: 0.6, emissive: '#ffb060', emissiveIntensity: 0.12 }));
  wax.position.set(cx, top + 0.0425, cz); tableTop.add(wax);
  const dish = mesh(new THREE.CylinderGeometry(0.05, 0.046, 0.008, 28), goldM); dish.position.set(cx, top + 0.004, cz); tableTop.add(dish);
  const flame = mesh(new THREE.SphereGeometry(0.011, 16, 12), new THREE.MeshStandardMaterial({ color: '#fff1c8', emissive: '#ffc560', emissiveIntensity: 4 }), { cast: false, receive: false });
  flame.scale.set(1, 1.9, 1); flame.position.set(cx, top + 0.085 + 0.02, cz); tableTop.add(flame);
  const candle = new THREE.PointLight('#ff9a3c', 2.6, 2.4, 2); candle.position.set(cx, TABLE_Y + 0.13, cz); scene.add(candle);
  hemi.color.set('#3a4a66'); hemi.groundColor.set('#1a120a'); hemi.intensity = 0.45;
  bounce.color.set('#f0a050'); bounce.intensity = 1.9;
  asurRim.color.set('#9fb8e0'); asurRim.intensity = 0.9;
  PIC.color.set('#ffd29a'); FILL.color.set('#ffd29a');
  LK.board('#3a2818', '#c9a77c');
}
