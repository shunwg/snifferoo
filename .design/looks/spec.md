# looks — four opt-in styles on Protokoll's structure

Built 2026-12-09 from the four proposals on the themes page (Sendetid, Nattmøte, Rosetrykk, Hyttekveld).
Each is a **look**: Protokoll's markup, motion grammar and 3D scenes, with its own palette, faces, room
lighting and one CSS file of signature parts. Rules, engine, net and the board themes
(Salongen/Fjellet/Verdensrommet) are untouched.

## How a look is wired

| Layer | Where | What it does |
|---|---|---|
| Switch | `Lab/js/looks.js` (pure, `lk*`) | `LK_STYLES` = classic, protokoll and the four looks. A look writes `<html data-skin="protokoll" data-look="<name>">`, so every Protokoll branch in `ui.js` (`skinOn()`) still renders. `?skin=<name>` and `PROFILE.skin` take the look's name |
| Picker | 18 and 19, `skinPickHtml()` in `ui.js` | A two-column grid of six buttons, each with the style's name in its own display face and three token swatches; `aria-pressed`, focus-visible |
| Tokens | `DesignSystem/tokens.json skins.<name>`, `meta.extends: "protokoll"` | The look re-declares every Protokoll palette role (`--pk-*`) and adds its own (`--st-*`, `--nm-*`, `--rt-*`, `--hk-*`). `Tools/tokens-build.mjs` emits `:root[data-skin="protokoll"][data-look="<name>"]` and fails the build on any contrast pair under 4.5:1 |
| Faces | `Lab/vendor/look-<name>-fonts.css` | OFL fonts as pinned static instances, subset to Latin + Latin-1 and the copy's punctuation, base64-inlined (`.design/looks/fonts-build.py`). ASSETS.md rows |
| Signature | `Lab/css/look-<name>.css` | Tokens only (no literal colour, faces only through `var()`), every selector scoped to the look, a Reduced Motion end state for every beat. Pinned by `Lab/js/looks.test.mjs` |
| Room | `Lab/media/table3d-<name>/{back,front,tavle-near}.webp` | `node render-table3d.cjs --look <name>` re-lights and re-tints the same room, camera and seats (`.design/table3d/looks/common.js` + `<name>.js`). The cast, the avatar kit and `table3d.json` stay shared. `lkRoom()` picks the folder |

**One role was added to Protokoll for this:** `paaGull` (text on gold) and `paaEik` (text on oak). In
Protokoll they equal blekk and papir, so Protokoll renders pixel-identical (checked by a before/after
diff of all 26 fixtures); the dark looks need light body text but dark type on their main button.

**Honest scope cut.** The existing cast is re-lit and treated per look; it is not re-modelled as 70s
contestants (Sendetid), felted stop-motion figures (Hyttekveld) or a flat top-down print (Rosetrykk).
Each of those is a new art set.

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
