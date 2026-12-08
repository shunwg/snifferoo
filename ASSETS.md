# ASSETS.md — art, audio & animation sources

Rule zero: **nothing enters the app without a license row in this file.** CC0 preferred; attribution licenses allowed if the credit lands in About/Credits. Unknown license = doesn't exist.

## The quarry (`AssetsIncoming/`) — NOT IN GIT. Downloaded 2026-07-18, all CC0 1.0
| Pack | Files | Use for | Download from |
|---|---|---|---|
| `boardgame-pack` | 583 | Pawns/pieces (all player colors via recolor), dice, tiles, card frames | kenney.nl/assets/boardgame-pack |
| `board-game-icons` | 774 | UI glyphs: cards, pawns, timers, dice — vote chips, rules screen | kenney.nl/assets/board-game-icons |
| `casino-audio` | 58 | `card-slide-*`, `card-shuffle`, `chips-collide-*` → draw, vote-open, tick-in sounds | kenney.nl/assets/casino-audio |
| `interface-sounds` | 103 | Clicks, switches, confirms → votes, toggles, navigation | kenney.nl/assets/interface-sounds |

**Untracked as of 2026-07-28** (`.gitignore`). These 1518 files were 89% of everything the repo
tracked, for material that is downloaded rather than authored, never edited, and re-downloadable in
four clicks. Nothing reads them at build or test time — the two references left in the tree
(`Tools/check-game-feel.mjs`) are *comments* recording which
source file a sound is planned to be promoted from, which is exactly why this table has to stay
accurate.

**To restore the quarry:** download the four packs above from kenney.nl and unzip each into
`AssetsIncoming/<pack-name>/`. You only need this if you are promoting new raw material; everything
already promoted lives in `Resources/` and is tracked normally.

CC0 = no attribution required, commercial use fine — we credit Kenney in About anyway, because class.

**Workflow:** `AssetsIncoming/` is the quarry, never shipped. The `asset-wrangler` skill curates from here (and the sources below) into `Resources/Assets.xcassets` at @2x/@3x, recolored to DESIGN.md tokens, and logs every promoted file in `Resources/Audio/CREDITS.md` (audio) or the table below (art).

## Promoted into the app (grows as you build)
| Asset | From | License | Where used |
|---|---|---|---|
| Fredoka (variable, wght 400–700) | Google Fonts | OFL 1.1 | Display face everywhere (DESIGN.md §2). Base64-inlined (latin + latin-ext subsets, ~34 KB woff2) in `Lab/vendor/fredoka.css` → offline brand in the Lab and standalone build |
| Gloock (400) | Google Fonts (fonts.gstatic.com, v8) | OFL 1.1 | Display face of the **opt-in Protokoll skin** (title, the word, ballot letters, the truth, headings; never below 20 px). Base64-inlined, latin + latin-ext subsets (~41 KB woff2), in `Lab/vendor/protokoll-fonts.css` → offline in the Lab and the standalone build. Selected only under `<html data-skin="protokoll">` (spec: `.design/remake-01/spec.md`, Lab/DIVERGENCE.md 2026-12-06) |
| Atkinson Hyperlegible (400, 700) | Google Fonts (fonts.gstatic.com, v12) — designed by Applied Design Works for the Braille Institute | OFL 1.1 | Body/UI face of the **opt-in Protokoll skin** (everything read). Base64-inlined, latin + latin-ext subsets (~53 KB woff2), in the same `Lab/vendor/protokoll-fonts.css` |
| `Lab/js/marks.js` + `Lab/icon-protokoll.svg` | Original — drawn in this repo (the arms redrawn at the 2026-12-07 Lurendreier rename) | Ours | Protokoll skin marks: the Lurendreier arms (sly eye over a pencil; icon-protokoll.svg generated from MK_LOGO_BODY), heraldic player shields, the Vedtatt seal, gavel, chain link, crown, struck roundel, ballot cross, stroke icons. Token colours only; the icon SVG uses literal skin hexes because an OS renders it outside any stylesheet. Not the default app icon while the skin is opt-in |
| `Lab/media/intro-nb.mp4`, `intro-en.mp4`, `intro-first.jpg` | Original — rendered in this repo from `.design/video-01/scene.html` (three.js, MIT; Gloock/Atkinson, OFL; procedural avatars, no likenesses) | Ours | The 12 s silent portrait app intro of the **opt-in Protokoll skin** (word → a lie written in pencil → two players fooled → the liar's smirk → Lurendreier end card), shown once per cold open over Home and skippable; skipped under Reduced Motion, fixtures, join links and file:// (not in the one-file bundle). One-shot; its last 1.3 s is a flat eik end card, which is also the Reduced-Motion-equivalent state (Home itself). ~0.45 MB each |
| `Lab/media/table3d/` (`back.webp` (room with the score board on the wall), `front.webp`, `av-{1..8}-{pokerfjes,lur,mistenksom,sjokk,ler,svett,tenker}.webp`, `write-{1..8}.webp`, `post-{1..8}.webp`, `tavle-near.webp`, `tavle-hand-{1..8}.webp`, `table3d.json`) | Original — rendered in this repo by `.design/table3d/render-table3d.cjs` from the same three.js scene as the intro film (three.js, MIT; procedural avatars and hands in the eight player colours, no likenesses) | Ours | The **opt-in Protokoll skin**'s 3D table from your own chair on 10, the notebook on 09 (a 6-frame pencil sprite per player), every face icon (mirror, face menu, strips on 12/13, toasts), the first-person toss on 09→10 (`post-*`: a 20-frame, 1.25 s one-shot strip of your own hand dropping the folded slip into the valgurne) and the score board on 14 (`tavle-near`: the blank ruled card in close-up, no letters; `tavle-hand-*`: the Chair's hand with a pencil, moved by CSS while the app draws the tallies in SVG). No loops. Reduced Motion: no toss (the slip is just in the box), no zoom and no hand (the card and the strokes simply appear). Hosted builds only — the one-file bundle keeps the drawn table and the score list. 84 files, ~1.2 MB in total |
| Logo mark (nose-face SVG) | Original, in `Reference/cocky-monk-demo.html` | Ours | App icon, brand, loader, empty states |
| `Lab/vendor/lottie.min.js` (lottie-web 5.12.2) | unpkg.com/lottie-web | MIT | Lab Lottie preview page only — **never shipped in the app** (the app uses lottie-ios ≥ 4.5.0 via SPM, see CLAUDE.md exception) |
| `Lab/icon.svg` + `Lab/icon-180.png` + `Lab/icon-512.png` | Original — drawn in this repo | Ours | The rosette as an app icon, per DESIGN.md §4 Mark geometry: the same disc, tails and knocked-out centre as `LOGO()` and `.badge`, on the dark plane so it holds its edge against any home-screen wallpaper. Literal hexes rather than tokens, deliberately — an OS renders an icon outside any stylesheet. The SVG is the source of truth; the PNGs are generated by `node Tools/make-icons.mjs` (Safari has never accepted SVG for `apple-touch-icon`). Referenced by `Lab/manifest.webmanifest` and base64-inlined into the single-file build |
| `Lab/vendor/peerjs.min.js` (PeerJS 1.5.4, 91 KB) | cdn.jsdelivr.net/npm/peerjs@1.5.4 | MIT | WebRTC data channels + signalling broker for online rooms (PRD §2.1). **Browser Lab only** — an iOS target gains no networking and the privacy label is untouched. Used exclusively behind the transport seam in `Lab/js/net.js`; no `Peer` type anywhere else (CLAUDE.md exception, approved 2026-07-25). Minified build carries no licence header; upstream licence is MIT (github.com/peers/peerjs). The dangling `sourceMappingURL` comment was stripped since no `.map` is vendored — same as lottie.min.js |
| `Resources/Lottie/confetti_win.json` | generated, original — ours | Ours | Winner-screen confetti burst (one-shot 2.0 s; RM poster: settled scatter at bottom) |
| `Resources/Lottie/rosette_shimmer.json` | generated, original — ours | Ours | Top-backing award glint (loopable 1.6 s; RM poster: rosette with static sparkles) |
| `Resources/Lottie/gm_steal_sting.json` | generated, original — ours | Ours | GM-steal sting overlay (one-shot 0.8 s; RM poster: faint violet ring) |
| `Resources/Lottie/celebration_salongen.json` | generated, original — ours | Ours | Salongen Mål/landmark ceremony — trophy pops onto doily (one-shot 1.8 s; RM poster: trophy standing) |
| `Resources/Lottie/celebration_fjellet.json` | generated, original — ours | Ours | Fjellet Mål/landmark ceremony — summit flag plant with waving flag (one-shot 1.8 s; RM poster: planted flag) |
| `Resources/Lottie/celebration_verdensrommet.json` | generated, original — ours | Ours | Verdensrommet Mål/landmark ceremony — moon landing with slow-mo dust (one-shot 2.2 s; RM poster: landed rocket + flag dot) |

## Curated further sources (vetted for license clarity)
| Source | License | Best for |
|---|---|---|
| kenney.nl (200+ more packs) | CC0 | Particles (confetti!), space kit → Verdensrommet, nature kit → Fjellet, more UI audio |
| opengameart.org (filter: CC0) | Per-file — **filter CC0 only** | Backgrounds, textures, one-off sprites |
| itch.io free asset packs | Per-file — read each page | Illustrated board backgrounds |
| game-icons.net | CC BY 3.0 (attribution required) | 4,000+ crisp glyphs if Kenney lacks one |
| SF Symbols (Apple) | Free within Apple apps | All standard UI iconography — default choice |
| freesound.org (filter: CC0) | Per-file — **filter CC0 only** | Fanfare, wind gust, thruster, chuckle sting |
| lottiefiles.com | Per-file — check badge; prefer "Lottie Simple License" free tier | Confetti/celebration Lottie if hand-rolled Canvas confetti isn't enough |
| Google Fonts | OFL | Only if a theme ever needs a display face (DESIGN.md currently says no) |

## Explicitly off-limits
| | Why |
|---|---|
| Google Images / Pinterest / random blogs | License unknowable — legal landmines |
| Stock photos of real board games | Trademarked products in frame |
| Anything from the game named in PRD §3, Balderdash, Kahoot | The obvious one |
| AI-generated images of recognizable styles/characters | Trademark/IP risk; generated *original* textures are fine — log them here as "generated, original" |
| Watermarked previews | You don't own them |
