/* Snakkeboble — the room as a clear-line comic panel. Every surface becomes one flat colour, no texture, no light:
   the walls cream, the wood a colourist's flat brown, the brass a flat yellow, the night beyond a flat blue. Every
   crease gets one ink outline (EdgesGeometry), so the room reads like a drawn panel while the cast, laid over it by
   the CSS, keeps its natural faces. A surface this file does not name keeps the average colour of what it was.
   The hairline trick is Utslag's: WebGL draws lines one pixel wide at render scale, so each picture goes into the
   encoder a few times, offset by a pixel, through a darken blend, which thickens the ink and leaves the flat colour
   as it is. Utslag's own file is untouched. */
{
  const O = LOOK.own;
  C.natt = '#3b4656';                                   // the dark beyond the lamp: a flat night blue, a comic's backdrop
  const want = new Map();
  const put = (m, hex) => { if (m) want.set(m, hex); };
  const WOOD = '#9a5c2c', WOOD_LIGHT = '#c98b52', BRASS = '#e9b43c';
  put(LK.wall().material, '#eadcbd');
  put(LK.panel().material, '#b47445');
  put(LK.rail().material, '#7e4a26');
  put(LK.crown().material, '#cdb88d');
  { const boxes = room.children.filter((c) => c.isMesh && c.geometry.type === 'BoxGeometry'); put(boxes[0]?.material, '#bd7c4b'); put(boxes[1]?.material, '#d89c69'); }
  for (const g of LK.paintings()) { const [art, ...bars] = g.children; put(art.material, '#3e70a9'); for (const b of bars) put(b.material, '#5a3a22'); }
  for (const g of LK.sconces()) for (const c of g.children) if (c.material) put(c.material, BRASS);
  put(floor.material, '#7d5638');
  if (Array.isArray(tableTop.material)) { put(tableTop.material[0], WOOD); put(tableTop.material[2], WOOD); }
  put(woodMat, WOOD_LIGHT);
  put(rim.material, WOOD); put(pedestal.material, WOOD); put(foot.material, WOOD);
  put(goldM, BRASS);
  put(tavle.children[0]?.material, '#5a3a22');
  for (let i = 1; i <= 4; i++) put(tavle.children[i]?.material, WOOD);
  put(tavle.children[5]?.material, '#ffffff');
  // a surface's one flat colour: named above, or its texture averaged, times its colour, cleaned up a little
  const flatColour = (m) => {
    if (want.has(m)) return new THREE.Color(want.get(m));
    const c = new THREE.Color(m.color ? m.color : '#ffffff');
    const img = m.map && m.map.image;
    if (img && img.width) {
      const k = document.createElement('canvas'); k.width = k.height = 1; const g = k.getContext('2d');
      g.drawImage(img, 0, 0, 1, 1); const [r, gg, b] = g.getImageData(0, 0, 1, 1).data;
      c.multiply(new THREE.Color(`rgb(${r},${gg},${b})`));
    }
    const hsl = {}; c.getHSL(hsl);
    c.setHSL(hsl.h, Math.min(1, hsl.s * 1.1), Math.min(0.9, hsl.l * 1.25 + 0.08));
    return c;
  };
  const ink = new THREE.LineBasicMaterial({ color: O.strek, toneMapped: false });
  const flat = new Map();
  const seen = new Set();
  const draw = (root) => root.traverse((m) => {
    if (!m.isMesh || seen.has(m) || !m.geometry) return; seen.add(m);
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    const out = mats.map((src) => {
      if (!flat.has(src)) flat.set(src, new THREE.MeshBasicMaterial({
        color: flatColour(src), toneMapped: false, fog: false, side: src.side, transparent: src.transparent, opacity: src.opacity,
        polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1,
      }));
      return flat.get(src);
    });
    m.material = Array.isArray(m.material) ? out : out[0];
    m.castShadow = false; m.receiveShadow = false;
    if (m.geometry.type === 'TorusGeometry') return;   // a tube's facets would draw as a black band: rails stay unlined
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 24), ink);
    edges.raycast = () => {}; m.add(edges);
  });
  for (const root of [floor, room, tavle, box, lamp, ...TABLE_PARTS]) if (root) draw(root);
  // a flat drawing has no light to speak of
  spot.intensity = 0; hemi.intensity = 0; bounce.intensity = 0; asurRim.intensity = 0;
  // hairline: dilate the ink on the way into the encoder
  const blit = OG.drawImage.bind(OG);
  const r = Math.max(1, Math.round(RES * 0.5));
  const taps = [];
  for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) if ((dx || dy) && dx * dx + dy * dy <= r * r + 0.5) taps.push([dx, dy]);
  OG.drawImage = (src, x, y, w, h) => {
    blit(src, x, y, w, h);
    OG.globalCompositeOperation = 'darken';
    for (const [dx, dy] of taps) blit(src, x + dx, y + dy, w, h);
    OG.globalCompositeOperation = 'source-over';
  };
}
