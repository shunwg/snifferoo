/* Utslag — the game as a lie detector. The room is redrawn as a line drawing on chart paper: every surface turns
   to flat paper and every crease to a graphite line (EdgesGeometry), so the only colour and shading left on screen
   are the faces of the cast, which look-utslag.css lays over it untouched. The paper's grid and the red needle
   are the CSS's job; the render only carries paper and graphite.
   WebGL draws lines one pixel wide at render scale, which would vanish at phone size, so each picture is drawn
   to the encode canvas a few times, offset by a pixel, through a darken blend: a small min filter that thickens
   the graphite to a hairline and leaves the paper as it is. */
{
  const P = LOOK.palette; const O = LOOK.own;
  const paper = P.papir; const graphite = O.grafitt;
  C.natt = paper;                                          // background and fog: the drawing fades into the paper
  const surface = new THREE.MeshBasicMaterial({ color: paper, toneMapped: false, fog: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  const ink = new THREE.LineBasicMaterial({ color: graphite, toneMapped: false });
  const lit = new Set();
  const draw = (root) => root.traverse((m) => {
    if (!m.isMesh || lit.has(m) || !m.geometry) return; lit.add(m);
    m.material = surface; m.castShadow = false; m.receiveShadow = false;
    if (m.geometry.type === 'TorusGeometry') return;   // a tube's eight facets would draw as a black band: rails stay unlined
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 24), ink);
    edges.raycast = () => {}; m.add(edges);
  });
  for (const root of [floor, room, tavle, box, lamp, ...TABLE_PARTS]) if (root) draw(root);
  // a flat drawing has no light to speak of
  spot.intensity = 0; hemi.intensity = 0; bounce.intensity = 0; asurRim.intensity = 0;
  // hairline: dilate the graphite on the way into the encoder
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
