/* Tampen brenner — the same room seen through a thermal camera. It is lit as a plain greyscale in which brightness
   stands for warmth: the walls, floor and wainscot sit at room temperature (dark greys), the table top is a step
   warmer where the lamp has been shining on it, and the lamp, its bulb and the two sconces are the only hot things.
   Every picture is then gradient-mapped on its way into the encoder through the look's own ramp, from the cold page
   navy through the cold card and its blue edge to violet, magenta, orange, yellow and white-hot, with a slight blur,
   because a thermal sensor sees no fine detail. The board's card stays cold, so the Lab's ice-white names and tally
   marks read on it. The cast's faces are composited by the Lab on top and keep their colour (house rule). */
{
  const P = LOOK.palette, O = LOOK.own;
  C.natt = '#101010';
  LK.wallGlow('#8c8c8c', 0.7, 'grayscale(1) brightness(1.3)');
  LK.tint(LK.wall().material, '#7a7a7a');
  LK.tint(LK.panel().material, '#6a6a6a', '#2a2a2a', 1);
  LK.tint(LK.rail().material, '#8a8a8a', '#363636', 1);
  LK.wainscot('#6c6c6c', '#2c2c2c', '#9a9a9a', '#3c3c3c');
  LK.tint(LK.crown().material, '#8a8a8a', '#363636', 1);
  LK.paintingsTo('#5a5a5a', '#3e3e3e', 0);             // pictures at room temperature: nothing shows in heat
  LK.sconcesTo('#ffffff', 0.9, 2.2);                   // the sconces' shades run hot
  floor.material.color.set('#4a4a4a');
  LK.wood('grayscale(1) brightness(0.9) contrast(0.7)', '#8a8a8a'); // grain barely there: wood reads as one temperature
  tableTop.material[0].color.set('#4a4a4a'); tableTop.material[2].color.set('#333333');
  rim.material.color.set('#4a4a4a'); pedestal.material.color.set('#2a2a2a'); foot.material.color.set('#2a2a2a');
  for (const part of TABLE_PARTS) if (part.geometry && part.geometry.type === 'RingGeometry' && part.material !== goldM) part.material.color.set('#3a3a3a');
  LK.lamp({ key: '#ffffff', lux: 12.5, glow: '#ffffff', shade: '#ffffff', bulbColor: '#ffffff' });
  hemi.color.set('#ffffff'); hemi.groundColor.set('#505050'); hemi.intensity = 1.25;
  bounce.color.set('#ffffff'); bounce.intensity = 0.9;
  asurRim.color.set('#ffffff'); asurRim.intensity = 0.2;
  PIC.color.set('#ffffff'); FILL.color.set('#ffffff');
  LK.board('#2e2e2e', '#444444', '#262626');

  // the ramp: [luminance, colour], every colour but the darkest from the look's tokens
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const RAMP = [[0, hex('#05081a')], [0.22, hex(P.papir)], [0.42, hex(O.kort)], [0.56, hex(O.kortKant)],
    [0.66, hex(O.fiolett)], [0.76, hex(O.magenta)], [0.85, hex(O.oransje)], [0.93, hex(O.gul)], [1, hex(O.hvitglod)]];
  const LUT = new Uint8ClampedArray(256 * 3);
  for (let v = 0; v < 256; v++) {
    const t = v / 255; let k = 1; while (k < RAMP.length - 1 && RAMP[k][0] < t) k++;
    const [t0, c0] = RAMP[k - 1], [t1, c1] = RAMP[k]; const f = Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
    for (let ch = 0; ch < 3; ch++) LUT[v * 3 + ch] = c0[ch] + (c1[ch] - c0[ch]) * f;
  }
  const blit = OG.drawImage.bind(OG);
  OG.drawImage = (src, x, y, w, h) => {
    OG.filter = 'blur(1.2px)'; blit(src, x, y, w, h); OG.filter = 'none';
    const img = OG.getImageData(0, 0, OUT.width, OUT.height); const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const v = Math.round(0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]);
      d[i] = LUT[v * 3]; d[i + 1] = LUT[v * 3 + 1]; d[i + 2] = LUT[v * 3 + 2];
    }
    OG.putImageData(img, 0, 0);
  };
}
