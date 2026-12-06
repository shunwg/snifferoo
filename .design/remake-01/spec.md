# remake-01 — director's cut: **Protokoll** (opt-in skin)

## Scores (Operate mode: clarity and use count double)

| Alt | Idea | Clarity ×2 | Use ×2 | Craft | Cost | Total | Verdict |
|---|---|---|---|---|---|---|---|
| A Kommunestyresalen | 5 — only this game: ø as chain link + gavel, two-tincture rule | 5 — the only unstruck, sealed entry is the truth | 4 — gold primary in thumb reach; struck text costs re-reading | 5 | 3 — two fonts to bundle, heraldic tokens | **31** | **Spine** |
| B Bordet | 2 — fails the swap test (tick-in-tile logo fits any todo app) | 5 | 5 — holder band, one amber | 4 | 4 | 30 | Donor |
| C Valgvake | 4 — ballot-slip ø is strong | 4 | 4 | 4 | 3 | 27 | Donor |

## Spine: A's world, rebuilt

**Idea:** every round is a council meeting everyone knows is a farce. Proposals go on a ballot, bluffs are
struck from the minutes, and the truth is sealed "vedtatt" as the gavel falls.

**Donations (disciplines, never clothes):**
- **From B, the holder band.** Every screen where one person must act on a passed phone (09 BLUFF, 11 VOTE,
  08 GM_DASH) opens with a full-width band in that player's tincture and partition, token at 44 px, with
  the existing "{navn}, …" line. From across the table you see whose turn it is before you read a word.
- **From B, strike the letter, not the sentence.** A's risk 2 fixed: a bluff's *letter roundel* is struck
  and the verdict "Forkastet" is set beside the author; the proposal text itself stays unstruck in Blekk 2,
  so the lie can still be re-read during the argument.
- **From C, the live count.** Vote tallies (12 VOTEWAIT, 13 REVEAL counts) count up as tabular numerals
  with a thin bar growing by `scaleX`; zero-vote entries land together, no count.
- **Removed before showing:** A's swinging chain on Home (the Hairline figure is Home's one moving
  centrepiece; two heroes would be a collage).

## Tokens (all in `DesignSystem/tokens.json` under `skins.protokoll`, emitted as `:root[data-skin="protokoll"]`)

| Token | Hex | Role |
|---|---|---|
| papir | #F4EFE3 | play ground (the minutes) |
| papirLys | #FBF6EA | entries, ballot rows, inputs |
| papirLinje | #E9E1CF | rules, sunken fills, disabled plates |
| blekk | #1D1F2B | text, strikes, outlines |
| blekk2 | #55525A | secondary text (≥ 5.89:1 on every paper) |
| eik | #2A1C14 | Home ground and GM private screens ("Lukket møte") |
| eik2 | #3A2A20 | raised surface on oak |
| eikDempet | #C9B9A0 | secondary text on oak |
| gull | #D9A93C | your turn / primary fill; never text on paper; on paper always with a 1.5 px blekk outline |
| gullHover | #E4B852 · gullTrykk #C29530 | button states |
| gullLys | #F5E9C8 | holder band ground for "your turn", selected ballot |
| segl | #9C2A22 | truth |
| seglLys | #F8E9E2 | truth row |
| asur | #23408E | game master, GM decoy, **focus ring** (3 px, 3 px offset) |
| players 1–8 | asur #23408E · segl-free set: vert #2F5F3E · purpur #5E3B6E · tenné #8A4B1E · blekk #1D1F2B · sobel #4A4A52 · okker #7A5A12 · teal #1F5A60 | tinctures; papir initial on each ≥ 5.8:1 |
| partitions 1–8 | helt, kløvd, delt, skrådelt, skråkløvd, kvadrert, sparre, ginnet | second channel: the token is a two-tincture shield (tincture + gull) split this way; initial in a papir roundel at the centre |

Type: **Gloock** (display: title, the word, ballot letters, the truth, headings; never below 20 px) and
**Atkinson Hyperlegible** 400/700 (everything read; 16–18 px body; labels sentence case, no tracked caps).
Both OFL, subset (latin + latin-ext) and base64-inlined as `Lab/vendor/protokoll-fonts.css`, licence rows in
ASSETS.md, same pattern as `vendor/fredoka.css`.

Shape: radius 6 px plates, 10 px buttons, 999 chips; shields for tokens. Hairlines 1 px papirLinje on paper,
1.5 px blekk where gold sits on paper. No shadows except the seal's 1 px ink offset and the pressed state.

## Marks (new, drawn, one file `Lab/js/marks.js`)
- **Logo:** the kommunevåpen — asur field, gull rim, one charge: the ø whose ring is a chain link and whose
  slash is a gavel. Start from `.design/remake-01/alt-a/logo.svg`, redraw clean on a 100-unit grid, test at
  512/64/22 px on papir and eik. Top-bar brand, Home, About, loader. `Lab/icon-protokoll.svg` too (the
  default app icon stays the classic one while the skin is opt-in).
- **Player token:** shield per tincture + partition, initial in roundel. Replaces `dot()` output under the skin.
- **Seal:** segl ring with a drawn tick and the word "Vedtatt" on the ring path; the truth stamp.
- **Gavel** (GM decoy and GM marker, replaces the crown for GM; the winner keeps a crown redrawn in the
  same stroke language), **chain link** (primary-action glyph, "din tur"), **struck roundel** (bluff letter).
- Every icon one stroke weight (1.75 at 24), round caps, `currentColor`, `aria-hidden` with text beside.

## Components (all 25 screens restyled, every rule under `[data-skin="protokoll"]`)
| Component | Rest | States |
|---|---|---|
| Primary button `.btn` | gull fill, blekk 1.5 px outline, blekk label 17 px/700, chain-link glyph | hover gullHover; press translateY(2px) + gullTrykk 90 ms; focus asur ring; disabled papirLinje plate, dashed blekk2 edge, blekk2 label, no glyph |
| Secondary `.btn.secondary` | transparent, 1.5 px blekk outline (papir outline on eik) | same press; no fill |
| Link button `.linkbtn` | underline 1 px offset 3 px | focus ring |
| Ballot option (11) | papirLys row, square ballot box at left, Gloock letter | selected: Krysset (two ink strokes) + gullLys row; own answer: dashed papirLinje, "Ditt forslag" |
| Entry (13) | papirLys, letter roundel, proposal, author line (token + name + "Forkastet"), voters as tokens | bluff: struck roundel; decoy: dashed asur edge + gavel + "ordstyrerens falske svar"; truth: double rule segl, seglLys, Gloock text, seal |
| Chips / tick-ins | papirLys capsule, token + name | done: blekk check, bold name |
| Top bar | brand shield 22 px + "Ordføreren" in Gloock 17; icon buttons 44 px | |
| Secret card (08) | eik plate, papir text, dashed eikDempet edge, hold-to-peek unchanged | |
| Holder band | full width, player tincture at 12 % over papir **or** gullLys when it is "you"; 44 px token; Gloock line | Bytte motion |
| Inputs | papirLys, 1.5 px blekk2 edge, 17 px, focus asur ring | error: segl text + icon |
| Board 14/15 | board themes unchanged (theme seam); only chrome, chips and buttons take the skin | |

## Motion — "møtets gang" (tokens in `skins.protokoll.motion`; `check-game-feel` must pass)
| Beat | Where | What | Timing |
|---|---|---|---|
| Bytte | 08, 09, 11 holder band | slides down 16 px + fades in | 280 ms cubic-bezier(.16,1,.3,1) |
| Krysset | 11 selection | two ink strokes draw in the ballot box (stroke-dashoffset) | 2 × 160 ms, second +140 ms |
| Strykningen | 13 each bluff beat | ink strike draws across the letter roundel; verdict fades in | 360 ms cubic-bezier(.16,1,.3,1) |
| Opptelling | 12 tallies, 13 counts | numeral counts up, bar `scaleX` 0→n | 620 ms cubic-bezier(.22,1,.36,1), 110 ms stagger; zeros land together |
| Klubbeslaget | 13 truth | seal scale 1.7→1, rotate −16°→−9°, the only overshoot; row dips 2 px | 260 ms cubic-bezier(.3,1.6,.5,1) + 140 ms dip |
| Trykket | every button | translateY 2 px, gold darkens | 90 ms / 140 ms |
| Sideskift | screen change | 120 ms crossfade + 8 px rise of the main column | 200 ms ease-out |
Reduced motion: every beat becomes a ≤ 200 ms opacity crossfade; final states are the resting markup, so
nothing depends on animation to be visible. Only transform/opacity/clip-path/stroke-dashoffset animate.

## Hairline figure — Home centrepiece (and 10 WAIT)
`valgurne`: an isometric ballot box in the Hairline line style; the pointer tilts the lid and slips drop
through the slot; `range` = slips in the box (0, 3, 8). On Home it idles at rest pose 3; on 10 WAIT its value
follows tick-ins. Stroke papir on eik. Engine vendored unchanged at `Lab/vendor/hairline-kernel.js` with its
MIT notice; integration module `Lab/js/hairline.js` exports `mountUrne(el, { value }) → { set, destroy }`.
Reduced motion: rest pose, no tour.

## Copy (new keys, nb + en, in `Lab/js/state.js`)
`skinLabel` "Utseende"/"Look", `skinClassic` "Klassisk"/"Classic", `skinProtokoll` "Protokoll"/"Minutes",
`verdictStruck` "Forkastet"/"Struck", `verdictCarried` "Vedtatt"/"Carried", `fooled` "lurte {n}"/"fooled {n}",
`foundIt` "fant den"/"found it", `privateMeeting` "Lukket møte"/"Closed session", `urneSlips(n)`
"{n} lapper i urna"/"{n} slips in the box". No vote-confirm step: 11 stays tap-to-vote (a confirm button
would change PRD flow; escalated, not built).

## Switch
`?skin=protokoll` / `?skin=classic`, remembered as `PROFILE.skin` (no new localStorage key). A segmented
"Utseende" control on 18 ABOUT and 19 PROFILE. Default: classic.
