# table3d: pre-rendered 3D assets for the table view and notebook

This folder renders the game's 3D look as images from the video-01 film scene: the same procedural avatars, oak table, valgurne and pendant-lamp light. The app composites the images; no 3D runs in the Lab.

## Re-render

```
NODE_PATH=$(npm root -g) node render-table3d.cjs              # every asset + table3d.json + contact.jpg
NODE_PATH=$(npm root -g) node render-table3d.cjs --only busts  # back, front, busts, write, json, contact
NODE_PATH=$(npm root -g) node render-table3d.cjs --only board,post   # score board close-up + hands, the toss strips
NODE_PATH=$(npm root -g) node render-table3d.cjs --test <dir> --probe back,front,b3:sjokk,w2,backboard,near,hand3,post3,pf3:10   # quick probes
```

The output goes to `Lab/media/table3d/` (WebP plus `table3d.json`), and the check sheet goes to `contact.jpg` here.

## How it works

1. `render-table3d.cjs` reads `../video-01/scene.html` and makes three patches:
   - the three.js import points at `../video-01/three.module.js`;
   - the renderer gets an alpha channel;
   - the logo fetch points at `../video-01/logo-lurendreier.svg`.
2. It appends `assets.js` to the scene's module script, then serves that page from memory alongside the repo files.
3. It renders the page in headless Chromium (SwiftShader WebGL) through Playwright and encodes each image with `canvas.toDataURL('image/webp')`.

Nothing is copied from the film, so a change to the film's avatars or light carries over the next time the assets are rendered. If a patch target in `scene.html` changes, the script stops and names it.

## What `assets.js` adds

| Part | Detail |
|---|---|
| **Cast** | Eight people (`CAST`), with sweaters in the eight player-token colours. The first four are the film's cast. Numbers 5–8 add four hairstyles (bald band, long, swoop, puff), glasses and a moustache, and every person has their own build. |
| **Faces** | Seven expressions (`FACE`), written straight onto the film's rig: lids, brows, lip, mouth opening and eyes. "ler" swaps the eyes for laughing arcs, and "svett" shows a sweat drop. |
| **Table camera** | One camera for back, front and the seat maths: eye at (0, 1.22, 1.62) m, 10° down, 54° vertical field of view. |
| **Bust camera** | A near-orthographic 9° lens, 10° above the eyes. It pins world height 0.60 m (under the table line) to the bottom edge and frames 0.90 m. At that height the cut is hidden behind the table at every seat. |
| **Seats** | k = 2..7 players sit on the far arc, spread ±24° to ±64°. `x,y` is the projected bust bottom-centre, `h` is the frame span at that depth, and `z` is the depth in metres. Draw the largest `z` first. |
| **Toss strip** | `post-<n>.webp`: 20 frames over 1250 ms of your own forearm and hand (first person, sleeve in your colour) flicking the folded slip in an arc into the valgurne. The box draws depth-only, so the slip disappears into the slot; a shadow catcher puts the hand's shadow on the table. One crop for all frames (`post.crop`), and `post.land` is the frame where the slip is in. |
| **Score board** | A framed card on the back wall at 22° left, with pins and a brass picture lamp; it is baked into `back.webp`. `tavle-near.webp` is the same card from a frontal camera at the same eye (`board.near`), ruled but blank. `board.region` is where it sits in the table frame, `board.card` is the writable area in the close-up, and `board.cols` holds the column lines (name, totals, header). |
| **Chair's hand** | `tavle-hand-<n>.webp`: a hand holding a pencil, drawn at 2× the close-up's scale, with the pencil tip at `board.hand.tip`. The app moves it over the card and draws the strokes itself. |
| **Write sheet** | Three-quarter view from the front-right, with the notebook drawn 1.6× the film's size. The page is blank, with rules only. Frame 0 rests the pencil; frames 1–5 are a closed stroke loop. |

`pad` lists the page corners as the writer reads the page: TL, TR, BR, BL. The camera looks from across the table, so TL and TR are the edge nearest the camera, at the bottom of the frame.

No image contains text or letters. Everything is generated in code; three.js r160 is MIT.
