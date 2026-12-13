# looks — fourteen opt-in styles on Protokoll's structure

Built 2026-12-09 from the four proposals on the themes page (Sendetid, Nattmøte, Rosetrykk, Hyttekveld), and
2026-12-10 and -11 ten more (Høylytt and Utslag, Svart på hvitt and Kryssord, Snakkeboble and Napp, Hull and Maska,
then Tampen brenner and Falsk) that go the other way: instead of dressing the game in a world, each strips it to one idea that carries the meaning. Each is a **look**: Protokoll's markup, motion grammar and 3D scenes, with its own palette, faces, room
lighting and one CSS file of signature parts. Rules, engine, net and the board themes
(Salongen/Fjellet/Verdensrommet) are untouched.

## How a look is wired

| Layer | Where | What it does |
|---|---|---|
| Switch | `Lab/js/looks.js` (pure, `lk*`) | `LK_STYLES` = the default (`LK_DEFAULT`, Høylytt since 2026-12-13, DESIGN §10) first, then classic, protokoll and the other thirteen looks; an unknown name falls back to the default. A look writes `<html data-skin="protokoll" data-look="<name>">`, so every Protokoll branch in `ui.js` (`skinOn()`) still renders. `?skin=<name>` and `PROFILE.skin` take the look's name |
| Picker | 18 and 19, `skinPickHtml()` in `ui.js` | A grid of sixteen buttons (2 × 8; one column when a column could not hold «Snakkeboble» whole, below a 308 px grid), each with the style's name in its own display face and three token swatches; `aria-pressed`, focus-visible |
| Tokens | `DesignSystem/tokens.json skins.<name>`, `meta.extends: "protokoll"` | The look re-declares every Protokoll palette role (`--pk-*`) and adds its own (`--st-*`, `--nm-*`, `--rt-*`, `--hk-*`, `--hl-*`, `--ut-*`, `--sh-*`, `--kr-*`, `--sb-*`, `--na-*`, `--hu-*`, `--ma-*`, `--tb-*`, `--fa-*`). A look may also name a third face for a part only it draws (`type.<role>` with a `cssStack`); it is emitted under the look's own prefix (`--kr-font-celle`), never as a `--pk-font-*`. `Tools/tokens-build.mjs` emits `:root[data-skin="protokoll"][data-look="<name>"]` and fails the build on any contrast pair under 4.5:1 |
| Faces | `Lab/vendor/look-<name>-fonts.css` | OFL fonts as pinned static instances, subset to Latin + Latin-1 and the copy's punctuation, base64-inlined (`.design/looks/fonts-build.py`). ASSETS.md rows. A look may add no face and ride on what Protokoll already bundles (Napp: Atkinson only); then it has no font file, and the test checks nothing links one |
| Signature | `Lab/css/look-<name>.css` | Tokens only (no literal colour, faces only through `var()`), every selector scoped to the look, a Reduced Motion end state for every beat. Pinned by `Lab/js/looks.test.mjs` |
| Room | `Lab/media/table3d-<name>/{back,front,tavle-near}.webp` | `node render-table3d.cjs --look <name>` re-lights and re-tints the same room, camera and seats (`.design/table3d/looks/common.js` + `<name>.js`). The cast, the avatar kit and `table3d.json` stay shared. `lkRoom()` picks the folder |

**One role was added to Protokoll for this:** `paaGull` (text on gold) and `paaEik` (text on oak). In
Protokoll they equal blekk and papir, so Protokoll renders pixel-identical (checked by a before/after
diff of all 26 fixtures); the dark looks need light body text but dark type on their main button.

**Honest scope cut.** The existing cast is re-lit and treated per look; it is not re-modelled as 70s
contestants (Sendetid), felted stop-motion figures (Hyttekveld) or a flat top-down print (Rosetrykk).
Each of those is a new art set.

**One presentation hook in `ui.js`:** every rendering of the word (07, 09, 10, the chip on 11–13) and of the room
code (20, 22) carries `style="--len:N"`, its length in code points (æ, ø and å count as one). Only Kryssord reads
it; a before/after diff of the other eight styles on 26 fixtures showed no change.

**Two hidden SVG defs on the score card** (`T3_DEFS` in `Lab/js/table3d.js`) serve the looks and are unused by
Protokoll: `#t3-tip`, a marker for the start of each tally stroke (Hyttekveld's match head), and `#t3-flap`,
a tile with a seam behind a total (Sendetid's split-flap). Their colours come from CSS.

---

## Sendetid

**World.** A 1970s Saturday-night studio. Every bluff goes out live; the Chair is the host who knows the answer.

| Part | Choice |
|---|---|
| Ground | Cream `papir` #F5E6C8, dark teak `eik` #2A1810 on Home with the host's spot on the wordmark |
| Own tokens | `signal` #E2571B (main button, dark `signalBlekk` type, 4.54:1), `teal` #1E6E6A truth panel with `tealLys` type (4.88:1), `paere` lit bulb, `paereAv` unlit bulb and lie panel |
| Faces | Shrikhand (display, 20 px and up only), Rubik 400/700 |
| 13 truth | Teal panel; its whole ring of bulbs lit in a two-phase chase. The seal's place is taken by the lights |
| 13 lie | The panel drops to unlit beige; its bulbs flash once as it is shown, then cut out |
| 14 board | Totals on split-flap tiles (`#t3-flap`), rolling row by row (40 ms stagger) as the card comes up and turning again whenever a point lands (`.t3-new`, restarted by `ui.js`) |
| Extra | Hard cuts between screens (Protokoll's page turn and band slide are off) |
| Room | Orange backdrop over teak panels, the pictures turned into teal monitors, teak table with a signal-orange ring, the board in a teal frame |
| Reduced Motion | Every bulb simply lit on the truth, simply dark on a lie; tiles snap |
| Risk handled | Photosensitivity: one chase state per 420 ms, under three flashes a second (WCAG 2.3.1), pinned by a test |

## Nattmøte

**World.** A lamplit hearing after midnight. Everyone gives a statement; only the Chair holds the case file.

| Part | Choice |
|---|---|
| Ground | Blue-black page with one warm pool of lamplight at the top |
| Own tokens | `manila` #E9DCBC case card with `manilaBlekk` ink, `stempel` #E0574A stamp, `skygge` blue shadow |
| Faces | Bodoni Moda italic (display), Courier Prime 400/700 |
| 13 truth | The lamp's pool slides onto the true card, which alone turns manila |
| 13 lie | «LØGN» / "LIE" stamped across it, hard, with no bounce (`stampLie` in both languages; `data-stamp` on each lie) |
| 14 board | A manila case card under its own lamp, dark ink, the goal line in stamp red |
| Extra | The pendant sways about 2° over the table view; faces take a half-blue shadow |
| Room | One sodium lamp over a steel-grey table; the room falls away into blue dark; sconces off |
| Reduced Motion | The pool simply rests on the truth, the stamp is simply there, the lamp is still |
| 01 Home | The Hairline ballot box draws its lines in `--pk-papir`, which is night-dark here, so they vanished into the ground (1.07:1). On Home they are drawn in `eikDempet` instead (7.5:1), so the lamp-lit slip still leads (fixed 2026-12-11) |

## Rosetrykk

**World.** A folk-art riso poster in two inks, fluo pink and federal blue. Every lie is printed slightly out
of register, and the truth is the one card that lines up.

| Part | Choice |
|---|---|
| Ground | Cream `papir` #F4EEE2; Home is blue stock (`eik` #2D55A5) with a halftone |
| Own tokens | `rosa` #FF4FA0 (main button with dark `rosaBlekk` type, second plate), `blaa` #2D55A5 first plate, `sol`, `gran` |
| Faces | Bricolage Grotesque 800 (display), Atkinson Hyperlegible |
| 11 vote | Every ballot card's pink plate drifts 4–6 px out of register, **all alike**. A test pins that no ballot rule can lean on anything but the row, so the vote never singles out the truth |
| 13 truth | Its pink plate snaps square under the blue (overprinted with multiply); a printer's registration mark takes the seal's place |
| 13 lie | Keeps its offset plate; its struck letter is printed twice |
| 14 board | Every fifth stroke (the gate across four) printed on the pink plate |
| Extra | Titles carry an offset pink plate. The room on 10, 11 and 14 is printed as one blue plate on cream paper (grayscale, screen blue, multiply paper); names and slips stay on top, unprinted |
| Room | Flat, high-key light, so the print has its full tonal range |
| Faces kept natural | Busts and portraits are not printed over, so the skin-tone choice on 26 stays true |
| Reduced Motion | A still offset while voting; the truth simply in register |

## Hyttekveld

**World.** A snowed-in cabin evening at the low table, playing for matchsticks by candlelight.

| Part | Choice |
|---|---|
| Ground | Oat-white `papir` #F4F1EA; Home is blue hour (`eik` #1F3550) with slow snow outside |
| Own tokens | `ull` #B5352F wool red (main button with `ullBlekk` type, the knitted star), `havre` #E9E2D3 oat, `fyrstikk` / `fyrstikkHode` matchstick wood and head, `sno` snow |
| Faces | Fraunces with the soft axis (display), Figtree 400/700 |
| 13 truth | A candle-gold ring, a slowly breathing glow, and a Selbu star knitted on a 15 × 15 chart in place of the seal |
| 13 lie | Dims to oat; its stitching loosens (dashed border) |
| 14 board | Matchsticks instead of pen strokes, head up (`#t3-tip`), each laid down rather than inked |
| Extra | Two layers of slow snow on Home; candle warmth on faces |
| Room | Honey pine walls, a pale birch table with a wool-red ring, the pendant dimmed and a candle beside the urn, blue hour in the two pictures |
| Reduced Motion | The snow holds still; the star and the oat are simply there; matchsticks appear at once |

## Høylytt

**Idea.** The phone you can read from across the room. A party game is played loud, at arm's length and passed
round, so **each phase of the game is one flat colour** and the word is set huge. You can tell where the game is
before you can read a word. No texture, no ornament, one type family.

| Part | Choice |
|---|---|
| Fields (`body[data-pk-screen]`) | Setup, the lobbies, profile, rules, sign-in and 26 (02–06, 17–26): white, black ink (calm; colour means the game is on). The Chair's intro, the desk, writing and the wait (07–10): `gul` #FFD400. Voting (11–12): `blaa` #2B50FF with white ink. The reveal (13): `natt` black. Home, the board, the rematch and the winner (01, 14–16): `signal` #FF4D1F. The handover: black |
| Contrast | Every field has a contrast pair with its ink in `tokens.json` (fatal at build). Plates (cards, options, inputs, chips) stay white with dark ink on every field, so a coloured field never puts coloured text on colour; focus rings follow the field ink |
| Faces | Archivo pinned at width 62 and weight 900 for the word and titles, Archivo 400/700 for everything read. One family |
| The word | Sized to its card (`17cqi`, 36–96 px), so the longest words in both decks (14 letters) still fit 360 px whole |
| 13 truth | The reveal plays in the dark. Lies are struck through with a signal-coloured bar. When the truth lands the whole screen floods to signal (`:has(.pk-ent.truth)`): the lights come on, and the true definition is set large on a white plate. A luminance flip, so it reads without colour vision. The seal is dropped |
| Room on 10/11/14 | Walls, table and board printed as a duotone in the phase colour (grayscale, then multiply by the field). The busts sit above the tint, so the skin tone chosen on 26 stays true |
| Motion | One: the field cross-fades when the phase changes (`felt`, 200 ms). Reduced Motion: the colour simply changes |

## Utslag

**Idea.** The game as a lie detector. A polygraph's needle lies flat on the truth and **spikes on a lie**. The whole
interface is one hairline on chart paper, one graphite ink and one red needle. The room becomes a line drawing, so
the only colour and shading left on screen are the faces, which is what you actually read in a bluffing game.

| Part | Choice |
|---|---|
| Ground | Chart paper `papir` #F7F5EF with a faint grid (`rute` major every 40 px, `ruteFin` minor every 8 px, CSS gradients); graphite `grafitt` #1A1A1A ink; needle red `nal` #D7261E the one accent (main button, white type, 4.59:1) |
| Faces | Instrument Serif for the word and titles (20 px and up), Instrument Sans 400/700 for the interface, tabular figures for every score and count |
| 11 vote | No traces at all: every ballot card is identical, so nothing leaks. A test pins that no Utslag selector touches the ballot |
| 13 truth | A flat graphite trace runs across the top of the card: no reading. The seal is dropped |
| 13 lie | A red trace writes on across the top of the card as it is revealed (`spor`, 900 ms), spiking. Shape (flat or spiking) carries it, so colour is never needed |
| 14 board | Tallies as red hairlines, totals as a tabular readout |
| Room on 10/11/14 | Re-rendered as a line drawing (`looks/utslag.js`): every mesh flat paper, `THREE.EdgesGeometry` lines in graphite, lights off. The full-colour cast sits in it untouched |
| Motion | The chart paper feeds slowly leftward on Home and the waiting screens (01, 10, 12): the instrument is recording (`mating`, one major cell per 5 s, linear). Reduced Motion: the paper is still and the traces are simply there |

## Svart på hvitt

**Idea.** A strict 1-bit interface: black and white and nothing between. In Norwegian "svart på hvitt" means proven,
in writing. Whatever is not proven is a grey zone, and in 1-bit a grey can only be a dither. The round tells it:
while the table votes, every definition sits in the grey; on the reveal the truth snaps to black on white.

| Part | Choice |
|---|---|
| Palette | Every role, signature token and tincture is `#000000` or `#FFFFFF` (pinned by a test). Main button black with white type on paper, white on black on Home, the handover and the secret card; a press inverts it |
| Grey | Only as dither patterns built from `--sh-svart` and `--sh-hvitt`: a 50 % checker of 2 px squares, and a lighter one-in-four for the Chair's decoy. Text always sits on solid white or solid black, so every text pair is 21:1 |
| Faces | Hanken Grotesk pinned at 800 for the word and titles ('Svarthvitt Display'), 400/700 for the interface. One family |
| 11 vote | Every ballot row has the same 6 px dither frame: the whole table is in the grey zone, so nothing leaks (a test pins that ballot selectors lean only on the row, the voter's own cross and their own slip) |
| 13 truth | The arriving truth starts in the same grey frame as the lies and drops it in one step (`steps(1)`), with one 80 ms inverted flash, then holds a solid 6 px black frame. Lies keep the grey; the decoy keeps the lighter grey. The seal is dropped. Pattern against solid reads without colour |
| Players | All eight tinctures are black and the partitions (gull) white: the heraldic partitions and the initial carry identity, which is what they were designed for |
| Room on 10/11/14 | The same render in greyscale, high-key, then reduced to 1-bit in the encode hook (`looks/svarthvitt.js`): 4 px cells, levels, a 4 × 4 Bayer threshold. The cast keeps its colour |
| Motion | One: the snap. One flash, never repeated (WCAG 2.3.1). Reduced Motion: no flash, the frame is simply black |

## Kryssord

**Idea.** Crosswords are Norway's paper word game, and Lurendreier is one turned inside out: the answer is printed
in the squares and every player writes the clue. The word sits one letter per answer square, the definitions are
clue cells, and on the reveal the solver's ballpoint rings the right one.

| Part | Choice |
|---|---|
| Palette | Newsprint `papir` #F7F5EE, white answer squares (`rute`), print black grid (`gitter`), pale-yellow clue cells (`ledetekst` #FFF4B8), the ballpoint `penn` #1F3FB4 as the one accent (main button on paper, white type, 8.6:1). The black squares (`eik`) carry Home, the handover and the secret card, where nothing is written; the main button there is the clue colour. Eight print inks for the players, each ≥ 4.5:1 on a square |
| Faces | IBM Plex Sans Condensed 600 for titles ('Kryssord Display'), 400/700 for clues and interface. IBM Plex Mono 600 (`--kr-font-celle`) only for letters and figures in squares: monospace because each letter must fill exactly one cell (pinned by a test) |
| The word (07, 09, 10; chip on 11–13; room code on 20, 22) | Caps in a row of squares. The square is the card's width shared by the letters (`(100cqi - 2px) / --len`), capped at 2.875 rem (1.875 rem on the chip): the longest deck words (14 letters, «nestsøskenbarn», «defenestration») fit 360 px whole. Letters are spaced to one per square (`letter-spacing: square − 0.6 em`, Plex Mono's advance) |
| 09 | The squares sit under the Chair's notebook at the card's full width. The letters fill in one square per step: an empty row slides off in `steps(--len)`, 70 ms a letter, after a 70 ms beat |
| 11 vote | Every definition is the same pale-yellow clue cell with the small arrow that points a clue at its answer; the box is a white square and the voter's cross is in ballpoint. Your own definition is a black square. A test pins that ballot rules lean only on the row, the cross and the own slip, and carry no mask or truth colour |
| 13 truth | A loose hand-drawn ballpoint loop draws around the truth (a rounded border, revealed by a conic mask swept on a registered `--kr-sweep`, 560 ms after the truth has risen), then a short second pass where the pen closes it. Lies stay plain clue cells with their struck letter. The seal is dropped. The ring's shape carries it without colour |
| 14 board | Rows ruled in print black, totals in squares |
| Room on 10/11/14 | Newsprint materials, high-key light, and a generated 15 × 15 crossword grid (answer squares, black squares, clue cells with arrows, from the look's own tokens) on the table top where the oak's grain was (`looks/kryssord.js`). The cast keeps its colour |
| Motion | Two beats in the solver's hand: the letters filling in (09) and the ring drawing on (13). Reduced Motion: both are simply there |

## Snakkeboble

**Idea.** In a comic a speech balloon is what a character *says*, and a character can lie. The yellow caption box
is the narrator, and the narrator states facts. So the players speak in balloons and the game speaks only in
caption boxes. On the reveal the truth's balloon loses its tail, squares its corners and turns caption yellow: it
was the narrator's line all along. Drawn in European clear line (*ligne claire*): one ink, one line weight, flat
colour, no hatching.

| Part | Choice |
|---|---|
| Palette | Album paper `papir` #FFFCF2, white balloons (`boble`), one 2 px ink line (`strek` #151515) on every outline. Caption yellow (`tekstboks` #FFD93D) only for the narrator: titles, the turn band, the handover line, the truth (pinned by a test). Flat red main button (`rod` #D22A22, white type) on paper; on the black panel (Home, handover, secret card) the main button is caption yellow. Eight flat clear-line inks for the players, each ≥ 4.5:1 on a balloon |
| Faces | Shantell Sans (OFL, made for comic lettering) pinned to one static instance (weight 600, informality 40), served as 'Snakkeboble Lettering' for every weight: titles, the word in capitals, letters, every balloon and caption. The interface stays in the bundled Atkinson Hyperlegible |
| Screen titles, the band, the handover | Square yellow caption boxes with an ink border. The handover is the black panel with its line set in a caption |
| 09 | The answer field is a balloon you are lettering in |
| 11 vote | Every definition is the same speech balloon with the same tail at the lower left (two clipped wedges: ink, then the balloon's own fill opening the outline). Your own answer is a thought balloon: round, trailing two small circles. The balloons pop in with a small overshoot on the base stagger. A test pins that no ballot rule varies by position or carries the caption |
| 13 truth | The truth rises as a balloon like the rest; then, 360 ms in, its tail draws up, its corners square and its fill turns caption yellow (280 ms, overshoot). The lies stay balloons; the game master's fake is a dashed whisper balloon. The seal is dropped. Shape carries the meaning without colour |
| 14 board | Rows as panels with ink borders and white gutters, totals in the lettering |
| Room on 10/11/14 | Redrawn in clear line: every surface an unlit flat fill in a comic colour, ink outlines on every edge, and the darken-dilate hairline borrowed from `looks/utslag.js` (Utslag's own file and media untouched). Faces keep their colour |
| Motion | Two beats, both a comic's: the pop (11) and the morph (13). Reduced Motion: the balloons and the caption are simply there |

## Napp

**Idea.** Norwegian «bite på» and English "take the bait" or "hooked" both mean falling for a lie; «komme til
overflaten» means coming to light. A waterline runs under the top bar on every screen: above it is air, below it is
water. Every claim lives under water, in the same tint, until it is proven. On the reveal each lie shows a
red-and-white float on its top edge. If anyone voted for it, the float is pulled under, a ripple spreads, and a
hook hangs by the players who bit; a lie nobody took keeps a calm float. The truth rises above the waterline,
white and dry.

| Part | Choice |
|---|---|
| Palette | Pale sea `papir` #E8F2F4; claims in a deeper water tint (`vann` #D2E5EA); deep-sea navy ink and main button (`blekk` #0D2B3E, white type, 14.7:1); white (`luft`) only for what has surfaced. The one accent is the float's red and white (`flottor` #D2302A), seen only on the reveal. In the deep (Home, handover, secret card) the accent `gull` is the surfaced white, so every Protokoll part there works unchanged. Eight maritime inks for the players |
| Faces | No new face: Atkinson Hyperlegible, already bundled, for everything, at 700 wherever Protokoll sets its display serif. The look adds no font file (pinned by a test) and 12 KB to the bundle |
| The waterline | A 6 px wave (an SVG mask in `--na-overflate`) under the top bar on every screen; it drifts one wave length in 14 s on Home, WAIT and VOTEWAIT only (pinned). The word (07–10, room code on 20–22) sits on a straight waterline |
| 11 vote | Every claim is submerged in the same tint, with no float. A test pins that no ballot rule carries a float, hook, ripple or surface |
| 13 lies | A float, red over white, half above the row's top edge. `:has(.pk-vtoks)` (the voter tokens exist only when someone voted) pulls it 7 px under with a spring bob after the verdict lands, spreads one ripple ring round it, and hangs a hook glyph before the voters. Floats only on lies, the bite only through `:has(.pk-vtoks)`, the hook only by a lie's voters: all pinned |
| 13 truth | It rises still tinted like the rest; then it lifts out of the water: the tint drains to white, the ink edge comes up, and one ripple ring spreads off it and fades. A wavy waterline sits under it. The seal is dropped. A truth nobody found still surfaces |
| 14 board | The base board, totals in tabular figures, rows ruled by the waterline colour |
| Room on 10/11/14 | A boathouse in daylight: cool even light, sea-grey walls and panels, tarred frames, and a generated sea chart on the table top (contour bands from the look's own water tokens, soundings denser in the deep, one red-and-white float drawn upright in a frame turned to match the table's texture) (`looks/napp.js`). The cast keeps its colour |
| Motion | Three beats, all water: the bite, the surfacing, the drift. Reduced Motion: the dipped float, the ripple and the surfaced truth are simply there, and the line is still |
| Dropped in the build | The word's reflection (`-webkit-box-reflect`) from the plan. In practice the line box's padding and descender space put the mirrored letters a gap below the waterline, so what showed was a smudge of baselines, not a reflection; making it read would have cost a line of height on 09 and 10. The waterline under the word carries the idea on its own |

## Hull

**Idea.** «Det er hull i forklaringen»: there are holes in the explanation. In this game the definitions *are*
forklaringer. English says "a story full of holes". The oath says the opposite in both languages: «hele sannheten»,
"the whole truth"; an honest person is «hel ved». So every claim starts as a solid card, and on the reveal each lie
is punched through: three round holes open in it and the discs drop away. The truth stays whole and fills cobalt.

| Part | Choice |
|---|---|
| Palette | Bone page `papir` #F1EEE7. Every claim is a solid near-black card (`kort` #151515) with bone type (`bein`): solid until proven otherwise. Holes show the page through. The one accent, cobalt (`kobolt` #2346C8), is reserved for the whole truth on 13 (pinned by a test). The main button is ink on bone, and bone on the dark panels (Home, handover, secret card). Eight solid tinctures for the players |
| Faces | No new face: Gloock (Protokoll's own display serif, the serif of an oath) for titles and the word, Atkinson Hyperlegible for the interface. The look adds no font file (pinned) |
| 11 vote | Every ballot is the same solid black card. Your own answer is hollow, an outline only, since you cannot pick it. A test pins that no hole, disc or cobalt reaches a ballot and that no ballot rule varies by position |
| 12 tally | Rows as solid cards with a bone fill on a dark track |
| 13 lies | Bluffs and the game master's fake: three holes (9, 11 and 5 px, scattered) open in a right-hand margin kept clear of text, one after another with a snap, and the punched discs drop out of frame. Each hole has a thin crescent of shadow, so it reads as cut through, not printed. The fake keeps a dashed outline. The holes are `mask` layers (radial gradients, `mask-composite: intersect` plus the `-webkit-` form) whose radius is an `@property` length |
| 13 truth | It stays whole, fills cobalt from the bottom (280 ms) and drops the seal. Holes carry the meaning without colour |
| 14 board | Scorelines as solid strips, totals in tabular figures |
| Room on 10/11/14 | A bare bone-plaster room, black rail and frames, one thick oak slab table («hel ved») with a black pedestal (`looks/hull.js`). The cast keeps its colour |
| Motion | Two beats: the punch (holes 140 ms apart with an overshoot, discs falling in 520 ms) and the fill. Reduced Motion: holes and fill are simply there |
| Kept apart | The urgent clock, the siren and the room board's goal line used the seal colour; in this look they are ink, so cobalt means only the truth |

## Maska

**Idea.** «Holde maska», keeping a straight face, is the skill this game tests. During the vote every claim wears
the same deadpan face. On the reveal the liars cannot hold it: a lie that fooled someone cracks into a guilty grin,
a lie nobody bought winces, and both blush. The truth never had anything to hold, so it keeps its calm straight face
and gives one small nod. The interface itself keeps a poker face: greys only. Colour comes from people alone.

| Part | Choice |
|---|---|
| Palette | Warm grey page `papir` #E6E4E0, white cards, black ink (`strek` #141414) and a black main button; no colour in the chrome (a test pins every palette value to grey within 10 per channel). Blush rose (`rodme` #E26B7B) only on cracked lies. Eight player tinctures: people are the only colour |
| Faces | No new face: Atkinson Hyperlegible for everything, 700 for titles, neutral like signage. No font file (pinned) |
| The faces | CSS pictograms: one 28 px ring, two dot eyes and one mouth, in the same 2 px ink as everything else. No emoji. The ring and eyes are `::before` (cheeks are gradient layers whose colour is an `@property`); the mouth is `::after`, a mask chosen through `--ma-munn` |
| 11 vote | Every ballot carries the same deadpan face at its right edge. Your own answer winks with a sideways smirk: you are in on it. A test pins that `.own` is the only face variant on a ballot, that nothing varies by position or selection, and that no grin, wince or blush can reach a ballot |
| 13 lies | With votes (`:has(.pk-vtoks)`): the guilty grin. Without votes: the wince (a zigzag mouth). Both blush. Shape carries the meaning without colour. All three pinned to their selectors |
| 13 truth | The straight face stays, with one 3 px nod. No rule on the truth may set the mouth or the cheeks (pinned). The seal is dropped |
| 14 board | Plain rows, totals in tabular figures |
| Room on 10/11/14 | Desaturated: grey walls and wainscot, grey paintings and brass, a grey table and score card (`looks/maska.js`), so the only colour in the room is the cast. Utslag and Svart på hvitt use the same "faces only in colour" device. The ballot-box sprite is a shared prop and keeps its wood |
| Motion | Two beats: the crack (the mouth twitches twice between straight and cracked, then sets, and the blush fades in, 420 ms after the verdict lands) and the nod (300 ms). Reduced Motion: the end states |


## Tampen brenner

**Idea.** «Kaldt … varmt … tampen brenner!» is the hide-and-seek game every Norwegian child knows; English says
"you're getting warmer". In this game everyone is hunting for the truth. So the interface is a thermal camera and
everything starts cold. On the reveal the truth heats until it burns white-hot. The lies stay cold, except where a
hand touched them: a voter leaves a small warm print on the lie they picked, as a real thermal camera shows.

| Part | Choice |
|---|---|
| Palette | Cold page and cards in deep navy (`papir` #0E1530, `kort` #1A2752 with a `kortKant` #5F7FC2 edge), ice-white type and an ice-white main button. Heat is the one accent, an inferno ramp (`fiolett` → `magenta` → `oransje` → `gul` → `hvitglod`), reserved for the truth and the voters' prints (pinned by a test). Dark type on heat (`glodBlekk` #160E1E) holds 4.5:1 on `hvitglod`, `gul` and `oransje` (pinned). Eight light player tinctures |
| Faces | No new face: Atkinson Hyperlegible for everything, 700 for titles, for crisp light-on-dark reading across a table. No font file (pinned) |
| 11 vote | Every ballot is the same cold card. A test pins that no heat colour or heat motion reaches a ballot or a tally row and that no ballot rule varies by position |
| 12 tally | Cold rows on the cold card |
| 13 lies | They stay cold. Behind each voter's crest on a lie sits a small warm halo, the hand's print (`::before`, z-index −1 inside a lie that is its own layer, so it shows behind the crest and never over it). Heat is pinned to two places: the truth and these prints |
| 13 truth | The card heats through the ramp to white-hot, its type turns dark at 60 %, a magenta glow grows, and viewfinder corners lock on (`::after`). The three colours are registered `@property` colours so they can heat; the heat-up starts from the cold card, so the truth looks like every other claim until it warms (pinned). The seal is dropped. Brightness against cold navy carries the meaning without hue |
| 14 board | Cold rows, totals in tabular figures |
| 01 Home | The Hairline ballot box draws its lines in `--pk-papir`, cold navy here, so on Home they are drawn in `blekk2`, ice-blue (10.0:1 on the ground) |
| Room on 10/11/14 | The room render recoloured as a thermal image (`looks/tampen.js`): a greyscale render, blurred 1.2 px and mapped through a nine-stop luminance ramp in the `OG.drawImage` encode hook, so the lamp and sconces glow hot and the room sits in blues and violets. The cast is composited by the app and keeps its colour (house rule) |
| Motion | Two beats: the heat-up (760 ms, after the verdict) with the viewfinder locking on at about 900 ms, and the prints warming in (420 ms). Reduced Motion: the end states |

## Falsk

**Idea.** Norwegian packs the game into one musical pun. «Falsk» is both fake and out of tune («synge falskt»).
«Det stemmer» means that's right, and a «stemme» is a vote, a voice and the tuning of an instrument; screen 13
already counts «1 stemme». English has "rings true", "a false note" and "off key". So every claim is a note: the
truth is in tune and gets the natural sign ♮ (in Norwegian the «oppløsningstegn»); a lie that fooled someone went
sharp ♯; a lie nobody bought fell flat ♭.

| Part | Choice |
|---|---|
| Palette | Cream manuscript paper (`papir` #F3ECDC, cards `papirLys` #FBF7EC), engraving black (`note` #1A1714), grey staff lines (`linje` #8A8172). One accent, a tuner's green (`stemt` #1E6B45), reserved for the truth's staff, note and sign (pinned). Protokoll's own green-on-anything-else is turned to ink: the margin rule goes, and the error banner, urgent clock, siren and the room board's goal line are black, since a green error would read as all clear (pinned). Eight player inks |
| Faces | No new face: Gloock (Protokoll's serif, an engraved title page) for titles and the word, Atkinson Hyperlegible for the interface. No font file (pinned) |
| The staff | Five lines 6 px apart as a repeating gradient, in a 46 × 25 box in a 70 px right margin the text never enters. Note, rest and the three accidentals are SVG masks held in custom properties and chosen per state by selector; the note colour is a token |
| 11 vote | Every ballot has the same staff with the same note on the middle line, stem down as an engraver sets it. Your own answer shows a quarter rest instead: you sit this one out. A test pins that `.own` is the only variant and that no sign, bend or green reaches a ballot or a tally row |
| 12 tally | The same staff and note on every row |
| 13 lies | With votes (`:has(.pk-vtoks)`): ♯, the note a half step up. Without votes: ♭, the note a step down with its stem turned up. Shape carries the meaning without colour. Both pinned to their selectors |
| 13 truth | It holds its pitch with a short vibrato that settles, gets ♮, and its staff, note and sign turn green on a pale green card. The seal is dropped |
| 14 board | Plain rows, totals in tabular figures |
| 16 winner | The standings end on a final barline (a thin and a thick rule) |
| Room on 10/11/14 | A warm rehearsal room (`looks/falsk.js`): cream plaster and wainscot under even warm light, two framed manuscript pages drawn on the painting canvases from the look's own tokens (staves, bar lines and notes, no text; a fixed seed), and a piano-black polished table with an ivory ring. The cast keeps its colour |
| Motion | Two beats: the pitch bend (420 ms: the lie's note slides to its new pitch and the sign fades in) and the vibrato (640 ms, settling on the truth). Reduced Motion: end positions |

---

## Verification (2026-12-09)

| Check | Result |
|---|---|
| Fixtures 01–26 × 4 looks × nb/en at 360 px, Reduced Motion | 208 screens: no sideways scroll, no "undefined"/NaN, no console errors |
| A one-phone game per look to the winner screen and player card (`hotfast`) | 4 of 4 complete, zero errors |
| Gates | `node --test Lab/js/*.test.mjs`, `tokens-build --check` (contrast fatal), `rules-sheet --check`, `validate_deck --all`, `check-game-feel --check`, `check-fake-parity --check`, the bundle budget |
| Classic and Protokoll after the look layer | Pixel-identical before/after on 26 fixtures each |
| The same, after all four looks | Unchanged except the six-style picker on 18 (intended); one capture-timing difference on 10 (the cast composes after the shot) that matches on a longer wait |
| The offline bundle from disk (`file://`, network blocked), each look, 01/10/13/14 | Starts; the look's display face loads from the bundle; 10 falls back to the drawn table in the look's tokens; no console errors, no sideways scroll |
| Hallmark sloplint on the four look files | No FAIL, REFLEX or WARN of their own once the Protokoll sheets they inherit are included (focus rings live there); off-scale paddings fixed. Not a Hallmark build, so no stamp |
| unslop detector on the four look files | No deterministic slop found (37 rules) |

## Verification (2026-12-10, Høylytt and Utslag)

| Check | Result |
|---|---|
| Fixtures 01–26 × 2 looks × nb/en at 360 px, Reduced Motion | 104 screens: no sideways scroll, no "undefined"/NaN, no console errors |
| A one-phone game per look to the winner screen (`hotfast`, Høylytt in nb, Utslag in en) | 2 of 2 complete, zero errors |
| 13 with the truth revealed, the handover, 09 and 10 after the cast has composed | Looked at in both looks |
| Gates | As above; `looks.test.mjs` pins Høylytt's fields, contrast pairs and single transition, and Utslag's traces (lies only, never the ballot), its feed screens and both Reduced Motion blocks |
| The six earlier styles after both looks | Unchanged except the eight-style picker on 18 and 19 (intended); remaining differences are capture noise (no pixel moves by more than 16 of 255 on any channel) |
| The offline bundle from disk (`file://`, network blocked), both looks | Starts; the display faces load from the bundle; no console errors, no sideways scroll |
| unslop detector on both look files | No deterministic slop found (37 rules) |

## Verification (2026-12-10, Svart på hvitt and Kryssord)

| Check | Result |
|---|---|
| Fixtures 01–26 × 2 looks × nb/en at 360 px, Reduced Motion | 104 screens: no sideways scroll, no "undefined"/NaN, no console errors |
| A one-phone game per look to the winner screen (`hotfast`, Svart på hvitt in nb, Kryssord in en) | 2 of 2 complete, zero errors |
| 13 with the truth revealed, 09 with the notebook, 10 after the cast has composed, the picker on 18 | Looked at in both looks; the picker's 2 × 5 grid fits 360 px with no clipped label |
| The longest deck word in Kryssord's squares (14 letters) on 09, 10 and 11 at 360 px | Fits whole, no sideways scroll; letters 13 px at the smallest |
| Motion, sampled over time | Svart på hvitt: frame grey 0–369 ms, one inverted 80 ms beat, then solid; Kryssord: the 09 row steps one square per 70 ms, the 13 ring sweeps 0→100 % over 560 ms after 360 ms. Reduced Motion: no flash, no fill, ring whole |
| Gates | As above (183 tests); `looks.test.mjs` pins Svart på hvitt's two values, its dither sources and the snap; Kryssord's square maths, monospace only in squares, the fill on 09 only, the ring on the truth only, and both Reduced Motion blocks; the `--len` hook on every word site |
| The eight earlier styles after both looks and the `--len` hook | Unchanged except the font credits and the ten-style picker on 18 (intended); three capture-timing differences on 12 that match on a longer wait |
| The offline bundle from disk (`file://`, network blocked), both looks | Starts; all faces load from the bundle (Kryssord's three); no console errors |
| unslop detector on both look files | Svart på hvitt: none. Kryssord: E-5 (radius off the scale) on the ring's two pseudo-elements, kept: the radii draw a pen loop, not a plate |

## Verification (2026-12-10, Snakkeboble and Napp)

| Check | Result |
|---|---|
| Fixtures 01–26 × 2 looks × nb/en at 360 px, Reduced Motion | 104 screens: no sideways scroll, no "undefined"/NaN, no console errors |
| A one-phone game per look to the winner screen (`hotfast`, both in nb), with the handover captured | 2 of 2 complete, zero errors |
| 13 with the truth revealed, 09, 10 after the cast has composed, the handover, the picker on 19 | Looked at in both looks; the picker's 2 × 6 grid fits 360 px and 150 % text (one wrapped label, «Speech Bubble») |
| Motion, seeked frame by frame (Web Animations paused and set) | Snakkeboble: a white balloon with its tail to 360 ms, square and caption yellow by 480 ms. Napp: the float dips with a bob from 360 ms and the ripple spreads; the truth drains from water tint to white from 360 ms and its ring fades by about 1.5 s. Reduced Motion: end states only |
| Gates | As above (185 tests); `looks.test.mjs` pins Snakkeboble's ballot sameness, the caption-yellow allowlist and the morph on the truth only; Napp's floats on lies only, the bite only through `:has(.pk-vtoks)`, the hook only by a lie's voters, the surfacing on the truth only, the drift screens, no font file; both Reduced Motion blocks. Mutation-checked: a caption on a ballot, a hook on every entry and a dip without a vote each fail |
| No collateral change: the other ten styles × 26 fixtures (nb, 360 px, Reduced Motion) against 4297adb | 260 pairs. Only 18 and 19 changed, by height (+76 px: the picker's sixth row, and Shantell Sans in the credits). Thirteen frames on 10 and 12 differed where faces had not yet loaded in the first pass, and Utslag's paper grid; re-shot after the network settled, all thirteen are pixel-identical. No existing file under `Lab/media/`, `Lab/css/`, `Lab/vendor/` or `.design/table3d/looks/` changed, so Utslag's room is byte-identical, and `tokens.css` only gained lines |
| The offline bundle from `file://`, fixture 11 in both looks | The right look; Snakkeboble Lettering and Atkinson load from the file (Napp: Atkinson only); zero errors |
| The unslop detector on both stylesheets | No deterministic slop found |
| Bundle | 2 014 KB of 2 048 (artifact build 2 003 KB) |

## Verification (2026-12-10, Hull and Maska)

| Check | Result |
|---|---|
| Fixtures 01–26 × 2 looks × nb/en at 360 px, Reduced Motion | 104 screens: no sideways scroll, no "undefined"/NaN, no console errors |
| A one-phone game per look to the winner screen (`hotfast`, Hull in nb, Maska in en), with the handover captured | 2 of 2 complete, zero errors |
| 13 with a lie nobody bought, a lie with votes and the truth; 11 with a selected ballot and your own answer | Looked at in both looks |
| Hull: holes over text | None at nb 100 %, nb 150 % and en 150 % with the deck's longest definition at 360 px; the margin geometry is pinned (hole + radius + 4 px inside the padding) |
| Maska: the faces at 3× | Crisp; the wink and smirk read as in on it |
| Motion, seeked frame by frame | Hull: each hole rings open with an overshoot 140 ms apart after the verdict, the disc falls away; the truth fills cobalt from the bottom. Maska: the mouth twitches twice and sets while the blush comes in; the truth nods. Reduced Motion: end states only |
| Gates | As above (187 tests). Mutation-checked, each fails a test: Hull 7 of 7 (cobalt on a lie, a mask on a ballot, a hole into the text, a disc of the wrong size, a positional ballot, Reduced Motion missing, a non-zero radius start); Maska 8 of 8 (blush on the truth, a grin on an unbought lie, a selected ballot changing face, a positional face, red cheeks at rest, Reduced Motion missing, a nod on a lie, colour in the chrome) |
| The picker on 18 and 19 | Fourteen styles in 2 × 7; no sideways scroll at 360 px or with 150 % text (one wrapped label, «Speech Bubble», as before) |
| No collateral change: the other twelve styles × 26 fixtures (nb, 360 px, Reduced Motion) against a186e46 | 312 pairs. Only 18 and 19 changed, by height (+76 px: the picker's seventh row). 21 other frames differed: 12 by at most 5 of 255 in a few pixels (anti-aliasing), 9 on 10 and 12 where the cast had not composed yet. Re-shot with a longer wait, 9 of those are pixel-identical; Utslag's 10 differs only in where its feeding paper grid sits. No existing file under `Lab/css/`, `Lab/media/`, `Lab/vendor/` or `.design/table3d/looks/` changed, and `tokens.css` only gained lines |
| The offline bundle from `file://` with the network blocked, fixtures 01, 11 and 13 in both looks | The right look; Gloock and Atkinson load from the file (Maska: Atkinson only); zero errors, no sideways scroll |
| The unslop detector on both stylesheets | No deterministic slop found |
| Bundle | 2 039 KB of 2 048 (artifact build 2 029 KB); 9 KB left |
| Not covered | WebKit: Hull's holes ship with the `-webkit-mask-composite` form but were only run in Chromium here |

## Verification (2026-12-11, Tampen brenner and Falsk)

| Check | Result |
|---|---|
| Fixtures 01–26 × 2 looks × nb/en at 360 px, Reduced Motion | 104 screens: no sideways scroll, no "undefined"/NaN, no console errors |
| A one-phone game per look to the winner screen (`hotfast`) | 2 of 2 complete, zero errors |
| 13 with a lie nobody bought, a lie with votes and the truth | Looked at in both looks |
| Motion, seeked frame by frame | Tampen brenner: the truth runs cold card → violet → magenta → orange → white-hot, type turns dark at 60 %, the glow grows and the viewfinder locks on at about 900 ms; the prints warm in behind the crests. Falsk: an unbought lie's note slides down to its flat while the sign fades in; the truth's note wobbles and settles beside ♮. Reduced Motion: end states only |
| Falsk: the staff against text | The deck's longest definition (nb 118, en 113 characters) at 100 % and 150 % text on 11, 12 and 13: no text reaches the staff |
| Tampen brenner: dark type on heat | `glodBlekk` ≥ 4.5:1 on `hvitglod`, `gul` and `oransje`, pinned by a test |
| Gates | 197 tests, tokens, rules sheet, deck, game feel, fake parity: all pass. Mutation-checked, each fails a test: Tampen brenner 10 of 10; Falsk 12 of 12 (a sharp on a ballot, a positional ballot, a sharp without votes, a flat where someone bit, green on a lie, the starting note changed in the `-webkit-` form, your own slip not resting, the seal kept, the vibrato on a lie, a green clock, a green error, Reduced Motion missing) |
| The picker on 18 and 19 | Sixteen styles in 2 × 8 at 360 px and up, both languages. Below a 308 px grid (a 320 px phone, or 150 % browser zoom) it is one column: under the old rule six names broke mid-word there («Protokoll», «Hyttekveld», «Snakkeboble» …), now none do from 240 to 534 px. At 360 px 18 and 19 are pixel-identical before and after the change |
| No collateral change: the other fourteen styles × 26 fixtures (nb, 360 px, Reduced Motion) against 5af94d1 | 364 pairs. 18 and 19 changed by height (+94 px: the picker's eighth row). 26 others differed; re-shot with a 4.5 s wait, 21 are pixel-identical (the cast or the live tally had not settled) and Protokoll's and Utslag's 14 differ by at most 2 of 255 (anti-aliasing). Utslag's 01, 10 and 12 differed because its paper grid kept feeding under Reduced Motion, a real bug from 2026-12-10: fixed in c85c2ed, and a new test now checks that every look's animated `::before`/`::after` is stopped by its Reduced Motion block, since base.css's `*` kill never reaches a pseudo-element |
| The offline bundle from `file://` with the network blocked, fixtures 01, 10, 11, 13, 14 and 19 in both looks | The right look; Atkinson (and Gloock for Falsk) load from the file; zero errors, no broken images, no sideways scroll |
| The unslop detector on both stylesheets | No deterministic slop found |
| Bundle | 1 985 KB of 2 048 after the build began dropping stylesheet comments (03dcd48: 70 KB back, the 14 earlier styles pixel-identical on 01, 11, 13, 14 and 19 from `file://`) |
| 01: the Home ballot box | Its lines are drawn in `--pk-papir`, so on the two looks whose paper is near the ground's colour, Tampen brenner (new) and Nattmøte (since 2026-12-09), it was invisible at 1.07:1. Each now sets a Home-only line colour (10.0:1 and 7.5:1), and a new test resolves every look's figure colours and requires 3:1 against Home's ground |
| Not covered | WebKit: Falsk's masks ship with the `-webkit-mask` form and Tampen brenner's heat-up relies on `@property` colour interpolation (Safari 16.4+); both were run in Chromium only here |
