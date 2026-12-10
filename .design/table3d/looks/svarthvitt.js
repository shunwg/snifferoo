/* Svart på hvitt — black and white and nothing between. The room is lit as a clean greyscale (the same high-key
   setup as Høylytt, with the darks pulled down a step so shapes survive the threshold), then every picture is
   reduced to two values on its way into the encoder: an ordered (Bayer 4×4) dither, so a grey becomes a pattern
   of black dots on white. Each dither cell is CELL output pixels square, coarse enough to read as a pattern on a
   phone rather than melting into grey. Only black and white leave this file; the cast's faces are composited by
   the Lab on top and keep their colour (house rule), so they are the only colour on screen. */
{
  const P = LOOK.palette;
  C.natt = '#2a2a2a';
  LK.wallGlow('#f4f4f4', 1.1, 'grayscale(1) brightness(1.5)');
  LK.tint(LK.wall().material, '#808080');
  LK.tint(LK.panel().material, '#8a8a8a', '#3a3a3a', 1);
  LK.tint(LK.rail().material, '#cfcfcf', '#4a4a4a', 1);
  LK.wainscot('#a0a0a0', '#404040', '#e6e6e6', '#555555');
  LK.tint(LK.crown().material, '#d6d6d6', '#4a4a4a', 1);
  LK.paintingsTo('#1a1a1a', '#ffffff', 0.6);
  LK.sconcesTo('#ffffff', 0.6, 0.6);
  floor.material.color.set('#5a5a5a');
  LK.wood('grayscale(1) brightness(1.35) contrast(1.25)', '#d0d0d0');
  tableTop.material[0].color.set('#9a9a9a'); tableTop.material[2].color.set('#5a5a5a');
  rim.material.color.set('#8a8a8a'); pedestal.material.color.set('#3a3a3a'); foot.material.color.set('#3a3a3a');
  for (const part of TABLE_PARTS) if (part.geometry && part.geometry.type === 'RingGeometry' && part.material !== goldM) part.material.color.set('#1a1a1a');
  LK.lamp({ key: '#ffffff', lux: 9, glow: '#ffffff', shade: '#f0f0f0', bulbColor: '#ffffff' });
  hemi.color.set('#ffffff'); hemi.groundColor.set('#8a8a8a'); hemi.intensity = 1.5;
  bounce.color.set('#ffffff'); bounce.intensity = 1.7;
  asurRim.color.set('#ffffff'); asurRim.intensity = 0.5;
  PIC.color.set('#ffffff'); FILL.color.set('#ffffff');
  LK.board('#1a1a1a', '#3a3a3a', P.papirLys);

  // 1-bit: threshold every picture against a 4×4 Bayer matrix, one matrix step per CELL × CELL block
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const CELL = 4;
  const LO = 0.24, HI = 0.64;                              // the levels: below LO is ink, above HI is paper
  const INK = parseInt(LOOK.own.svart.slice(1), 16), PAPER = parseInt(LOOK.own.hvitt.slice(1), 16);
  const rgb = (n) => [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  const [ir, ig, ib] = rgb(INK), [pr, pg, pb] = rgb(PAPER);
  const blit = OG.drawImage.bind(OG);
  OG.drawImage = (src, x, y, w, h) => {
    blit(src, x, y, w, h);
    const W = OUT.width, H = OUT.height;
    const img = OG.getImageData(0, 0, W, H); const d = img.data;
    for (let by = 0; by < H; by += CELL) for (let bx = 0; bx < W; bx += CELL) {
      // one cell takes the mean luminance of its pixels, so the pattern stays square at any size
      let sum = 0, n = 0, alpha = 0;
      for (let yy = by; yy < Math.min(by + CELL, H); yy++) for (let xx = bx; xx < Math.min(bx + CELL, W); xx++) {
        const i = (yy * W + xx) * 4; sum += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; alpha += d[i + 3]; n++;
      }
      // levels first: a mid grey room would dither to one flat checker, so the walls are pushed to paper and the
      // floor's shadow to ink, and the pattern is left to the turns of the light in between
      const lum = Math.min(1, Math.max(0, (sum / n / 255 - LO) / (HI - LO)));
      const t = (BAYER[((by / CELL) % 4) * 4 + ((bx / CELL) % 4)] + 0.5) / 16;
      const on = lum > t;
      const a = alpha / n > 8 ? 255 : 0;
      for (let yy = by; yy < Math.min(by + CELL, H); yy++) for (let xx = bx; xx < Math.min(bx + CELL, W); xx++) {
        const i = (yy * W + xx) * 4;
        d[i] = on ? pr : ir; d[i + 1] = on ? pg : ig; d[i + 2] = on ? pb : ib; d[i + 3] = a;
      }
    }
    OG.putImageData(img, 0, 0);
  };
}
