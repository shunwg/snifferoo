<!-- GENERATED from DesignSystem/tokens.json — do not edit (run: node Tools/tokens-build.mjs) -->

# Lurendreier design tokens

Source of truth: `DesignSystem/tokens.json` (v1) — DESIGN.md v3 + frozen demo (Reference/cocky-monk-demo.html — demo wins on conflict).
Generated outputs: `Lab/css/tokens.css` · `DesignSystem/DESIGN-TOKENS.md`.
Edit this file only. Regenerate: node Tools/tokens-build.mjs · Gate: node Tools/tokens-build.mjs --check.

## Core colors (DESIGN.md §2)

| Token | Hex | Use |
|---|---|---|
| `backdrop` | `#FFFFFF` |  |
| `raised` | `#F1F1EF` |  |
| `line` | `#D9D9D5` |  |
| `sheet` | `#16161A` |  |
| `sheetSunk` | `#33333A` |  |
| `ink` | `#F6F6F4` |  |
| `inkInverse` | `#16161A` |  |
| `confirmed` | `#000000` |  |
| `alert` | `#6E6E76` |  |
| `action` | `#16161A` |  |
| `private` | `#2A2A33` |  |
| `quiet` | `#8C8C94` |  |
| `quietText` | `#5A5A62` |  |
| `quietOnSurface` | `#A8A8B0` |  |

### Avatar palette (demo `AVA[]`, 8 fixed)

| # | Hex |
|---|---|
| 1 | `#49494f` |
| 2 | `#6d6d73` |
| 3 | `#3b3b41` |
| 4 | `#66666c` |
| 5 | `#000006` |
| 6 | `#54545a` |
| 7 | `#29292f` |
| 8 | `#5d5d63` |

### Confetti palette (demo `confetti()`, 5)

| # | Hex |
|---|---|
| 1 | `#000006` |
| 2 | `#3f3f45` |
| 3 | `#59595f` |
| 4 | `#69696f` |
| 5 | `#76767c` |

### Avatar builder tints (Lab only)

Avatar builder (2026-12-09, Lab only). The 3D kit renders every person white and the app multiplies the pixels by these: skin by skin[i], hair and beard by hair[i], the sweater by cloth[seat]. cloth is the Protokoll player palette on purpose, so a person wears their seat colour in both skins. The last two hair colours are dyed; their brows take hair[2].

| Set | # | Hex |
|---|---|---|
| skin | 1 | `#F6DCC8` |
| skin | 2 | `#F0CFB2` |
| skin | 3 | `#E6BF9B` |
| skin | 4 | `#D9A77F` |
| skin | 5 | `#C99872` |
| skin | 6 | `#A87352` |
| skin | 7 | `#8A5A3C` |
| skin | 8 | `#6B4430` |
| skin | 9 | `#4E2F20` |
| hair | 1 | `#16110E` |
| hair | 2 | `#2B1B12` |
| hair | 3 | `#4F3320` |
| hair | 4 | `#8F6538` |
| hair | 5 | `#7A3420` |
| hair | 6 | `#B5592A` |
| hair | 7 | `#A8834A` |
| hair | 8 | `#D1AD66` |
| hair | 9 | `#E6D8B4` |
| hair | 10 | `#9E978D` |
| hair | 11 | `#E8E4DC` |
| hair | 12 | `#3D5F9A` |
| hair | 13 | `#B0507A` |
| cloth | 1 | `#23408E` |
| cloth | 2 | `#2F5F3E` |
| cloth | 3 | `#5E3B6E` |
| cloth | 4 | `#8A4B1E` |
| cloth | 5 | `#1D1F2B` |
| cloth | 6 | `#4A4A52` |
| cloth | 7 | `#7A5A12` |
| cloth | 8 | `#1F5A60` |

## Semantic roles

| Role | References | Resolves to |
|---|---|---|
| `bg` | `{color.palette.backdrop}` | `#FFFFFF` |
| `bgRaised` | `{color.palette.raised}` | `#F1F1EF` |
| `surface` | `{color.palette.sheet}` | `#16161A` |
| `surfaceSunk` | `{color.palette.sheetSunk}` | `#33333A` |
| `surfaceSecret` | `{color.palette.private}` | `#2A2A33` |
| `text.onSurface` | `{color.palette.ink}` | `#F6F6F4` |
| `text.onBg` | `{color.palette.inkInverse}` | `#16161A` |
| `text.secondary` | `{color.palette.quietText}` | `#5A5A62` |
| `text.secondaryOnSurface` | `{color.palette.quietOnSurface}` | `#A8A8B0` |
| `border` | `{color.palette.ink}` | `#F6F6F4` |
| `hairline` | `{color.palette.line}` | `#D9D9D5` |
| `accent.truth` | `{color.palette.confirmed}` | `#000000` |
| `accent.bluff` | `{color.palette.alert}` | `#6E6E76` |
| `accent.gm` | `{color.palette.private}` | `#2A2A33` |
| `accent.turn` | `{color.palette.action}` | `#16161A` |
| `status.success` | `{color.palette.confirmed}` | `#000000` |
| `status.warning` | `{color.palette.quietText}` | `#5A5A62` |
| `status.error` | `{color.palette.alert}` | `#6E6E76` |
| `status.info` | `{color.palette.private}` | `#2A2A33` |
| `status.pending` | `{color.palette.quiet}` | `#8C8C94` |
| `board.path` | `{color.palette.line}` | `#D9D9D5` |
| `board.goal` | `{color.palette.confirmed}` | `#000000` |
| `timer.calm` | `{color.palette.quiet}` | `#8C8C94` |
| `timer.warn` | `{color.palette.quietText}` | `#5A5A62` |
| `timer.urgent` | `{color.palette.confirmed}` | `#000000` |
| `bgLayers.glowPrimary` | *(literal)* | `#0000000A` |
| `bgLayers.glowSecondary` | *(literal)* | `#00000006` |
| `bgLayers.dotGrid` | *(literal)* | `#0000000D` |
| `bgLayers.handoverGlow` | *(literal)* | `#2D2D32` |
| `shade.0` | *(literal)* | `#00000000` |
| `shade.3` | *(literal)* | `#00000008` |
| `shade.9` | *(literal)* | `#00000018` |
| `shade.10` | *(literal)* | `#0000001A` |
| `shade.20` | *(literal)* | `#00000033` |
| `shade.30` | *(literal)* | `#0000004D` |
| `paper.0` | *(literal)* | `#FFFFFF00` |
| `paper.6` | *(literal)* | `#FFFFFF10` |
| `paper.15` | *(literal)* | `#FFFFFF26` |
| `paper.18` | *(literal)* | `#FFFFFF2E` |
| `paper.27` | *(literal)* | `#FFFFFF44` |
| `paper.33` | *(literal)* | `#FFFFFF55` |

## Contrast (WCAG 2.1, AA text threshold 4.5:1)

Text-role tokens against their background tokens. Ratios to two decimals; < 4.50 flagged ⚠.

| Foreground | Background | Ratio | AA |
|---|---|---|---|
| `text.onSurface (inkText)` `#F6F6F4` | `surface (paper)` `#16161A` | 16.68 | ✓ |
| `text.onBg (paperText)` `#16161A` | `bg (inkNight)` `#FFFFFF` | 18.04 | ✓ |
| `text.secondary (mutedViolet)` `#5A5A62` | `bg (inkNight)` `#FFFFFF` | 6.83 | ✓ |
| `accent.truth (truthGreen)` `#000000` | `bg (inkNight)` `#FFFFFF` | 21.00 | ✓ |
| `accent.bluff (bluffPink)` `#6E6E76` | `bg (inkNight)` `#FFFFFF` | 5.05 | ✓ |
| `accent.gm (gmViolet)` `#2A2A33` | `bg (inkNight)` `#FFFFFF` | 14.21 | ✓ |
| `accent.turn (turnYellow)` `#16161A` | `bg (inkNight)` `#FFFFFF` | 18.04 | ✓ |
| `timer.calm (mutedViolet)` `#8C8C94` | `bg (inkNight)` `#FFFFFF` | 3.34 | ⚠ |
| `timer.warn (turnYellow)` `#5A5A62` | `bg (inkNight)` `#FFFFFF` | 6.83 | ✓ |
| `timer.urgent (bluffPink)` `#000000` | `bg (inkNight)` `#FFFFFF` | 21.00 | ✓ |

DESIGN.md §9 floor: contrast ≥ 4.5:1 on **every theme background** — snapshot-test all three.

## Theme background layers (overrides only — DESIGN.md §3)

| Theme | Layer | Value |
|---|---|---|
| salongen | `boardBase` | `#f9f9ff` |
| salongen | `boardAlt` | `#f8f8fe` |
| salongen | `rail` | `#fcfcff` |
| fjellet | `sky` | `#f9f9ff` |
| fjellet | `skyLow` | `#f7f7fd` |
| fjellet | `forest` | `#f5f5fb` |
| fjellet | `forestLow` | `#f3f3f9` |
| fjellet | `snow` | `#d7d7dd` |
| fjellet | `snowPeak` | `#ceced4` |
| fjellet | `rail` | `#f7f7fd` |
| verdensrommet | `space` | `#fdfdff` |
| verdensrommet | `starBright` | `#ceced466` |
| verdensrommet | `starDim` | `#ceced433` |
| verdensrommet | `rail` | `#fcfcff` |

Identical space geometry and pawn physics across themes; only layers, sprites, particles, and sounds differ.

## Type

Display: **Fredoka** (weights 600/700, OFL, bundled — license row in ASSETS.md before the file enters the project). Fallback: SF Pro Rounded (ui-rounded).
Body/UI: **SF Pro** — System font, Dynamic Type throughout — never bundled (DESIGN.md §2 Type).

| Role | Size (pt) | Weight | Tracking | Notes |
|---|---|---|---|---|
| `cardWord` | 52 | 700 | -0.5 pt | CSS: `clamp(38px, 11vw, 52px)`; The hero. Scale toward 52 pt, slightly tight tracking (demo .word) |
| `hero` | 54 | 700 | — | CSS: `clamp(40px, 12vw, 54px)`; Display title on Home and the Winner screen (.hero-title). One step above h1. |
| `h1` | 38 | 700 | -0.4 pt | CSS: `clamp(30px, 8.5vw, 38px)` |
| `h2` | 22 | 600 | -0.2 pt |  |
| `body` | 17 | 400 | — | SF Pro, Dynamic Type |
| `sub` | 15 | — | — |  |
| `eyebrow` | 12 | 700 | +0.14em | uppercase; Section labels like 'ORDET ER' — quiet structure without headers |
| `stat` | 44 | 700 | — | A single headline number, e.g. the Profile rating (.stat-num). |

## Radius & shadow

| Token | Value |
|---|---|
| `radius.card` | 22 pt |
| `radius.button` | 16 pt |
| `radius.chip` | 999 pt |
| `shadow.hardOffset` | x 4 / y 5 / blur 0 / `rgba(10,10,24,0.45)` |
| `shadow.press` | translate 4 pt down, shadow compresses to 1 pt |

> Mechanical press (DESIGN.md §2): button carries a colored under-shadow; on press it translates 4 pt down and the shadow compresses to 1 pt (demo .btn:active). Never soft material shadows.

## Motion — durations

Unit: ms. Reduced Motion (DESIGN.md §9): hops → slides, pops/bobs → crossfades, nose growth → crossfade to final length, drifting stars → static. Demo disables all animation/transition under prefers-reduced-motion.

| Token | ms |
|---|---|
| `buttonPress` | 80 |
| `chipFlip` | 300 |
| `optionStaggerGap` | 70 |
| `optionRise` | 400 |
| `revealPop` | 500 |
| `noseGrow` | 500 |
| `pawnHop` | 350 |
| `pawnHopCadence` | 330 |
| `fadeIn` | 350 |
| `voteOpenDelay` | 1200 |
| `botRevealBeat` | 1700 |
| `revealToBoard` | 1600 |
| `armedPulse` | 1400 |
| `thinkPulse` | 1200 |
| `timerTick` | 250 |
| `timerBarGlide` | 1000 |
| `timerUrgentPulse` | 700 |
| `bobLoop` | 2400 |
| `goalPulse` | 2000 |
| `confettiFallMin` | 2000 |
| `confettiFallMax` | 4000 |
| `gmChuckleMax` | 800 |
| `oneShotMax` | 1500 |
| `boardPhaseCap` | 20000 |
| `overtakeWobble` | 420 |
| `countUp` | 280 |
| `screenIn` | 240 |
| `sirenHalfCycle` | 330 |

## Motion — springs

Apple SwiftUI springs: .spring(duration:bounce:). CSS approximation emitted by the generator: cubic-bezier(0.34, 1 + 1.5×bounce, 0.64, 1) — matches the frozen demo beziers (bounce 0.40 → (.34,1.6,.64,1) pop; 0.37 → (.34,1.56,.64,1) nose; 0.27 → (.34,1.4,.64,1) pawn).

Reduced Motion: Every spring here has a Reduced Motion fallback: crossfade (pops, bobs, nose) or linear slide (pawn hops). Loops (bobIdle, goalPulse, gmStealPulse tint) become static.

| Spring | Duration (s) | Bounce | CSS ease approx. | Extras | Note |
|---|---|---|---|---|---|
| `buttonPress` | 0.08 | 0 | `cubic-bezier(0.34, 1, 0.64, 1)` | — | Mechanical press: translateY 4pt down, shadow 5→1pt (demo .btn transition .08s) |
| `chipFlip` | 0.3 | 0.15 | `cubic-bezier(0.34, 1.225, 0.64, 1)` | — | Tick-in chip flips rotateX 360° to 'klar ✓' with a snap + .light haptic (demo .pchip transition .3s) |
| `optionStagger` | 0.4 | 0 | `cubic-bezier(0.34, 1, 0.64, 1)` | gap 70 ms, rise 10 pt | Vote options stagger in ~70 ms apart, rising 10 pt (demo .stagger rise .4s, animation-delay i*70ms) |
| `revealPop` | 0.5 | 0.4 | `cubic-bezier(0.34, 1.6, 0.64, 1)` | scale 0.85→1, -1.5° un-rotate | Newest reveal card pops: scale .85→1 with −1.5° un-rotate (demo @keyframes pop, .5s cubic-bezier(.34,1.6,.64,1)) |
| `noseGrow` | 0.5 | 0.37 | `cubic-bezier(0.34, 1.555, 0.64, 1)` | — | One springy notch per vote collected, rising boing pitch per notch (demo .nose width .5s cubic-bezier(.34,1.56,.64,1)) |
| `pawnHop` | 0.35 | 0.27 | `cubic-bezier(0.34, 1.405, 0.64, 1)` | — | One space per hop, interpolatingSpring ~0.35 s/hop + .soft haptic + theme hop sound (DESIGN §5); demo: .3s cubic-bezier(.34,1.4,.64,1) on a 330 ms cadence. Compresses under the 20 s board cap |
| `truthReveal` | 0.5 | 0.2 | `cubic-bezier(0.34, 1.3, 0.64, 1)` | scale 1.06→1 | Dim → truth card settles scale 1.06→1.0, truthGreen glow + shadow, confetti, .success haptic (DESIGN §7) |
| `gmStealPulse` | 0.6 | 0 | `cubic-bezier(0.34, 1, 0.64, 1)` | — | Screen tint pulses gmViolet + sting + .heavy haptic; chuckle ≤ 0.8 s (DESIGN §5/§7; demo sting ≈0.65 s) |
| `bobIdle` | 2.4 | 0 | `cubic-bezier(0.34, 1, 0.64, 1)` | ±7 pt, loops | Waiting face bobs gently ±7 pt with −1°/+1.5° tilt, 2.4 s loop (demo .bob) |
| `goalPulse` | 2 | 0 | `cubic-bezier(0.34, 1, 0.64, 1)` | loops | Goal space pulses a slow gold ring, 2 s, until claimed — all themes inherit (demo @keyframes goalglow) |
| `tallyPop` | 0.28 | 0.35 | `cubic-bezier(0.34, 1.525, 0.64, 1)` | — | Vote tally dot lands with a soft pop (DESIGN §7 'anonymous dots land per option with soft pops') |

## Sound grammar

All audio ducks under, never over, the room. One-shots ≤ 1.5 s. CC0/OFL only, logged in Resources/Audio/CREDITS.md + ASSETS.md. UI triggers events by NAME only (LANES.md seam 4); lane C promotes files from AssetsIncoming/ into Resources/Audio/. 'TODO:original' = no Kenney match yet, needs an original recording.

| Event | File | Status |
|---|---|---|
| `voteCast` | `AssetsIncoming/casino-audio/Audio/card-slide-1.ogg` — DESIGN §7: vote cast = card-slide + .light | ✓ Kenney CC0 |
| `cardDraw` | `AssetsIncoming/casino-audio/Audio/cards-pack-take-out-1.ogg` | ✓ Kenney CC0 |
| `cardShuffle` | `AssetsIncoming/casino-audio/Audio/card-shuffle.ogg` — DESIGN §7: vote opens = card-shuffle.ogg on every device | ✓ Kenney CC0 |
| `tickIn` | `AssetsIncoming/casino-audio/Audio/chips-collide-1.ogg` — DESIGN §7: chip flip + chips-collide (Kenney casino-audio) + .light | ✓ Kenney CC0 |
| `tallyPop` | `AssetsIncoming/interface-sounds/Audio/drop_001.ogg` | ✓ Kenney CC0 |
| `pawnHop` | `AssetsIncoming/casino-audio/Audio/chip-lay-1.ogg` — Salongen wooden tap default; Fjellet boot crunch + Verdensrommet thruster pop have no Kenney match (DESIGN §3 hop sounds) | ✓ Kenney CC0 |
| `pawnHopFjellet` | `TODO:original` | 🔴 needs original |
| `pawnHopVerdensrommet` | `TODO:original` | 🔴 needs original |
| `error` | `AssetsIncoming/interface-sounds/Audio/error_001.ogg` | ✓ Kenney CC0 |
| `toggle` | `AssetsIncoming/interface-sounds/Audio/toggle_001.ogg` | ✓ Kenney CC0 |
| `back` | `AssetsIncoming/interface-sounds/Audio/back_001.ogg` | ✓ Kenney CC0 |
| `confirm` | `AssetsIncoming/interface-sounds/Audio/confirmation_001.ogg` | ✓ Kenney CC0 |
| `buttonTap` | `AssetsIncoming/interface-sounds/Audio/click_001.ogg` | ✓ Kenney CC0 |
| `select` | `AssetsIncoming/interface-sounds/Audio/select_001.ogg` | ✓ Kenney CC0 |
| `noseBoing` | `TODO:original` — Rising boing pitch per nose notch — demo synthesizes it; needs an original one-shot | 🔴 needs original |
| `truthChime` | `TODO:original` | 🔴 needs original |
| `fanfare` | `TODO:original` | 🔴 needs original |
| `gmSting` | `TODO:original` — Violet sting for GM steal / new-GM fanfare tail; chuckle tasteful, ≤ 0.8 s | 🔴 needs original |
| `chuckle` | `TODO:original` | 🔴 needs original |
| `overtakeWobble` | `TODO:original` | 🔴 needs original |
## Skin: Protokoll (`skins.protokoll`, opt-in)

Emitted as `:root[data-skin="protokoll"]` after the classic block; switched by `?skin=protokoll` or the Utseende control (screens 18, 19). Tokens carry the `--pk-` prefix. Source: .design/remake-01/spec.md (director's cut of remake-01, spine alt-a Kommunestyresalen).

> Every round is a council meeting everyone knows is a farce: proposals go on a ballot, bluffs are struck from the minutes, the truth is sealed 'vedtatt' as the gavel falls.

| Token | Hex | Role |
|---|---|---|
| `--pk-papir` | `#F4EFE3` | Play ground (the minutes) |
| `--pk-papir-lys` | `#FBF6EA` | Entries, ballot rows, inputs |
| `--pk-papir-linje` | `#E9E1CF` | Rules, sunken fills, disabled plates |
| `--pk-blekk` | `#1D1F2B` | Text, strikes, outlines |
| `--pk-blekk2` | `#55525A` | Secondary text (>= 5.89:1 on every paper) |
| `--pk-eik` | `#2A1C14` | Home ground, secret card, handover ('Lukket møte') |
| `--pk-eik2` | `#3A2A20` | Raised surface on oak |
| `--pk-eik-dempet` | `#C9B9A0` | Secondary text on oak |
| `--pk-gull` | `#D9A93C` | Your turn / primary fill. Never text on paper; on paper always with a 1.5 px blekk outline |
| `--pk-gull-hover` | `#E4B852` | Primary hover |
| `--pk-gull-trykk` | `#C29530` | Primary pressed |
| `--pk-gull-lys` | `#F5E9C8` | Holder band when it is you, selected ballot |
| `--pk-segl` | `#9C2A22` | The truth |
| `--pk-segl-lys` | `#F8E9E2` | Truth row |
| `--pk-asur` | `#23408E` | Game master, GM decoy, focus ring |
| `--pk-paa-gull` | `#1D1F2B` | Text on gull (equals blekk here; a look with light ink sets it dark) |
| `--pk-paa-eik` | `#F4EFE3` | Text on eik (equals papir here; a look with a dark page sets it light) |

| Seat | Tincture | Hex | Partition |
|---|---|---|---|
| 1 | asur | `#23408E` | helt |
| 2 | vert | `#2F5F3E` | kløvd |
| 3 | purpur | `#5E3B6E` | delt |
| 4 | tenné | `#8A4B1E` | skrådelt |
| 5 | blekk | `#1D1F2B` | skråkløvd |
| 6 | sobel | `#4A4A52` | kvadrert |
| 7 | okker | `#7A5A12` | sparre |
| 8 | teal | `#1F5A60` | ginnet |

Display: **Gloock** — Title, the word, ballot letters, the truth, headings. Never below 20 px; always weight 400. Body: **Atkinson Hyperlegible** — Everything read. 16–18 px body; labels sentence case, never tracked capitals.

| Role | Size | Family |
|---|---|---|
| `hero` | `clamp(30px, 13vw, 58px)` | display |
| `h1` | `clamp(30px, 8.5vw, 38px)` | display |
| `h2` | 26 px | display |
| `word` | `clamp(38px, 11vw, 50px)` | display |
| `band` | 22 px | display |
| `letter` | 22 px | display |
| `truth` | 21 px | display |
| `body` | 17 px | body |
| `button` | 17 px | body |
| `small` | 14 px | body |
| `label` | 15 px | body |

Radius: plate 6 px · button 10 px · chip 999 px. Stroke: hair 1 px · gold 1.5 px · icon 1.75 px · focus 3 px · focusOffset 3 px.

### Contrast (WCAG 2.1: text 4.5:1, or the pair's own floor; a pair under its floor fails the build)

| Foreground | Background | Ratio | Floor | Pass |
|---|---|---|---|---|
| `paaGull` `#1D1F2B` | `gull` `#D9A93C` | 7.55 | 4.5 | ✓ |
| `paaEik` `#F4EFE3` | `eik` `#2A1C14` | 14.36 | 4.5 | ✓ |
| `blekk` `#1D1F2B` | `papir` `#F4EFE3` | 14.26 | 4.5 | ✓ |
| `blekk` `#1D1F2B` | `papirLys` `#FBF6EA` | 15.18 | 4.5 | ✓ |
| `blekk` `#1D1F2B` | `papirLinje` `#E9E1CF` | 12.58 | 4.5 | ✓ |
| `blekk` `#1D1F2B` | `gullLys` `#F5E9C8` | 13.54 | 4.5 | ✓ |
| `blekk` `#1D1F2B` | `seglLys` `#F8E9E2` | 13.83 | 4.5 | ✓ |
| `blekk2` `#55525A` | `papir` `#F4EFE3` | 6.68 | 4.5 | ✓ |
| `blekk2` `#55525A` | `papirLys` `#FBF6EA` | 7.10 | 4.5 | ✓ |
| `blekk2` `#55525A` | `papirLinje` `#E9E1CF` | 5.89 | 4.5 | ✓ |
| `blekk2` `#55525A` | `gullLys` `#F5E9C8` | 6.34 | 4.5 | ✓ |
| `blekk2` `#55525A` | `seglLys` `#F8E9E2` | 6.47 | 4.5 | ✓ |
| `blekk` `#1D1F2B` | `gull` `#D9A93C` | 7.55 | 4.5 | ✓ |
| `blekk` `#1D1F2B` | `gullHover` `#E4B852` | 8.79 | 4.5 | ✓ |
| `blekk` `#1D1F2B` | `gullTrykk` `#C29530` | 5.95 | 4.5 | ✓ |
| `segl` `#9C2A22` | `papir` `#F4EFE3` | 6.61 | 4.5 | ✓ |
| `segl` `#9C2A22` | `papirLys` `#FBF6EA` | 7.04 | 4.5 | ✓ |
| `segl` `#9C2A22` | `seglLys` `#F8E9E2` | 6.41 | 4.5 | ✓ |
| `asur` `#23408E` | `papir` `#F4EFE3` | 8.34 | 4.5 | ✓ |
| `asur` `#23408E` | `papirLys` `#FBF6EA` | 8.87 | 4.5 | ✓ |
| `asur` `#23408E` | `gullLys` `#F5E9C8` | 7.91 | 4.5 | ✓ |
| `papir` `#F4EFE3` | `eik` `#2A1C14` | 14.36 | 4.5 | ✓ |
| `eikDempet` `#C9B9A0` | `eik` `#2A1C14` | 8.58 | 4.5 | ✓ |
| `gull` `#D9A93C` | `eik` `#2A1C14` | 7.60 | 4.5 | ✓ |
| `papir` `#F4EFE3` | `eik2` `#3A2A20` | 11.95 | 4.5 | ✓ |
| `eikDempet` `#C9B9A0` | `eik2` `#3A2A20` | 7.14 | 4.5 | ✓ |
| `papirLys` `#FBF6EA` | `player1` `#23408E` | 8.87 | 4.5 | ✓ |
| `papirLys` `#FBF6EA` | `player2` `#2F5F3E` | 6.89 | 4.5 | ✓ |
| `papirLys` `#FBF6EA` | `player3` `#5E3B6E` | 8.37 | 4.5 | ✓ |
| `papirLys` `#FBF6EA` | `player4` `#8A4B1E` | 6.27 | 4.5 | ✓ |
| `papirLys` `#FBF6EA` | `player5` `#1D1F2B` | 15.18 | 4.5 | ✓ |
| `papirLys` `#FBF6EA` | `player6` `#4A4A52` | 8.14 | 4.5 | ✓ |
| `papirLys` `#FBF6EA` | `player7` `#7A5A12` | 5.90 | 4.5 | ✓ |
| `papirLys` `#FBF6EA` | `player8` `#1F5A60` | 7.24 | 4.5 | ✓ |

Non-text: gull on papir measures 1.89:1, so every gold surface on paper carries a 1.5 px blekk outline.

### Motion

Only transform, opacity, clip-path and stroke-dashoffset animate. Reduced Motion: every beat becomes an opacity crossfade of at most reduced.durationMs; final states are the resting markup.

| Beat | Values | Note |
|---|---|---|
| `bytte` | duration 280ms, ease cubic-bezier(.16,1,.3,1), rise 16px | Holder band on 08/09/11 slides down and fades in |
| `krysset` | duration 160ms, offset 140ms, ease cubic-bezier(.16,1,.3,1) | Two ink strokes draw in the ballot box (11) |
| `strykningen` | duration 360ms, ease cubic-bezier(.16,1,.3,1) | Ink strike across the letter roundel; verdict fades in (13) |
| `opptelling` | duration 620ms, ease cubic-bezier(.22,1,.36,1), stagger 110ms | Tabular numeral counts up, bar scaleX 0→n; zeros land together (12, 13) |
| `klubbeslaget` | duration 260ms, ease cubic-bezier(.3,1.6,.5,1), dip-duration 140ms, dip-depth 2px, scale-from 1.7, rotate-from -16deg, rotate-to -9deg | The truth's seal lands — the only overshoot in the skin (13) |
| `trykket` | duration 90ms, color-duration 140ms, translate 2px | Every button sinks 2 px, gold darkens |
| `sideskift` | duration 200ms, fade-duration 120ms, rise 8px, ease ease-out | Screen change: crossfade + rise of the main column |
| `reduced` | duration 200ms | Reduced Motion ceiling: opacity crossfade only |
| `innlevering` | duration 1250ms, lift 700ms, ease cubic-bezier(.16,1,.3,1) | First-person toss: your hand posts the folded slip into the valgurne, the view lifting from the notebook (09 → 10). Sprite steps; the slip lands at 88 % |
| `tavlezoom` | hold 350ms, duration 1100ms, ease cubic-bezier(.65,0,.35,1) | From your chair into the score card on the wall (14): hold the room, move in, the close-up takes over in the last 40 % |
| `tellestrek` | duration 200ms, ease cubic-bezier(.3,.7,.4,1) | One tally stroke in ink, the GM's hand moving with the point (14); one per point, paced by the pawn-hop cadence |

## Look: Sendetid / Airtime (`skins.sendetid`, extends protokoll)

Emitted as `:root[data-skin="protokoll"][data-look="sendetid"]`; switched by `?skin=sendetid` or the Stil control (screens 18, 19). Every protokoll rule still applies; this block re-declares each `--pk-` role and adds its own parts under `--st-`. Source: .design/looks/spec.md §Sendetid.

> A 1970s Saturday-night studio. Every bluff goes out live, and the Chair is the host who knows the answer.

| Token | Hex | Role |
|---|---|---|
| `--pk-papir` | `#F5E6C8` | Page ground |
| `--pk-papir-lys` | `#FCF3E0` | Entries, ballot rows, inputs |
| `--pk-papir-linje` | `#E7D3AE` | Rules, sunken fills, disabled plates |
| `--pk-blekk` | `#2A1810` | Text, strikes, outlines |
| `--pk-blekk2` | `#5E4636` | Secondary text |
| `--pk-eik` | `#2A1810` | Home ground, secret card, handover |
| `--pk-eik2` | `#3D2619` | Raised surface on eik |
| `--pk-eik-dempet` | `#D3BC98` | Secondary text on eik |
| `--pk-gull` | `#F2B232` | Your turn, lights, the accent on eik |
| `--pk-gull-hover` | `#F5C152` | Accent hover |
| `--pk-gull-trykk` | `#DB9C1F` | Accent pressed |
| `--pk-gull-lys` | `#FBE6B4` | Holder band when it is you, selected ballot |
| `--pk-segl` | `#1E6E6A` | The truth |
| `--pk-segl-lys` | `#DCEDEA` | Truth row |
| `--pk-asur` | `#1E6E6A` | Game master, GM decoy, focus ring |
| `--pk-paa-gull` | `#2A1810` | Text on gull |
| `--pk-paa-eik` | `#F5E6C8` | Text on eik |
| `--st-signal` | `#E2571B` | The main button (signal orange) |
| `--st-signal-blekk` | `#2A1810` | Text on signal |
| `--st-paere` | `#F2B232` | A lit bulb |
| `--st-paere-av` | `#E3D2B0` | An unlit bulb, the bluff panel |
| `--st-teal` | `#1E6E6A` | The truth panel |
| `--st-teal-lys` | `#F5E6C8` | Text on the truth panel |

| Seat | Tincture | Hex | Partition |
|---|---|---|---|
| 1 |  | `#1E6E6A` | helt |
| 2 |  | `#A8431A` | kløvd |
| 3 |  | `#6A3F86` | delt |
| 4 |  | `#2F5D8A` | skrådelt |
| 5 |  | `#7A5A12` | skråkløvd |
| 6 |  | `#8C2F39` | kvadrert |
| 7 |  | `#3E6B2F` | sparre |
| 8 |  | `#4A3A2F` | ginnet |

Display: **Shrikhand** — Wordmark, the word, titles. 20 px and up only. Body: **Rubik** — Everything read; 400 and 700, the weights Protokoll asks for.

Type scale, radius and stroke: inherited from protokoll.

### Contrast (WCAG 2.1: text 4.5:1, or the pair's own floor; a pair under its floor fails the build)

| Foreground | Background | Ratio | Floor | Pass |
|---|---|---|---|---|
| `paaGull` `#2A1810` | `gull` `#F2B232` | 9.05 | 4.5 | ✓ |
| `paaGull` `#2A1810` | `gullHover` `#F5C152` | 10.22 | 4.5 | ✓ |
| `paaGull` `#2A1810` | `gullTrykk` `#DB9C1F` | 7.11 | 4.5 | ✓ |
| `paaEik` `#F5E6C8` | `eik` `#2A1810` | 13.78 | 4.5 | ✓ |
| `paaEik` `#F5E6C8` | `eik2` `#3D2619` | 11.44 | 4.5 | ✓ |
| `eikDempet` `#D3BC98` | `eik` `#2A1810` | 9.23 | 4.5 | ✓ |
| `eikDempet` `#D3BC98` | `eik2` `#3D2619` | 7.66 | 4.5 | ✓ |
| `gull` `#F2B232` | `eik` `#2A1810` | 9.05 | 4.5 | ✓ |
| `blekk` `#2A1810` | `papir` `#F5E6C8` | 13.78 | 4.5 | ✓ |
| `blekk` `#2A1810` | `papirLys` `#FCF3E0` | 15.39 | 4.5 | ✓ |
| `blekk` `#2A1810` | `papirLinje` `#E7D3AE` | 11.59 | 4.5 | ✓ |
| `blekk` `#2A1810` | `gullLys` `#FBE6B4` | 13.81 | 4.5 | ✓ |
| `blekk` `#2A1810` | `seglLys` `#DCEDEA` | 14.03 | 4.5 | ✓ |
| `blekk2` `#5E4636` | `papir` `#F5E6C8` | 7.08 | 4.5 | ✓ |
| `blekk2` `#5E4636` | `papirLys` `#FCF3E0` | 7.91 | 4.5 | ✓ |
| `blekk2` `#5E4636` | `papirLinje` `#E7D3AE` | 5.96 | 4.5 | ✓ |
| `blekk2` `#5E4636` | `gullLys` `#FBE6B4` | 7.10 | 4.5 | ✓ |
| `blekk2` `#5E4636` | `seglLys` `#DCEDEA` | 7.21 | 4.5 | ✓ |
| `segl` `#1E6E6A` | `papir` `#F5E6C8` | 4.88 | 4.5 | ✓ |
| `segl` `#1E6E6A` | `papirLys` `#FCF3E0` | 5.45 | 4.5 | ✓ |
| `segl` `#1E6E6A` | `seglLys` `#DCEDEA` | 4.96 | 4.5 | ✓ |
| `asur` `#1E6E6A` | `papir` `#F5E6C8` | 4.88 | 4.5 | ✓ |
| `asur` `#1E6E6A` | `papirLys` `#FCF3E0` | 5.45 | 4.5 | ✓ |
| `asur` `#1E6E6A` | `gullLys` `#FBE6B4` | 4.89 | 4.5 | ✓ |
| `papirLys` `#FCF3E0` | `player1` `#1E6E6A` | 5.45 | 4.5 | ✓ |
| `papirLys` `#FCF3E0` | `player2` `#A8431A` | 5.47 | 4.5 | ✓ |
| `papirLys` `#FCF3E0` | `player3` `#6A3F86` | 7.13 | 4.5 | ✓ |
| `papirLys` `#FCF3E0` | `player4` `#2F5D8A` | 6.23 | 4.5 | ✓ |
| `papirLys` `#FCF3E0` | `player5` `#7A5A12` | 5.77 | 4.5 | ✓ |
| `papirLys` `#FCF3E0` | `player6` `#8C2F39` | 7.38 | 4.5 | ✓ |
| `papirLys` `#FCF3E0` | `player7` `#3E6B2F` | 5.68 | 4.5 | ✓ |
| `papirLys` `#FCF3E0` | `player8` `#4A3A2F` | 9.83 | 4.5 | ✓ |
| `signalBlekk` `#2A1810` | `signal` `#E2571B` | 4.54 | 4.5 | ✓ |
| `tealLys` `#F5E6C8` | `teal` `#1E6E6A` | 4.88 | 4.5 | ✓ |
| `blekk` `#2A1810` | `paereAv` `#E3D2B0` | 11.41 | 4.5 | ✓ |
| `blekk2` `#5E4636` | `paereAv` `#E3D2B0` | 5.87 | 4.5 | ✓ |

Non-text: gull on papir measures 1.52:1, so every gold surface on paper carries a 1.5 px blekk outline.

### Motion

Hard cuts between screens. The bulb chase stays under three flashes a second. Reduced Motion: flaps snap, bulbs light at once.

| Beat | Values | Note |
|---|---|---|
| `flapp` | duration 160ms, stagger 40ms, ease cubic-bezier(.5,0,.5,1) | Split-flap tile turning to a new total (14) |
| `paere` | duration 420ms | One step of the bulb chase round the truth panel; 420 ms keeps it under 3 flashes per second |

## Look: Nattmøte / Night Session (`skins.nattmote`, extends protokoll)

Emitted as `:root[data-skin="protokoll"][data-look="nattmote"]`; switched by `?skin=nattmote` or the Stil control (screens 18, 19). Every protokoll rule still applies; this block re-declares each `--pk-` role and adds its own parts under `--nm-`. Source: .design/looks/spec.md §Nattmøte.

> A lamplit hearing after midnight. Everyone gives a statement, and only the Chair holds the case file.

| Token | Hex | Role |
|---|---|---|
| `--pk-papir` | `#0F1620` | Page ground |
| `--pk-papir-lys` | `#1C2633` | Entries, ballot rows, inputs |
| `--pk-papir-linje` | `#2C3848` | Rules, sunken fills, disabled plates |
| `--pk-blekk` | `#ECE4D2` | Text, strikes, outlines |
| `--pk-blekk2` | `#AEB6C2` | Secondary text |
| `--pk-eik` | `#090D13` | Home ground, secret card, handover |
| `--pk-eik2` | `#162030` | Raised surface on eik |
| `--pk-eik-dempet` | `#97A2B1` | Secondary text on eik |
| `--pk-gull` | `#F2A93B` | Your turn, lights, the accent on eik |
| `--pk-gull-hover` | `#F6BA5E` | Accent hover |
| `--pk-gull-trykk` | `#DB9428` | Accent pressed |
| `--pk-gull-lys` | `#3A2D16` | Holder band when it is you, selected ballot |
| `--pk-segl` | `#F4C977` | The truth |
| `--pk-segl-lys` | `#2B2416` | Truth row |
| `--pk-asur` | `#86A9D6` | Game master, GM decoy, focus ring |
| `--pk-paa-gull` | `#14100A` | Text on gull |
| `--pk-paa-eik` | `#ECE4D2` | Text on eik |
| `--nm-manila` | `#E9DCBC` | The case file: the truth card alone turns manila |
| `--nm-manila-blekk` | `#1E1A12` | Text on manila |
| `--nm-stempel` | `#E0574A` | The «LØGN» stamp on a bluff |
| `--nm-skygge` | `#05080C` | Shadow outside the light pool |

| Seat | Tincture | Hex | Partition |
|---|---|---|---|
| 1 |  | `#86A9D6` | helt |
| 2 |  | `#8FC29E` | kløvd |
| 3 |  | `#C9A2DB` | delt |
| 4 |  | `#E3A56E` | skrådelt |
| 5 |  | `#E9DCBC` | skråkløvd |
| 6 |  | `#B4BCC8` | kvadrert |
| 7 |  | `#D8C46A` | sparre |
| 8 |  | `#73C3C6` | ginnet |

Display: **Bodoni Moda** — The word and titles, in the italic cut. Never below 20 px. Body: **Courier Prime** — Everything that is said: statements, labels, buttons. 16 px and up.

Type scale, radius and stroke: inherited from protokoll.

### Contrast (WCAG 2.1: text 4.5:1, or the pair's own floor; a pair under its floor fails the build)

| Foreground | Background | Ratio | Floor | Pass |
|---|---|---|---|---|
| `paaGull` `#14100A` | `gull` `#F2A93B` | 9.49 | 4.5 | ✓ |
| `paaGull` `#14100A` | `gullHover` `#F6BA5E` | 10.92 | 4.5 | ✓ |
| `paaGull` `#14100A` | `gullTrykk` `#DB9428` | 7.47 | 4.5 | ✓ |
| `paaEik` `#ECE4D2` | `eik` `#090D13` | 15.39 | 4.5 | ✓ |
| `paaEik` `#ECE4D2` | `eik2` `#162030` | 12.93 | 4.5 | ✓ |
| `eikDempet` `#97A2B1` | `eik` `#090D13` | 7.53 | 4.5 | ✓ |
| `eikDempet` `#97A2B1` | `eik2` `#162030` | 6.33 | 4.5 | ✓ |
| `gull` `#F2A93B` | `eik` `#090D13` | 9.75 | 4.5 | ✓ |
| `blekk` `#ECE4D2` | `papir` `#0F1620` | 14.36 | 4.5 | ✓ |
| `blekk` `#ECE4D2` | `papirLys` `#1C2633` | 12.07 | 4.5 | ✓ |
| `blekk` `#ECE4D2` | `papirLinje` `#2C3848` | 9.39 | 4.5 | ✓ |
| `blekk` `#ECE4D2` | `gullLys` `#3A2D16` | 10.59 | 4.5 | ✓ |
| `blekk` `#ECE4D2` | `seglLys` `#2B2416` | 12.14 | 4.5 | ✓ |
| `blekk2` `#AEB6C2` | `papir` `#0F1620` | 8.88 | 4.5 | ✓ |
| `blekk2` `#AEB6C2` | `papirLys` `#1C2633` | 7.47 | 4.5 | ✓ |
| `blekk2` `#AEB6C2` | `papirLinje` `#2C3848` | 5.81 | 4.5 | ✓ |
| `blekk2` `#AEB6C2` | `gullLys` `#3A2D16` | 6.55 | 4.5 | ✓ |
| `blekk2` `#AEB6C2` | `seglLys` `#2B2416` | 7.51 | 4.5 | ✓ |
| `segl` `#F4C977` | `papir` `#0F1620` | 11.65 | 4.5 | ✓ |
| `segl` `#F4C977` | `papirLys` `#1C2633` | 9.80 | 4.5 | ✓ |
| `segl` `#F4C977` | `seglLys` `#2B2416` | 9.85 | 4.5 | ✓ |
| `asur` `#86A9D6` | `papir` `#0F1620` | 7.49 | 4.5 | ✓ |
| `asur` `#86A9D6` | `papirLys` `#1C2633` | 6.30 | 4.5 | ✓ |
| `asur` `#86A9D6` | `gullLys` `#3A2D16` | 5.53 | 4.5 | ✓ |
| `player1` `#86A9D6` | `papir` `#0F1620` | 7.49 | 3 | ✓ |
| `player2` `#8FC29E` | `papir` `#0F1620` | 8.98 | 3 | ✓ |
| `player3` `#C9A2DB` | `papir` `#0F1620` | 8.37 | 3 | ✓ |
| `player4` `#E3A56E` | `papir` `#0F1620` | 8.54 | 3 | ✓ |
| `player5` `#E9DCBC` | `papir` `#0F1620` | 13.35 | 3 | ✓ |
| `player6` `#B4BCC8` | `papir` `#0F1620` | 9.49 | 3 | ✓ |
| `player7` `#D8C46A` | `papir` `#0F1620` | 10.40 | 3 | ✓ |
| `player8` `#73C3C6` | `papir` `#0F1620` | 8.95 | 3 | ✓ |
| `manilaBlekk` `#1E1A12` | `manila` `#E9DCBC` | 12.73 | 4.5 | ✓ |
| `stempel` `#E0574A` | `papirLys` `#1C2633` | 4.10 | 3 | ✓ |
| `stempel` `#E0574A` | `papir` `#0F1620` | 4.87 | 3 | ✓ |

Non-text: gull on papir measures 9.10:1, so every gold surface on paper carries a 1.5 px blekk outline.

### Motion

Slow and weighty. Stamps land hard with no bounce. Reduced Motion: the pool jumps, the stamp just appears, the lamp is still.

| Beat | Values | Note |
|---|---|---|
| `lyskjegle` | duration 620ms, ease cubic-bezier(.22,.8,.24,1) | The light pool slides onto the truth (13) |
| `stempel` | duration 170ms, scale-from 1.7, ease cubic-bezier(.55,0,.9,.4) | «LØGN» thuds onto a bluff, accelerating into the paper |
| `lampe` | duration 7000ms, sway 2deg, ease ease-in-out | The lamp sways over the table view (10) |

## Look: Rosetrykk / Rose Print (`skins.rosetrykk`, extends protokoll)

Emitted as `:root[data-skin="protokoll"][data-look="rosetrykk"]`; switched by `?skin=rosetrykk` or the Stil control (screens 18, 19). Every protokoll rule still applies; this block re-declares each `--pk-` role and adds its own parts under `--rt-`. Source: .design/looks/spec.md §Rosetrykk.

> A folk-art riso poster. Every lie is printed slightly out of register, and the truth is the one card that lines up.

| Token | Hex | Role |
|---|---|---|
| `--pk-papir` | `#F4EEE2` | Page ground |
| `--pk-papir-lys` | `#FBF7EE` | Entries, ballot rows, inputs |
| `--pk-papir-linje` | `#E6DDCC` | Rules, sunken fills, disabled plates |
| `--pk-blekk` | `#1C2442` | Text, strikes, outlines |
| `--pk-blekk2` | `#4F5672` | Secondary text |
| `--pk-eik` | `#2D55A5` | Home ground, secret card, handover |
| `--pk-eik2` | `#244A93` | Raised surface on eik |
| `--pk-eik-dempet` | `#D3DCF1` | Secondary text on eik |
| `--pk-gull` | `#FFD23F` | Your turn, lights, the accent on eik |
| `--pk-gull-hover` | `#FFDB66` | Accent hover |
| `--pk-gull-trykk` | `#EDBE22` | Accent pressed |
| `--pk-gull-lys` | `#FFF1C2` | Holder band when it is you, selected ballot |
| `--pk-segl` | `#2D55A5` | The truth |
| `--pk-segl-lys` | `#E2E9F7` | Truth row |
| `--pk-asur` | `#0C7364` | Game master, GM decoy, focus ring |
| `--pk-paa-gull` | `#1C2442` | Text on gull |
| `--pk-paa-eik` | `#F4EEE2` | Text on eik |
| `--rt-rosa` | `#FF4FA0` | Fluo pink: the main button and the second plate |
| `--rt-rosa-blekk` | `#1C2442` | Text on rosa |
| `--rt-blaa` | `#2D55A5` | Federal blue: the first plate, word card, rules |
| `--rt-sol` | `#FFD23F` | Sun yellow: timer, leader |
| `--rt-gran` | `#0C7364` | Spruce: the Chair |

| Seat | Tincture | Hex | Partition |
|---|---|---|---|
| 1 |  | `#2D55A5` | helt |
| 2 |  | `#0C7364` | kløvd |
| 3 |  | `#B8175A` | delt |
| 4 |  | `#6C3FA0` | skrådelt |
| 5 |  | `#A8450E` | skråkløvd |
| 6 |  | `#1C2442` | kvadrert |
| 7 |  | `#6F5B00` | sparre |
| 8 |  | `#9E2A2A` | ginnet |

Display: **Bricolage Grotesque** — Titles and the word, 800, printed as two offset plates. Body: **Atkinson Hyperlegible** — Everything read.

Type scale, radius and stroke: inherited from protokoll.

### Contrast (WCAG 2.1: text 4.5:1, or the pair's own floor; a pair under its floor fails the build)

| Foreground | Background | Ratio | Floor | Pass |
|---|---|---|---|---|
| `paaGull` `#1C2442` | `gull` `#FFD23F` | 10.53 | 4.5 | ✓ |
| `paaGull` `#1C2442` | `gullHover` `#FFDB66` | 11.28 | 4.5 | ✓ |
| `paaGull` `#1C2442` | `gullTrykk` `#EDBE22` | 8.69 | 4.5 | ✓ |
| `paaEik` `#F4EEE2` | `eik` `#2D55A5` | 6.15 | 4.5 | ✓ |
| `paaEik` `#F4EEE2` | `eik2` `#244A93` | 7.34 | 4.5 | ✓ |
| `eikDempet` `#D3DCF1` | `eik` `#2D55A5` | 5.17 | 4.5 | ✓ |
| `eikDempet` `#D3DCF1` | `eik2` `#244A93` | 6.17 | 4.5 | ✓ |
| `gull` `#FFD23F` | `eik` `#2D55A5` | 4.92 | 4.5 | ✓ |
| `blekk` `#1C2442` | `papir` `#F4EEE2` | 13.17 | 4.5 | ✓ |
| `blekk` `#1C2442` | `papirLys` `#FBF7EE` | 14.23 | 4.5 | ✓ |
| `blekk` `#1C2442` | `papirLinje` `#E6DDCC` | 11.29 | 4.5 | ✓ |
| `blekk` `#1C2442` | `gullLys` `#FFF1C2` | 13.48 | 4.5 | ✓ |
| `blekk` `#1C2442` | `seglLys` `#E2E9F7` | 12.48 | 4.5 | ✓ |
| `blekk2` `#4F5672` | `papir` `#F4EEE2` | 6.25 | 4.5 | ✓ |
| `blekk2` `#4F5672` | `papirLys` `#FBF7EE` | 6.76 | 4.5 | ✓ |
| `blekk2` `#4F5672` | `papirLinje` `#E6DDCC` | 5.36 | 4.5 | ✓ |
| `blekk2` `#4F5672` | `gullLys` `#FFF1C2` | 6.40 | 4.5 | ✓ |
| `blekk2` `#4F5672` | `seglLys` `#E2E9F7` | 5.93 | 4.5 | ✓ |
| `segl` `#2D55A5` | `papir` `#F4EEE2` | 6.15 | 4.5 | ✓ |
| `segl` `#2D55A5` | `papirLys` `#FBF7EE` | 6.65 | 4.5 | ✓ |
| `segl` `#2D55A5` | `seglLys` `#E2E9F7` | 5.83 | 4.5 | ✓ |
| `asur` `#0C7364` | `papir` `#F4EEE2` | 4.98 | 4.5 | ✓ |
| `asur` `#0C7364` | `papirLys` `#FBF7EE` | 5.38 | 4.5 | ✓ |
| `asur` `#0C7364` | `gullLys` `#FFF1C2` | 5.10 | 4.5 | ✓ |
| `papirLys` `#FBF7EE` | `player1` `#2D55A5` | 6.65 | 4.5 | ✓ |
| `papirLys` `#FBF7EE` | `player2` `#0C7364` | 5.38 | 4.5 | ✓ |
| `papirLys` `#FBF7EE` | `player3` `#B8175A` | 5.94 | 4.5 | ✓ |
| `papirLys` `#FBF7EE` | `player4` `#6C3FA0` | 6.88 | 4.5 | ✓ |
| `papirLys` `#FBF7EE` | `player5` `#A8450E` | 5.58 | 4.5 | ✓ |
| `papirLys` `#FBF7EE` | `player6` `#1C2442` | 14.23 | 4.5 | ✓ |
| `papirLys` `#FBF7EE` | `player7` `#6F5B00` | 6.19 | 4.5 | ✓ |
| `papirLys` `#FBF7EE` | `player8` `#9E2A2A` | 6.97 | 4.5 | ✓ |
| `rosaBlekk` `#1C2442` | `rosa` `#FF4FA0` | 4.98 | 4.5 | ✓ |

Non-text: gull on papir measures 1.25:1, so every gold surface on paper carries a 1.5 px blekk outline.

### Motion

Print-run rhythm. The offset carries the meaning on its own, so no colour is needed to tell a lie from the truth. Reduced Motion: no shimmer, a static offset; the truth is in register.

| Beat | Values | Note |
|---|---|---|
| `register` | duration 320ms, ease cubic-bezier(.2,.9,.3,1) | Both plates snap into register on the truth (13) |
| `skjelv` | duration 1400ms, offset 5px, ease ease-in-out | Bluff plates drift 4–6 px apart while voting (11) |

## Look: Hyttekveld / Cabin Night (`skins.hyttekveld`, extends protokoll)

Emitted as `:root[data-skin="protokoll"][data-look="hyttekveld"]`; switched by `?skin=hyttekveld` or the Stil control (screens 18, 19). Every protokoll rule still applies; this block re-declares each `--pk-` role and adds its own parts under `--hk-`. Source: .design/looks/spec.md §Hyttekveld.

> A snowed-in cabin evening at the low table, playing for matchsticks by candlelight.

| Token | Hex | Role |
|---|---|---|
| `--pk-papir` | `#F4F1EA` | Page ground |
| `--pk-papir-lys` | `#FBF9F4` | Entries, ballot rows, inputs |
| `--pk-papir-linje` | `#E4DED2` | Rules, sunken fills, disabled plates |
| `--pk-blekk` | `#25211C` | Text, strikes, outlines |
| `--pk-blekk2` | `#5B554D` | Secondary text |
| `--pk-eik` | `#1F3550` | Home ground, secret card, handover |
| `--pk-eik2` | `#2B4466` | Raised surface on eik |
| `--pk-eik-dempet` | `#B8C5D7` | Secondary text on eik |
| `--pk-gull` | `#F6C26B` | Your turn, lights, the accent on eik |
| `--pk-gull-hover` | `#F8CE85` | Accent hover |
| `--pk-gull-trykk` | `#E6AE52` | Accent pressed |
| `--pk-gull-lys` | `#FBEBCB` | Holder band when it is you, selected ballot |
| `--pk-segl` | `#2F5446` | The truth |
| `--pk-segl-lys` | `#E3ECE4` | Truth row |
| `--pk-asur` | `#A3302A` | Game master, GM decoy, focus ring |
| `--pk-paa-gull` | `#25211C` | Text on gull |
| `--pk-paa-eik` | `#F4F1EA` | Text on eik |
| `--hk-ull` | `#B5352F` | Wool red: the main button and the knitted star |
| `--hk-ull-blekk` | `#FBF9F4` | Text on ull |
| `--hk-havre` | `#E9E2D3` | Oat: a bluff once it is found out |
| `--hk-fyrstikk` | `#C9A06A` | Matchstick wood |
| `--hk-fyrstikk-hode` | `#A3302A` | Matchstick head |
| `--hk-sno` | `#FFFFFF` | Snowflakes on Home |

| Seat | Tincture | Hex | Partition |
|---|---|---|---|
| 1 |  | `#A3302A` | helt |
| 2 |  | `#2F5446` | kløvd |
| 3 |  | `#1F3550` | delt |
| 4 |  | `#7A4B2A` | skrådelt |
| 5 |  | `#5B3F6E` | skråkløvd |
| 6 |  | `#4C5B2E` | kvadrert |
| 7 |  | `#76570F` | sparre |
| 8 |  | `#3B4A55` | ginnet |

Display: **Fraunces** — The word, titles and scores, with the soft axis on. Body: **Figtree** — Everything read; 400 and 700, the weights Protokoll asks for.

Type scale, radius and stroke: inherited from protokoll.

### Contrast (WCAG 2.1: text 4.5:1, or the pair's own floor; a pair under its floor fails the build)

| Foreground | Background | Ratio | Floor | Pass |
|---|---|---|---|---|
| `paaGull` `#25211C` | `gull` `#F6C26B` | 9.79 | 4.5 | ✓ |
| `paaGull` `#25211C` | `gullHover` `#F8CE85` | 10.78 | 4.5 | ✓ |
| `paaGull` `#25211C` | `gullTrykk` `#E6AE52` | 8.03 | 4.5 | ✓ |
| `paaEik` `#F4F1EA` | `eik` `#1F3550` | 11.06 | 4.5 | ✓ |
| `paaEik` `#F4F1EA` | `eik2` `#2B4466` | 8.78 | 4.5 | ✓ |
| `eikDempet` `#B8C5D7` | `eik` `#1F3550` | 7.13 | 4.5 | ✓ |
| `eikDempet` `#B8C5D7` | `eik2` `#2B4466` | 5.66 | 4.5 | ✓ |
| `gull` `#F6C26B` | `eik` `#1F3550` | 7.63 | 4.5 | ✓ |
| `blekk` `#25211C` | `papir` `#F4F1EA` | 14.18 | 4.5 | ✓ |
| `blekk` `#25211C` | `papirLys` `#FBF9F4` | 15.20 | 4.5 | ✓ |
| `blekk` `#25211C` | `papirLinje` `#E4DED2` | 11.94 | 4.5 | ✓ |
| `blekk` `#25211C` | `gullLys` `#FBEBCB` | 13.59 | 4.5 | ✓ |
| `blekk` `#25211C` | `seglLys` `#E3ECE4` | 13.24 | 4.5 | ✓ |
| `blekk2` `#5B554D` | `papir` `#F4F1EA` | 6.53 | 4.5 | ✓ |
| `blekk2` `#5B554D` | `papirLys` `#FBF9F4` | 7.00 | 4.5 | ✓ |
| `blekk2` `#5B554D` | `papirLinje` `#E4DED2` | 5.50 | 4.5 | ✓ |
| `blekk2` `#5B554D` | `gullLys` `#FBEBCB` | 6.26 | 4.5 | ✓ |
| `blekk2` `#5B554D` | `seglLys` `#E3ECE4` | 6.10 | 4.5 | ✓ |
| `segl` `#2F5446` | `papir` `#F4F1EA` | 7.51 | 4.5 | ✓ |
| `segl` `#2F5446` | `papirLys` `#FBF9F4` | 8.06 | 4.5 | ✓ |
| `segl` `#2F5446` | `seglLys` `#E3ECE4` | 7.02 | 4.5 | ✓ |
| `asur` `#A3302A` | `papir` `#F4F1EA` | 6.18 | 4.5 | ✓ |
| `asur` `#A3302A` | `papirLys` `#FBF9F4` | 6.62 | 4.5 | ✓ |
| `asur` `#A3302A` | `gullLys` `#FBEBCB` | 5.92 | 4.5 | ✓ |
| `papirLys` `#FBF9F4` | `player1` `#A3302A` | 6.62 | 4.5 | ✓ |
| `papirLys` `#FBF9F4` | `player2` `#2F5446` | 8.06 | 4.5 | ✓ |
| `papirLys` `#FBF9F4` | `player3` `#1F3550` | 11.86 | 4.5 | ✓ |
| `papirLys` `#FBF9F4` | `player4` `#7A4B2A` | 6.96 | 4.5 | ✓ |
| `papirLys` `#FBF9F4` | `player5` `#5B3F6E` | 8.38 | 4.5 | ✓ |
| `papirLys` `#FBF9F4` | `player6` `#4C5B2E` | 7.02 | 4.5 | ✓ |
| `papirLys` `#FBF9F4` | `player7` `#76570F` | 6.36 | 4.5 | ✓ |
| `papirLys` `#FBF9F4` | `player8` `#3B4A55` | 8.69 | 4.5 | ✓ |
| `ullBlekk` `#FBF9F4` | `ull` `#B5352F` | 5.68 | 4.5 | ✓ |
| `blekk` `#25211C` | `havre` `#E9E2D3` | 12.40 | 4.5 | ✓ |
| `blekk2` `#5B554D` | `havre` `#E9E2D3` | 5.71 | 4.5 | ✓ |
| `asur` `#A3302A` | `havre` `#E9E2D3` | 5.40 | 4.5 | ✓ |
| `segl` `#2F5446` | `gullLys` `#FBEBCB` | 7.20 | 4.5 | ✓ |

Non-text: gull on papir measures 1.45:1, so every gold surface on paper carries a 1.5 px blekk outline.

### Motion

Soft springs, slow snow. Reduced Motion: still snow, matchsticks appear at once, the star simply shows.

| Beat | Values | Note |
|---|---|---|
| `stjerne` | duration 460ms, ease cubic-bezier(.34,1.4,.64,1) | The knitted star settles on the truth (13) |
| `snoe` | duration 16000ms | One snowfall cycle on Home |
| `fyrstikk` | duration 240ms, ease cubic-bezier(.3,.7,.4,1) | A matchstick laid down per point (14) |
| `flamme` | duration 2800ms, ease ease-in-out | The candle's glow breathes around the truth (13) |

## Look: Høylytt / Out Loud (`skins.hoylytt`, extends protokoll)

Emitted as `:root[data-skin="protokoll"][data-look="hoylytt"]`; switched by `?skin=hoylytt` or the Stil control (screens 18, 19). Every protokoll rule still applies; this block re-declares each `--pk-` role and adds its own parts under `--hl-`. Source: .design/looks/spec.md §Høylytt.

> The phone you can read from across the room: each phase of the game is one flat colour, and the word is set huge.

| Token | Hex | Role |
|---|---|---|
| `--pk-papir` | `#FFFFFF` | Page ground |
| `--pk-papir-lys` | `#F2F2EF` | Entries, ballot rows, inputs |
| `--pk-papir-linje` | `#E2E2DE` | Rules, sunken fills, disabled plates |
| `--pk-blekk` | `#0A0A0A` | Text, strikes, outlines |
| `--pk-blekk2` | `#4A4A48` | Secondary text |
| `--pk-eik` | `#0A0A0A` | Home ground, secret card, handover |
| `--pk-eik2` | `#1F1F1F` | Raised surface on eik |
| `--pk-eik-dempet` | `#B5B5B0` | Secondary text on eik |
| `--pk-gull` | `#FFD400` | Your turn, lights, the accent on eik |
| `--pk-gull-hover` | `#FFDD33` | Accent hover |
| `--pk-gull-trykk` | `#F0C400` | Accent pressed |
| `--pk-gull-lys` | `#FFF2A8` | Holder band when it is you, selected ballot |
| `--pk-segl` | `#0A0A0A` | The truth |
| `--pk-segl-lys` | `#FFE3D9` | Truth row |
| `--pk-asur` | `#2B50FF` | Game master, GM decoy, focus ring |
| `--pk-paa-gull` | `#0A0A0A` | Text on gull |
| `--pk-paa-eik` | `#FFFFFF` | Text on eik |
| `--hl-gul` | `#FFD400` | Writing (08–10): the whole field |
| `--hl-gul-blekk` | `#0A0A0A` | Text on gul |
| `--hl-blaa` | `#2B50FF` | Voting (11–12): the whole field |
| `--hl-blaa-blekk` | `#FFFFFF` | Text on blaa |
| `--hl-signal` | `#FF4D1F` | Home, the board (14), and the flood when the truth lands (13) |
| `--hl-signal-blekk` | `#0A0A0A` | Text on signal |
| `--hl-natt` | `#0A0A0A` | The reveal (13) before the truth lands |
| `--hl-natt-blekk` | `#FFFFFF` | Text on natt |
| `--hl-kort` | `#FFFFFF` | Cards and entries on a coloured field |

| Seat | Tincture | Hex | Partition |
|---|---|---|---|
| 1 |  | `#2B50FF` | helt |
| 2 |  | `#D41E1E` | kløvd |
| 3 |  | `#0B7A3E` | delt |
| 4 |  | `#7A2BD9` | skrådelt |
| 5 |  | `#B84A00` | skråkløvd |
| 6 |  | `#111111` | kvadrert |
| 7 |  | `#007480` | sparre |
| 8 |  | `#C2187A` | ginnet |

Display: **Archivo** — The word and titles, in the extra-condensed black cut, so a long word still fits a phone at full size. Body: **Archivo** — Everything read; 400 and 700. One family for the whole look.

Type scale, radius and stroke: inherited from protokoll.

### Contrast (WCAG 2.1: text 4.5:1, or the pair's own floor; a pair under its floor fails the build)

| Foreground | Background | Ratio | Floor | Pass |
|---|---|---|---|---|
| `paaGull` `#0A0A0A` | `gull` `#FFD400` | 13.83 | 4.5 | ✓ |
| `paaGull` `#0A0A0A` | `gullHover` `#FFDD33` | 14.75 | 4.5 | ✓ |
| `paaGull` `#0A0A0A` | `gullTrykk` `#F0C400` | 11.88 | 4.5 | ✓ |
| `paaEik` `#FFFFFF` | `eik` `#0A0A0A` | 19.80 | 4.5 | ✓ |
| `paaEik` `#FFFFFF` | `eik2` `#1F1F1F` | 16.48 | 4.5 | ✓ |
| `eikDempet` `#B5B5B0` | `eik` `#0A0A0A` | 9.62 | 4.5 | ✓ |
| `eikDempet` `#B5B5B0` | `eik2` `#1F1F1F` | 8.01 | 4.5 | ✓ |
| `gull` `#FFD400` | `eik` `#0A0A0A` | 13.83 | 4.5 | ✓ |
| `blekk` `#0A0A0A` | `papir` `#FFFFFF` | 19.80 | 4.5 | ✓ |
| `blekk` `#0A0A0A` | `papirLys` `#F2F2EF` | 17.65 | 4.5 | ✓ |
| `blekk` `#0A0A0A` | `papirLinje` `#E2E2DE` | 15.24 | 4.5 | ✓ |
| `blekk` `#0A0A0A` | `gullLys` `#FFF2A8` | 17.46 | 4.5 | ✓ |
| `blekk` `#0A0A0A` | `seglLys` `#FFE3D9` | 16.25 | 4.5 | ✓ |
| `blekk2` `#4A4A48` | `papir` `#FFFFFF` | 8.88 | 4.5 | ✓ |
| `blekk2` `#4A4A48` | `papirLys` `#F2F2EF` | 7.92 | 4.5 | ✓ |
| `blekk2` `#4A4A48` | `papirLinje` `#E2E2DE` | 6.84 | 4.5 | ✓ |
| `blekk2` `#4A4A48` | `gullLys` `#FFF2A8` | 7.83 | 4.5 | ✓ |
| `blekk2` `#4A4A48` | `seglLys` `#FFE3D9` | 7.29 | 4.5 | ✓ |
| `segl` `#0A0A0A` | `papir` `#FFFFFF` | 19.80 | 4.5 | ✓ |
| `segl` `#0A0A0A` | `papirLys` `#F2F2EF` | 17.65 | 4.5 | ✓ |
| `segl` `#0A0A0A` | `seglLys` `#FFE3D9` | 16.25 | 4.5 | ✓ |
| `asur` `#2B50FF` | `papir` `#FFFFFF` | 5.68 | 4.5 | ✓ |
| `asur` `#2B50FF` | `papirLys` `#F2F2EF` | 5.07 | 4.5 | ✓ |
| `asur` `#2B50FF` | `gullLys` `#FFF2A8` | 5.01 | 4.5 | ✓ |
| `papirLys` `#F2F2EF` | `player1` `#2B50FF` | 5.07 | 4.5 | ✓ |
| `papirLys` `#F2F2EF` | `player2` `#D41E1E` | 4.68 | 4.5 | ✓ |
| `papirLys` `#F2F2EF` | `player3` `#0B7A3E` | 4.84 | 4.5 | ✓ |
| `papirLys` `#F2F2EF` | `player4` `#7A2BD9` | 5.90 | 4.5 | ✓ |
| `papirLys` `#F2F2EF` | `player5` `#B84A00` | 4.66 | 4.5 | ✓ |
| `papirLys` `#F2F2EF` | `player6` `#111111` | 16.84 | 4.5 | ✓ |
| `papirLys` `#F2F2EF` | `player7` `#007480` | 4.91 | 4.5 | ✓ |
| `papirLys` `#F2F2EF` | `player8` `#C2187A` | 5.05 | 4.5 | ✓ |
| `gulBlekk` `#0A0A0A` | `gul` `#FFD400` | 13.83 | 4.5 | ✓ |
| `blaaBlekk` `#FFFFFF` | `blaa` `#2B50FF` | 5.68 | 4.5 | ✓ |
| `signalBlekk` `#0A0A0A` | `signal` `#FF4D1F` | 5.97 | 4.5 | ✓ |
| `nattBlekk` `#FFFFFF` | `natt` `#0A0A0A` | 19.80 | 4.5 | ✓ |
| `blekk` `#0A0A0A` | `kort` `#FFFFFF` | 19.80 | 4.5 | ✓ |
| `blekk2` `#4A4A48` | `kort` `#FFFFFF` | 8.88 | 4.5 | ✓ |
| `asur` `#2B50FF` | `kort` `#FFFFFF` | 5.68 | 4.5 | ✓ |

Non-text: gull on papir measures 1.43:1, so every gold surface on paper carries a 1.5 px blekk outline.

### Motion

One motion: the field changes colour with the phase. Reduced Motion: the colour simply changes.

| Beat | Values | Note |
|---|---|---|
| `felt` | duration 200ms, ease ease-out | The field cross-fades when the phase changes, including the flood to signal when the truth lands (13) |

## Look: Utslag / Needle (`skins.utslag`, extends protokoll)

Emitted as `:root[data-skin="protokoll"][data-look="utslag"]`; switched by `?skin=utslag` or the Stil control (screens 18, 19). Every protokoll rule still applies; this block re-declares each `--pk-` role and adds its own parts under `--ut-`. Source: .design/looks/spec.md §Utslag.

> The game as a lie detector: one hairline on chart paper, one graphite ink and one red needle. The needle lies flat on the truth and spikes on a lie.

| Token | Hex | Role |
|---|---|---|
| `--pk-papir` | `#F7F5EF` | Page ground |
| `--pk-papir-lys` | `#FDFCF8` | Entries, ballot rows, inputs |
| `--pk-papir-linje` | `#E5E0D4` | Rules, sunken fills, disabled plates |
| `--pk-blekk` | `#1A1A1A` | Text, strikes, outlines |
| `--pk-blekk2` | `#5A5650` | Secondary text |
| `--pk-eik` | `#1A1A1A` | Home ground, secret card, handover |
| `--pk-eik2` | `#2B2A28` | Raised surface on eik |
| `--pk-eik-dempet` | `#B9B4A8` | Secondary text on eik |
| `--pk-gull` | `#D7261E` | Your turn, lights, the accent on eik |
| `--pk-gull-hover` | `#C0201A` | Accent hover |
| `--pk-gull-trykk` | `#A81B15` | Accent pressed |
| `--pk-gull-lys` | `#F6E1DE` | Holder band when it is you, selected ballot |
| `--pk-segl` | `#1A1A1A` | The truth |
| `--pk-segl-lys` | `#EEEBE3` | Truth row |
| `--pk-asur` | `#2B4C8C` | Game master, GM decoy, focus ring |
| `--pk-paa-gull` | `#FFFFFF` | Text on gull |
| `--pk-paa-eik` | `#F7F5EF` | Text on eik |
| `--ut-nal` | `#D7261E` | The needle: a lie's trace (13), the tallies (14), the main button |
| `--ut-nal-blekk` | `#FFFFFF` | Text on nal |
| `--ut-grafitt` | `#1A1A1A` | The pen at rest: the truth's flat trace (13), the room's line drawing |
| `--ut-rute` | `#EDCBBB` | Chart paper, the major grid line (decorative: no text relies on it) |
| `--ut-rute-fin` | `#F3DFD5` | Chart paper, the minor grid line (decorative) |

| Seat | Tincture | Hex | Partition |
|---|---|---|---|
| 1 |  | `#2D4E9C` | helt |
| 2 |  | `#9A3A12` | kløvd |
| 3 |  | `#2E6B3A` | delt |
| 4 |  | `#6A3F8F` | skrådelt |
| 5 |  | `#8A5A00` | skråkløvd |
| 6 |  | `#1A1A1A` | kvadrert |
| 7 |  | `#1F6A73` | sparre |
| 8 |  | `#9C2F63` | ginnet |

Display: **Instrument Serif** — The word and titles: a quiet serif, like the label on an instrument. 20 px and up. Body: **Instrument Sans** — Everything read; 400 and 700, tabular figures for every score.

Type scale, radius and stroke: inherited from protokoll.

### Contrast (WCAG 2.1: text 4.5:1, or the pair's own floor; a pair under its floor fails the build)

| Foreground | Background | Ratio | Floor | Pass |
|---|---|---|---|---|
| `paaGull` `#FFFFFF` | `gull` `#D7261E` | 5.02 | 4.5 | ✓ |
| `paaGull` `#FFFFFF` | `gullHover` `#C0201A` | 6.06 | 4.5 | ✓ |
| `paaGull` `#FFFFFF` | `gullTrykk` `#A81B15` | 7.41 | 4.5 | ✓ |
| `paaEik` `#F7F5EF` | `eik` `#1A1A1A` | 15.96 | 4.5 | ✓ |
| `paaEik` `#F7F5EF` | `eik2` `#2B2A28` | 13.15 | 4.5 | ✓ |
| `eikDempet` `#B9B4A8` | `eik` `#1A1A1A` | 8.42 | 4.5 | ✓ |
| `eikDempet` `#B9B4A8` | `eik2` `#2B2A28` | 6.94 | 4.5 | ✓ |
| `gull` `#D7261E` | `eik` `#1A1A1A` | 3.47 | 3 | ✓ |
| `blekk` `#1A1A1A` | `papir` `#F7F5EF` | 15.96 | 4.5 | ✓ |
| `blekk` `#1A1A1A` | `papirLys` `#FDFCF8` | 16.95 | 4.5 | ✓ |
| `blekk` `#1A1A1A` | `papirLinje` `#E5E0D4` | 13.21 | 4.5 | ✓ |
| `blekk` `#1A1A1A` | `gullLys` `#F6E1DE` | 13.88 | 4.5 | ✓ |
| `blekk` `#1A1A1A` | `seglLys` `#EEEBE3` | 14.61 | 4.5 | ✓ |
| `blekk2` `#5A5650` | `papir` `#F7F5EF` | 6.68 | 4.5 | ✓ |
| `blekk2` `#5A5650` | `papirLys` `#FDFCF8` | 7.10 | 4.5 | ✓ |
| `blekk2` `#5A5650` | `papirLinje` `#E5E0D4` | 5.53 | 4.5 | ✓ |
| `blekk2` `#5A5650` | `gullLys` `#F6E1DE` | 5.81 | 4.5 | ✓ |
| `blekk2` `#5A5650` | `seglLys` `#EEEBE3` | 6.12 | 4.5 | ✓ |
| `segl` `#1A1A1A` | `papir` `#F7F5EF` | 15.96 | 4.5 | ✓ |
| `segl` `#1A1A1A` | `papirLys` `#FDFCF8` | 16.95 | 4.5 | ✓ |
| `segl` `#1A1A1A` | `seglLys` `#EEEBE3` | 14.61 | 4.5 | ✓ |
| `asur` `#2B4C8C` | `papir` `#F7F5EF` | 7.66 | 4.5 | ✓ |
| `asur` `#2B4C8C` | `papirLys` `#FDFCF8` | 8.13 | 4.5 | ✓ |
| `asur` `#2B4C8C` | `gullLys` `#F6E1DE` | 6.66 | 4.5 | ✓ |
| `papirLys` `#FDFCF8` | `player1` `#2D4E9C` | 7.63 | 4.5 | ✓ |
| `papirLys` `#FDFCF8` | `player2` `#9A3A12` | 6.85 | 4.5 | ✓ |
| `papirLys` `#FDFCF8` | `player3` `#2E6B3A` | 6.24 | 4.5 | ✓ |
| `papirLys` `#FDFCF8` | `player4` `#6A3F8F` | 7.52 | 4.5 | ✓ |
| `papirLys` `#FDFCF8` | `player5` `#8A5A00` | 5.77 | 4.5 | ✓ |
| `papirLys` `#FDFCF8` | `player6` `#1A1A1A` | 16.95 | 4.5 | ✓ |
| `papirLys` `#FDFCF8` | `player7` `#1F6A73` | 6.07 | 4.5 | ✓ |
| `papirLys` `#FDFCF8` | `player8` `#9C2F63` | 6.82 | 4.5 | ✓ |
| `gull` `#D7261E` | `papir` `#F7F5EF` | 4.60 | 4.5 | ✓ |
| `nalBlekk` `#FFFFFF` | `nal` `#D7261E` | 5.02 | 4.5 | ✓ |
| `grafitt` `#1A1A1A` | `papir` `#F7F5EF` | 15.96 | 4.5 | ✓ |
| `grafitt` `#1A1A1A` | `papirLys` `#FDFCF8` | 16.95 | 4.5 | ✓ |

Non-text: gull on papir measures 4.60:1, so every gold surface on paper carries a 1.5 px blekk outline.

### Motion

The instrument is recording: the chart paper feeds slowly leftward on Home and the waiting screens, and a lie's trace writes on as it is revealed. Shape carries the meaning (flat or spiking), so colour is never needed. Reduced Motion: still paper, traces simply there.

| Beat | Values | Note |
|---|---|---|
| `mating` | duration 5000ms, cell 40px, ease linear | The chart paper feeds one major cell leftward (01, 10, 12), looping |
| `spor` | duration 900ms, ease cubic-bezier(.3,.7,.2,1) | A lie's needle trace writes on across the card top (13) |

## Look: Svart på hvitt / Black & White (`skins.svarthvitt`, extends protokoll)

Emitted as `:root[data-skin="protokoll"][data-look="svarthvitt"]`; switched by `?skin=svarthvitt` or the Stil control (screens 18, 19). Every protokoll rule still applies; this block re-declares each `--pk-` role and adds its own parts under `--sh-`. Source: .design/looks/spec.md §Svart på hvitt.

> A strict 1-bit interface: black and white and nothing between. What is proven is in black and white; everything else is a grey zone, and in 1-bit grey can only be a dither. The vote sits in the grey; the reveal snaps the truth to black on white.

| Token | Hex | Role |
|---|---|---|
| `--pk-papir` | `#FFFFFF` | Page ground |
| `--pk-papir-lys` | `#FFFFFF` | Entries, ballot rows, inputs |
| `--pk-papir-linje` | `#000000` | Rules and outlines: in 1-bit a line is black; the few fills Protokoll paints with it are redrawn in look-svarthvitt.css |
| `--pk-blekk` | `#000000` | Text, strikes, outlines, the main button on paper |
| `--pk-blekk2` | `#000000` | Secondary text: the same black, hierarchy comes from size and weight |
| `--pk-eik` | `#000000` | Home ground, secret card, handover |
| `--pk-eik2` | `#000000` | Raised surface on eik (outlined in white, there is no lighter black) |
| `--pk-eik-dempet` | `#FFFFFF` | Secondary text on eik |
| `--pk-gull` | `#FFFFFF` | The shields' partitions and the main button on black: white |
| `--pk-gull-hover` | `#FFFFFF` | Accent hover (no in-between) |
| `--pk-gull-trykk` | `#FFFFFF` | Accent pressed (the press inverts in CSS) |
| `--pk-gull-lys` | `#FFFFFF` | Holder band when it is you, selected ballot |
| `--pk-segl` | `#000000` | The truth |
| `--pk-segl-lys` | `#FFFFFF` | Truth row |
| `--pk-asur` | `#000000` | Game master, GM decoy, focus ring |
| `--pk-paa-gull` | `#000000` | Text on gull |
| `--pk-paa-eik` | `#FFFFFF` | Text on eik |
| `--sh-svart` | `#000000` | The ink of every dither: the grey zone is black dots on white |
| `--sh-hvitt` | `#FFFFFF` | The paper of every dither |

| Seat | Tincture | Hex | Partition |
|---|---|---|---|
| 1 | Svart | `#000000` | helt |
| 2 | Svart | `#000000` | kløvd |
| 3 | Svart | `#000000` | delt |
| 4 | Svart | `#000000` | skrådelt |
| 5 | Svart | `#000000` | skråkløvd |
| 6 | Svart | `#000000` | kvadrert |
| 7 | Svart | `#000000` | sparre |
| 8 | Svart | `#000000` | ginnet |

Display: **Hanken Grotesk** — The word and titles in the 800 cut: black type that holds its shape at any size. Body: **Hanken Grotesk** — Everything read; 400 and 700. One family for the whole look.

Radius: plate 0 px · button 0 px · chip 0 px. Stroke: hair 2 px · gold 2 px.

### Contrast (WCAG 2.1: text 4.5:1, or the pair's own floor; a pair under its floor fails the build)

| Foreground | Background | Ratio | Floor | Pass |
|---|---|---|---|---|
| `paaGull` `#000000` | `gull` `#FFFFFF` | 21.00 | 4.5 | ✓ |
| `paaGull` `#000000` | `gullHover` `#FFFFFF` | 21.00 | 4.5 | ✓ |
| `paaGull` `#000000` | `gullTrykk` `#FFFFFF` | 21.00 | 4.5 | ✓ |
| `paaEik` `#FFFFFF` | `eik` `#000000` | 21.00 | 4.5 | ✓ |
| `paaEik` `#FFFFFF` | `eik2` `#000000` | 21.00 | 4.5 | ✓ |
| `eikDempet` `#FFFFFF` | `eik` `#000000` | 21.00 | 4.5 | ✓ |
| `eikDempet` `#FFFFFF` | `eik2` `#000000` | 21.00 | 4.5 | ✓ |
| `gull` `#FFFFFF` | `eik` `#000000` | 21.00 | 3 | ✓ |
| `blekk` `#000000` | `papir` `#FFFFFF` | 21.00 | 4.5 | ✓ |
| `blekk` `#000000` | `papirLys` `#FFFFFF` | 21.00 | 4.5 | ✓ |
| `blekk` `#000000` | `gullLys` `#FFFFFF` | 21.00 | 4.5 | ✓ |
| `blekk` `#000000` | `seglLys` `#FFFFFF` | 21.00 | 4.5 | ✓ |
| `blekk2` `#000000` | `papir` `#FFFFFF` | 21.00 | 4.5 | ✓ |
| `blekk2` `#000000` | `papirLys` `#FFFFFF` | 21.00 | 4.5 | ✓ |
| `segl` `#000000` | `papir` `#FFFFFF` | 21.00 | 4.5 | ✓ |
| `segl` `#000000` | `seglLys` `#FFFFFF` | 21.00 | 4.5 | ✓ |
| `asur` `#000000` | `papir` `#FFFFFF` | 21.00 | 4.5 | ✓ |
| `papirLinje` `#000000` | `papir` `#FFFFFF` | 21.00 | 3 | ✓ |
| `papirLys` `#FFFFFF` | `player1` `#000000` | 21.00 | 4.5 | ✓ |
| `papirLys` `#FFFFFF` | `player2` `#000000` | 21.00 | 4.5 | ✓ |
| `papirLys` `#FFFFFF` | `player3` `#000000` | 21.00 | 4.5 | ✓ |
| `papirLys` `#FFFFFF` | `player4` `#000000` | 21.00 | 4.5 | ✓ |
| `papirLys` `#FFFFFF` | `player5` `#000000` | 21.00 | 4.5 | ✓ |
| `papirLys` `#FFFFFF` | `player6` `#000000` | 21.00 | 4.5 | ✓ |
| `papirLys` `#FFFFFF` | `player7` `#000000` | 21.00 | 4.5 | ✓ |
| `papirLys` `#FFFFFF` | `player8` `#000000` | 21.00 | 4.5 | ✓ |
| `svart` `#000000` | `hvitt` `#FFFFFF` | 21.00 | 4.5 | ✓ |

Non-text: gull on papir measures 1.00:1, so every gold surface on paper carries a 1.5 px blekk outline.

### Motion

1-bit has no in-between, so nothing fades. One beat: when the truth lands its grey frame snaps to black, with one short invert flash like a camera's. Reduced Motion: the frame is simply black.

| Beat | Values | Note |
|---|---|---|
| `snap` | duration 80ms, ease steps(1, end) | The truth's frame snaps from the grey zone to solid black, flashing inverted for one 80 ms beat (13) |

## Look: Kryssord / Crossword (`skins.kryssord`, extends protokoll)

Emitted as `:root[data-skin="protokoll"][data-look="kryssord"]`; switched by `?skin=kryssord` or the Stil control (screens 18, 19). Every protokoll rule still applies; this block re-declares each `--pk-` role and adds its own parts under `--kr-`. Source: .design/looks/spec.md §Kryssord.

> A crossword turned inside out: the answer is printed in the squares and every player writes the clue. The word sits one letter per square, the definitions are clue cells, and on the reveal the solver's ballpoint rings the right one.

| Token | Hex | Role |
|---|---|---|
| `--pk-papir` | `#F7F5EE` | Page ground: newsprint |
| `--pk-papir-lys` | `#FFFFFF` | Answer cells, entries, inputs |
| `--pk-papir-linje` | `#D9D5C9` | Rules, sunken fills, disabled plates |
| `--pk-blekk` | `#111111` | Print: text, the grid, outlines |
| `--pk-blekk2` | `#4F4C45` | Secondary text |
| `--pk-eik` | `#111111` | The black squares: home ground, secret card, handover |
| `--pk-eik2` | `#2A2A2A` | Raised surface on eik |
| `--pk-eik-dempet` | `#B9B5AB` | Secondary text on eik |
| `--pk-gull` | `#FFE14A` | The clue colour at full strength: the accent on eik and the shields' partitions (on paper the main button is the ballpoint, redrawn in look-kryssord.css) |
| `--pk-gull-hover` | `#FFE873` | Accent hover |
| `--pk-gull-trykk` | `#F5D21C` | Accent pressed |
| `--pk-gull-lys` | `#FFF4B8` | Holder band when it is you, the board's leader |
| `--pk-segl` | `#1F3FB4` | The truth: the solver's ballpoint |
| `--pk-segl-lys` | `#EBEEFA` | Truth row: the faintest wash of the pen |
| `--pk-asur` | `#111111` | Game master, GM decoy, focus ring: print black, the constructor's own hand |
| `--pk-paa-gull` | `#111111` | Text on gull |
| `--pk-paa-eik` | `#FFFFFF` | Text on eik |
| `--kr-rute` | `#FFFFFF` | An answer square: one letter of the word |
| `--kr-gitter` | `#111111` | The grid between the squares |
| `--kr-ledetekst` | `#FFF4B8` | A clue cell: every definition on 11 and 13 sits in one |
| `--kr-penn` | `#1F3FB4` | The ballpoint: the main button on paper, the ring around the truth, the selected clue |
| `--kr-penn-blekk` | `#FFFFFF` | Text on penn |

| Seat | Tincture | Hex | Partition |
|---|---|---|---|
| 1 | Blå | `#1E4FA0` | helt |
| 2 | Rød | `#C2261F` | kløvd |
| 3 | Grønn | `#1B7340` | delt |
| 4 | Fiolett | `#6A3D9A` | skrådelt |
| 5 | Rust | `#A84E00` | skråkløvd |
| 6 | Svart | `#222222` | kvadrert |
| 7 | Petrol | `#00707A` | sparre |
| 8 | Magenta | `#B0186E` | ginnet |

Display: **IBM Plex Sans Condensed** — Titles in the 600 cut: a puzzle page's headings, condensed so they never crowd the grid. Body: **IBM Plex Sans Condensed** — Clues and interface; 400 and 700. Celle (`--kr-font-celle`): **IBM Plex Mono** — Only the letters in squares (the word, the room code): monospace because each letter must fill exactly one cell. Nowhere else.

Radius: plate 0 px · button 0 px · chip 0 px. Stroke: hair 2 px · gold 2 px.

### Contrast (WCAG 2.1: text 4.5:1, or the pair's own floor; a pair under its floor fails the build)

| Foreground | Background | Ratio | Floor | Pass |
|---|---|---|---|---|
| `paaGull` `#111111` | `gull` `#FFE14A` | 14.50 | 4.5 | ✓ |
| `paaGull` `#111111` | `gullHover` `#FFE873` | 15.32 | 4.5 | ✓ |
| `paaGull` `#111111` | `gullTrykk` `#F5D21C` | 12.69 | 4.5 | ✓ |
| `paaEik` `#FFFFFF` | `eik` `#111111` | 18.88 | 4.5 | ✓ |
| `paaEik` `#FFFFFF` | `eik2` `#2A2A2A` | 14.35 | 4.5 | ✓ |
| `eikDempet` `#B9B5AB` | `eik` `#111111` | 9.23 | 4.5 | ✓ |
| `eikDempet` `#B9B5AB` | `eik2` `#2A2A2A` | 7.01 | 4.5 | ✓ |
| `gull` `#FFE14A` | `eik` `#111111` | 14.50 | 4.5 | ✓ |
| `blekk` `#111111` | `papir` `#F7F5EE` | 17.31 | 4.5 | ✓ |
| `blekk` `#111111` | `papirLys` `#FFFFFF` | 18.88 | 4.5 | ✓ |
| `blekk` `#111111` | `papirLinje` `#D9D5C9` | 12.87 | 4.5 | ✓ |
| `blekk` `#111111` | `gullLys` `#FFF4B8` | 16.98 | 4.5 | ✓ |
| `blekk` `#111111` | `seglLys` `#EBEEFA` | 16.31 | 4.5 | ✓ |
| `blekk2` `#4F4C45` | `papir` `#F7F5EE` | 7.85 | 4.5 | ✓ |
| `blekk2` `#4F4C45` | `papirLys` `#FFFFFF` | 8.56 | 4.5 | ✓ |
| `blekk2` `#4F4C45` | `gullLys` `#FFF4B8` | 7.70 | 4.5 | ✓ |
| `segl` `#1F3FB4` | `papir` `#F7F5EE` | 7.93 | 4.5 | ✓ |
| `segl` `#1F3FB4` | `papirLys` `#FFFFFF` | 8.65 | 4.5 | ✓ |
| `segl` `#1F3FB4` | `seglLys` `#EBEEFA` | 7.47 | 4.5 | ✓ |
| `segl` `#1F3FB4` | `gullLys` `#FFF4B8` | 7.78 | 4.5 | ✓ |
| `asur` `#111111` | `papir` `#F7F5EE` | 17.31 | 4.5 | ✓ |
| `asur` `#111111` | `papirLys` `#FFFFFF` | 18.88 | 4.5 | ✓ |
| `papirLys` `#FFFFFF` | `player1` `#1E4FA0` | 7.83 | 4.5 | ✓ |
| `papirLys` `#FFFFFF` | `player2` `#C2261F` | 5.85 | 4.5 | ✓ |
| `papirLys` `#FFFFFF` | `player3` `#1B7340` | 5.88 | 4.5 | ✓ |
| `papirLys` `#FFFFFF` | `player4` `#6A3D9A` | 7.64 | 4.5 | ✓ |
| `papirLys` `#FFFFFF` | `player5` `#A84E00` | 5.59 | 4.5 | ✓ |
| `papirLys` `#FFFFFF` | `player6` `#222222` | 15.91 | 4.5 | ✓ |
| `papirLys` `#FFFFFF` | `player7` `#00707A` | 5.84 | 4.5 | ✓ |
| `papirLys` `#FFFFFF` | `player8` `#B0186E` | 6.56 | 4.5 | ✓ |
| `gitter` `#111111` | `papir` `#F7F5EE` | 17.31 | 3 | ✓ |
| `gitter` `#111111` | `rute` `#FFFFFF` | 18.88 | 4.5 | ✓ |
| `gitter` `#111111` | `ledetekst` `#FFF4B8` | 16.98 | 4.5 | ✓ |
| `blekk` `#111111` | `ledetekst` `#FFF4B8` | 16.98 | 4.5 | ✓ |
| `blekk2` `#4F4C45` | `ledetekst` `#FFF4B8` | 7.70 | 4.5 | ✓ |
| `penn` `#1F3FB4` | `papir` `#F7F5EE` | 7.93 | 4.5 | ✓ |
| `penn` `#1F3FB4` | `rute` `#FFFFFF` | 8.65 | 4.5 | ✓ |
| `penn` `#1F3FB4` | `ledetekst` `#FFF4B8` | 7.78 | 4.5 | ✓ |
| `pennBlekk` `#FFFFFF` | `penn` `#1F3FB4` | 8.65 | 4.5 | ✓ |

Non-text: gull on papir measures 1.19:1, so every gold surface on paper carries a 1.5 px blekk outline.

### Motion

Two beats, both in the solver's hand. The word fills in one square at a time when you write (09), and the ballpoint rings the truth when it lands (13). Reduced Motion: the letters and the ring are simply there.

| Beat | Values | Note |
|---|---|---|
| `fyll` | duration 70ms, ease linear | Per letter: the word fills its squares one at a time, steps(var(--len)) over --len × 70 ms (09) |
| `ring` | duration 560ms, ease cubic-bezier(0.3, 0.1, 0.2, 1) | The ballpoint draws its loop around the truth, quick to start and slowing to close, after the truth has risen (13) |

## Look: Snakkeboble / Speech Bubble (`skins.snakkeboble`, extends protokoll)

Emitted as `:root[data-skin="protokoll"][data-look="snakkeboble"]`; switched by `?skin=snakkeboble` or the Stil control (screens 18, 19). Every protokoll rule still applies; this block re-declares each `--pk-` role and adds its own parts under `--sb-`. Source: .design/looks/spec.md §Snakkeboble.

> A comic page in clear line. Players speak in speech balloons, which can lie; the game speaks only in yellow caption boxes, the narrator's voice, which states facts. On the reveal the truth's balloon loses its tail, squares its corners and turns caption yellow: it was the narrator's line all along.

| Token | Hex | Role |
|---|---|---|
| `--pk-papir` | `#FFFCF2` | Page ground: the album's paper |
| `--pk-papir-lys` | `#FFFFFF` | Balloons, entries, inputs |
| `--pk-papir-linje` | `#E4DECF` | Gutters, sunken fills, disabled plates |
| `--pk-blekk` | `#151515` | The one ink: text and every outline, one line weight |
| `--pk-blekk2` | `#4A463F` | Secondary text |
| `--pk-eik` | `#151515` | The black panel: home ground, secret card, handover |
| `--pk-eik2` | `#2C2C2C` | Raised surface on the black panel |
| `--pk-eik-dempet` | `#BFB8A8` | Secondary text on the black panel |
| `--pk-gull` | `#FFD93D` | Caption yellow at full strength: the accent on the black panel and the shields' partitions (on paper the main button is the flat red, redrawn in look-snakkeboble.css) |
| `--pk-gull-hover` | `#FFE266` | Accent hover |
| `--pk-gull-trykk` | `#F2C813` | Accent pressed |
| `--pk-gull-lys` | `#FFF0A8` | Holder band when it is you, the board's leader |
| `--pk-segl` | `#1D4F9C` | The truth's words: «Sant» and its tally, in the clear-line blue |
| `--pk-segl-lys` | `#E7EEF9` | Faint blue wash, unused by the reveal (the truth turns caption yellow) |
| `--pk-asur` | `#151515` | Game master, GM decoy, focus ring: the same ink, the narrator's own hand |
| `--pk-paa-gull` | `#151515` | Text on gull |
| `--pk-paa-eik` | `#FFFFFF` | Text on eik |
| `--sb-boble` | `#FFFFFF` | A speech balloon: every definition on 11 and 13, the answer field on 09 |
| `--sb-strek` | `#151515` | The clear line: balloon outlines, tails, panel borders |
| `--sb-tekstboks` | `#FFD93D` | The caption box, the narrator's voice: screen titles and, on the reveal, the truth |
| `--sb-rod` | `#D22A22` | The main button on paper: flat red, the one loud colour |
| `--sb-rod-blekk` | `#FFFFFF` | Text on rod |

| Seat | Tincture | Hex | Partition |
|---|---|---|---|
| 1 | Blå | `#1D4F9C` | helt |
| 2 | Rød | `#C8261E` | kløvd |
| 3 | Grønn | `#1D7A3B` | delt |
| 4 | Fiolett | `#6B3FA0` | skrådelt |
| 5 | Oransje | `#AD4A00` | skråkløvd |
| 6 | Svart | `#222222` | kvadrert |
| 7 | Petrol | `#00707C` | sparre |
| 8 | Magenta | `#B0175E` | ginnet |

Display: **Shantell Sans** — The lettering: one static cut (weight 600, a little informal) for titles, the word, letters and every balloon and caption. Nothing else is lettered. Body: **Atkinson Hyperlegible** — The interface; 400 and 700.

Radius: plate 0 px · button 0 px · chip 999 px · boble 26 px. Stroke: hair 2 px · gold 2 px.

### Contrast (WCAG 2.1: text 4.5:1, or the pair's own floor; a pair under its floor fails the build)

| Foreground | Background | Ratio | Floor | Pass |
|---|---|---|---|---|
| `paaGull` `#151515` | `gull` `#FFD93D` | 13.26 | 4.5 | ✓ |
| `paaGull` `#151515` | `gullHover` `#FFE266` | 14.19 | 4.5 | ✓ |
| `paaGull` `#151515` | `gullTrykk` `#F2C813` | 11.35 | 4.5 | ✓ |
| `paaEik` `#FFFFFF` | `eik` `#151515` | 18.26 | 4.5 | ✓ |
| `paaEik` `#FFFFFF` | `eik2` `#2C2C2C` | 13.97 | 4.5 | ✓ |
| `eikDempet` `#BFB8A8` | `eik` `#151515` | 9.25 | 4.5 | ✓ |
| `eikDempet` `#BFB8A8` | `eik2` `#2C2C2C` | 7.07 | 4.5 | ✓ |
| `gull` `#FFD93D` | `eik` `#151515` | 13.26 | 4.5 | ✓ |
| `blekk` `#151515` | `papir` `#FFFCF2` | 17.79 | 4.5 | ✓ |
| `blekk` `#151515` | `papirLys` `#FFFFFF` | 18.26 | 4.5 | ✓ |
| `blekk` `#151515` | `papirLinje` `#E4DECF` | 13.61 | 4.5 | ✓ |
| `blekk` `#151515` | `gullLys` `#FFF0A8` | 15.90 | 4.5 | ✓ |
| `blekk` `#151515` | `seglLys` `#E7EEF9` | 15.65 | 4.5 | ✓ |
| `blekk2` `#4A463F` | `papir` `#FFFCF2` | 9.14 | 4.5 | ✓ |
| `blekk2` `#4A463F` | `papirLys` `#FFFFFF` | 9.38 | 4.5 | ✓ |
| `blekk2` `#4A463F` | `gullLys` `#FFF0A8` | 8.16 | 4.5 | ✓ |
| `blekk2` `#4A463F` | `tekstboks` `#FFD93D` | 6.81 | 4.5 | ✓ |
| `segl` `#1D4F9C` | `papir` `#FFFCF2` | 7.72 | 4.5 | ✓ |
| `segl` `#1D4F9C` | `papirLys` `#FFFFFF` | 7.92 | 4.5 | ✓ |
| `segl` `#1D4F9C` | `seglLys` `#E7EEF9` | 6.79 | 4.5 | ✓ |
| `segl` `#1D4F9C` | `gullLys` `#FFF0A8` | 6.90 | 4.5 | ✓ |
| `segl` `#1D4F9C` | `tekstboks` `#FFD93D` | 5.75 | 4.5 | ✓ |
| `asur` `#151515` | `papir` `#FFFCF2` | 17.79 | 4.5 | ✓ |
| `asur` `#151515` | `papirLys` `#FFFFFF` | 18.26 | 4.5 | ✓ |
| `papirLys` `#FFFFFF` | `player1` `#1D4F9C` | 7.92 | 4.5 | ✓ |
| `papirLys` `#FFFFFF` | `player2` `#C8261E` | 5.60 | 4.5 | ✓ |
| `papirLys` `#FFFFFF` | `player3` `#1D7A3B` | 5.39 | 4.5 | ✓ |
| `papirLys` `#FFFFFF` | `player4` `#6B3FA0` | 7.38 | 4.5 | ✓ |
| `papirLys` `#FFFFFF` | `player5` `#AD4A00` | 5.59 | 4.5 | ✓ |
| `papirLys` `#FFFFFF` | `player6` `#222222` | 15.91 | 4.5 | ✓ |
| `papirLys` `#FFFFFF` | `player7` `#00707C` | 5.82 | 4.5 | ✓ |
| `papirLys` `#FFFFFF` | `player8` `#B0175E` | 6.71 | 4.5 | ✓ |
| `strek` `#151515` | `papir` `#FFFCF2` | 17.79 | 3 | ✓ |
| `strek` `#151515` | `boble` `#FFFFFF` | 18.26 | 4.5 | ✓ |
| `strek` `#151515` | `tekstboks` `#FFD93D` | 13.26 | 4.5 | ✓ |
| `blekk` `#151515` | `boble` `#FFFFFF` | 18.26 | 4.5 | ✓ |
| `blekk` `#151515` | `tekstboks` `#FFD93D` | 13.26 | 4.5 | ✓ |
| `rod` `#D22A22` | `papir` `#FFFCF2` | 5.00 | 3 | ✓ |
| `rodBlekk` `#FFFFFF` | `rod` `#D22A22` | 5.13 | 4.5 | ✓ |

Non-text: gull on papir measures 1.34:1, so every gold surface on paper carries a 1.5 px blekk outline.

### Motion

Two beats, both a comic's. The balloons pop onto the ballot (11), and on the reveal the truth's balloon squares into a caption box (13). Reduced Motion: the balloons and the caption are simply there.

| Beat | Values | Note |
|---|---|---|
| `pop` | duration 300ms, ease cubic-bezier(0.34, 1.56, 0.64, 1) | A balloon pops in with a small overshoot, staggered like the base rise (11) |
| `tekstboks` | duration 280ms, ease cubic-bezier(0.34, 1.4, 0.64, 1) | The truth's tail retracts, its corners square and the fill turns caption yellow, after it has risen (13) |

## Look: Napp / Hooked (`skins.napp`, extends protokoll)

Emitted as `:root[data-skin="protokoll"][data-look="napp"]`; switched by `?skin=napp` or the Stil control (screens 18, 19). Every protokoll rule still applies; this block re-declares each `--pk-` role and adds its own parts under `--na-`. Source: .design/looks/spec.md §Napp.

> Lies are bait and the truth comes to the surface. Every claim lives under water, in the same tint, until it is proven. On the reveal each lie shows a red-and-white float: if anyone fell for it the float dips and a hook hangs by the players who bit; a lie nobody took keeps a calm float. The truth rises above the waterline, white and dry.

| Token | Hex | Role |
|---|---|---|
| `--pk-papir` | `#E8F2F4` | Page ground: the pale sea, the air just above the surface |
| `--pk-papir-lys` | `#F7FBFC` | Plates and inputs, a shade lighter than the sea |
| `--pk-papir-linje` | `#C3D9DE` | Hairlines, sunken fills, disabled plates |
| `--pk-blekk` | `#0D2B3E` | Deep-sea navy: text, outlines, and the main button on the light page (redrawn in look-napp.css) |
| `--pk-blekk2` | `#3B5767` | Secondary text |
| `--pk-eik` | `#0D2B3E` | The deep: home ground, secret card, handover |
| `--pk-eik2` | `#173D53` | Raised surface in the deep |
| `--pk-eik-dempet` | `#9CB8C3` | Secondary text in the deep |
| `--pk-gull` | `#FFFFFF` | Surfaced white: the accent in the deep (main button, hold ring, tagline) and the shields' partitions |
| `--pk-gull-hover` | `#E4F1F4` | Accent hover |
| `--pk-gull-trykk` | `#CCE2E8` | Accent pressed |
| `--pk-gull-lys` | `#C9E1E7` | The voter's pick, the board's leader: a light water tint |
| `--pk-segl` | `#0A5A82` | The truth's words: «Sant» and its tally, in clear sea blue |
| `--pk-segl-lys` | `#E0EFF5` | Faint blue wash |
| `--pk-asur` | `#1B4D6E` | Game master, GM decoy, focus ring: harbour blue |
| `--pk-paa-gull` | `#0D2B3E` | Text on gull |
| `--pk-paa-eik` | `#FFFFFF` | Text on eik |
| `--na-vann` | `#D2E5EA` | Under water: every claim on 11 and every lie on 13, all in the same tint |
| `--na-overflate` | `#4C8494` | The waterline: the wave under the top bar, the line under the word and under the surfaced truth, the ripples |
| `--na-flottor` | `#D2302A` | The float's red half, seen only on the reveal |
| `--na-flottor-hvit` | `#FFFFFF` | The float's white half |
| `--na-luft` | `#FFFFFF` | What has surfaced: the truth on 13, and the text on the navy main button |

| Seat | Tincture | Hex | Partition |
|---|---|---|---|
| 1 | Marine | `#1F4E79` | helt |
| 2 | Bøye | `#B0302A` | kløvd |
| 3 | Tare | `#2B6B4C` | delt |
| 4 | Kråkebolle | `#6A4799` | skrådelt |
| 5 | Rust | `#975000` | skråkløvd |
| 6 | Tjære | `#2A2A2A` | kvadrert |
| 7 | Fjord | `#0A6B75` | sparre |
| 8 | Anemone | `#9A2B67` | ginnet |

Display: **Atkinson Hyperlegible** — No new face. Atkinson at 700 for titles, the word and the truth; the water carries the look, not the letters. Body: **Atkinson Hyperlegible** — The interface; 400 and 700.

Radius: plate 4 px · button 4 px · chip 999 px. Stroke: hair 2 px · gold 2 px.

### Contrast (WCAG 2.1: text 4.5:1, or the pair's own floor; a pair under its floor fails the build)

| Foreground | Background | Ratio | Floor | Pass |
|---|---|---|---|---|
| `paaGull` `#0D2B3E` | `gull` `#FFFFFF` | 14.66 | 4.5 | ✓ |
| `paaGull` `#0D2B3E` | `gullHover` `#E4F1F4` | 12.70 | 4.5 | ✓ |
| `paaGull` `#0D2B3E` | `gullTrykk` `#CCE2E8` | 10.90 | 4.5 | ✓ |
| `paaEik` `#FFFFFF` | `eik` `#0D2B3E` | 14.66 | 4.5 | ✓ |
| `paaEik` `#FFFFFF` | `eik2` `#173D53` | 11.48 | 4.5 | ✓ |
| `eikDempet` `#9CB8C3` | `eik` `#0D2B3E` | 7.02 | 4.5 | ✓ |
| `eikDempet` `#9CB8C3` | `eik2` `#173D53` | 5.50 | 4.5 | ✓ |
| `gull` `#FFFFFF` | `eik` `#0D2B3E` | 14.66 | 4.5 | ✓ |
| `blekk` `#0D2B3E` | `papir` `#E8F2F4` | 12.87 | 4.5 | ✓ |
| `blekk` `#0D2B3E` | `papirLys` `#F7FBFC` | 14.08 | 4.5 | ✓ |
| `blekk` `#0D2B3E` | `papirLinje` `#C3D9DE` | 9.98 | 4.5 | ✓ |
| `blekk` `#0D2B3E` | `gullLys` `#C9E1E7` | 10.76 | 4.5 | ✓ |
| `blekk` `#0D2B3E` | `seglLys` `#E0EFF5` | 12.45 | 4.5 | ✓ |
| `blekk2` `#3B5767` | `papir` `#E8F2F4` | 6.72 | 4.5 | ✓ |
| `blekk2` `#3B5767` | `papirLys` `#F7FBFC` | 7.34 | 4.5 | ✓ |
| `blekk2` `#3B5767` | `gullLys` `#C9E1E7` | 5.61 | 4.5 | ✓ |
| `segl` `#0A5A82` | `papir` `#E8F2F4` | 6.59 | 4.5 | ✓ |
| `segl` `#0A5A82` | `papirLys` `#F7FBFC` | 7.21 | 4.5 | ✓ |
| `segl` `#0A5A82` | `seglLys` `#E0EFF5` | 6.37 | 4.5 | ✓ |
| `segl` `#0A5A82` | `gullLys` `#C9E1E7` | 5.51 | 4.5 | ✓ |
| `asur` `#1B4D6E` | `papir` `#E8F2F4` | 7.90 | 4.5 | ✓ |
| `asur` `#1B4D6E` | `papirLys` `#F7FBFC` | 8.64 | 4.5 | ✓ |
| `papirLys` `#F7FBFC` | `player1` `#1F4E79` | 8.32 | 4.5 | ✓ |
| `papirLys` `#F7FBFC` | `player2` `#B0302A` | 6.10 | 4.5 | ✓ |
| `papirLys` `#F7FBFC` | `player3` `#2B6B4C` | 6.09 | 4.5 | ✓ |
| `papirLys` `#F7FBFC` | `player4` `#6A4799` | 6.78 | 4.5 | ✓ |
| `papirLys` `#F7FBFC` | `player5` `#975000` | 5.82 | 4.5 | ✓ |
| `papirLys` `#F7FBFC` | `player6` `#2A2A2A` | 13.78 | 4.5 | ✓ |
| `papirLys` `#F7FBFC` | `player7` `#0A6B75` | 5.98 | 4.5 | ✓ |
| `papirLys` `#F7FBFC` | `player8` `#9A2B67` | 6.91 | 4.5 | ✓ |
| `blekk` `#0D2B3E` | `vann` `#D2E5EA` | 11.27 | 4.5 | ✓ |
| `blekk2` `#3B5767` | `vann` `#D2E5EA` | 5.88 | 4.5 | ✓ |
| `segl` `#0A5A82` | `vann` `#D2E5EA` | 5.77 | 4.5 | ✓ |
| `blekk` `#0D2B3E` | `luft` `#FFFFFF` | 14.66 | 4.5 | ✓ |
| `segl` `#0A5A82` | `luft` `#FFFFFF` | 7.51 | 4.5 | ✓ |
| `luft` `#FFFFFF` | `blekk` `#0D2B3E` | 14.66 | 4.5 | ✓ |
| `overflate` `#4C8494` | `papir` `#E8F2F4` | 3.66 | 3 | ✓ |
| `overflate` `#4C8494` | `vann` `#D2E5EA` | 3.20 | 3 | ✓ |
| `flottor` `#D2302A` | `vann` `#D2E5EA` | 3.85 | 3 | ✓ |
| `flottor` `#D2302A` | `papir` `#E8F2F4` | 4.39 | 3 | ✓ |
| `flottor` `#D2302A` | `luft` `#FFFFFF` | 5.00 | 3 | ✓ |

Non-text: gull on papir measures 1.14:1, so every gold surface on paper carries a 1.5 px blekk outline.

### Motion

Three beats, all water. The bite: a float that someone took dips under with a spring and leaves a ripple (13). The surfacing: the truth rises and the water drains from it (13). The drift: the waterline under the top bar moves slowly on Home and the two waiting screens. Reduced Motion: the dipped float, the ripple and the surfaced truth are simply there, and the line is still.

| Beat | Values | Note |
|---|---|---|
| `napp` | duration 520ms, ease cubic-bezier(0.34, 1.7, 0.6, 1) | The float is pulled under and bobs once, after the lie's verdict lands (13) |
| `overflate` | duration 560ms, ease cubic-bezier(0.22, 1, 0.36, 1) | The truth lifts from under the water and turns white, after it has risen (13) |
| `ring` | duration 900ms, ease cubic-bezier(0.2, 0.7, 0.3, 1) | One ripple ring spreading from a bite or from the surfaced truth |
| `bolge` | duration 14000ms, ease linear | One wave length of drift, looped on Home, WAIT and VOTEWAIT only |

## Look: Hull / Holes (`skins.hull`, extends protokoll)

Emitted as `:root[data-skin="protokoll"][data-look="hull"]`; switched by `?skin=hull` or the Stil control (screens 18, 19). Every protokoll rule still applies; this block re-declares each `--pk-` role and adds its own parts under `--hu-`. Source: .design/looks/spec.md §Hull.

> A lie is full of holes; the truth is whole. «Det er hull i forklaringen», a story full of holes, and the oath's «hele sannheten», the whole truth. Every claim is a solid black card until it is proven. On the reveal each lie is punched through: three holes open in it and the discs fall away. The truth stays whole and fills solid cobalt.

| Token | Hex | Role |
|---|---|---|
| `--pk-papir` | `#F1EEE7` | Bone page: what every hole shows |
| `--pk-papir-lys` | `#FAF8F3` | Plates and inputs, a shade lighter than the page |
| `--pk-papir-linje` | `#D6D1C6` | Hairlines, sunken fills, disabled plates |
| `--pk-blekk` | `#151515` | Near-black: text, outlines, and the main button on the light page (redrawn in look-hull.css) |
| `--pk-blekk2` | `#4A4741` | Secondary text |
| `--pk-eik` | `#151515` | The solid black panel: home ground, secret card, handover |
| `--pk-eik2` | `#262626` | Raised surface on the black panel |
| `--pk-eik-dempet` | `#A8A398` | Secondary text on the black panel |
| `--pk-gull` | `#F1EEE7` | Bone: the accent on the black panel (main button, hold ring, tagline) and the shields' partitions |
| `--pk-gull-hover` | `#E2DDD2` | Accent hover |
| `--pk-gull-trykk` | `#D3CDC0` | Accent pressed |
| `--pk-gull-lys` | `#E2DCCF` | The board's leader: a deeper bone |
| `--pk-segl` | `#2346C8` | The truth's words: «Sant» and its tally, in cobalt |
| `--pk-segl-lys` | `#DFE5F7` | Faint cobalt wash |
| `--pk-asur` | `#151515` | Game master, GM decoy, focus ring: near-black, told apart by the dashed line, not by a colour |
| `--pk-paa-gull` | `#151515` | Text on gull |
| `--pk-paa-eik` | `#F1EEE7` | Text on eik |
| `--hu-kort` | `#151515` | The solid card: every claim on 11, every lie on 13, and the disc punched out of it |
| `--hu-bein` | `#F1EEE7` | Bone type on the card and on cobalt, the box on a card, and the halo that keeps a crest legible on a dark card |
| `--hu-bein-dempet` | `#B9B3A6` | Secondary type on a black card |
| `--hu-kort-kant` | `#6B675F` | The tally track on a black card |
| `--hu-kobolt` | `#2346C8` | The whole truth: its fill on 13, and nothing else in the look |

| Seat | Tincture | Hex | Partition |
|---|---|---|---|
| 1 | Rød | `#B42B22` | helt |
| 2 | Grønn | `#2D7A3E` | kløvd |
| 3 | Purpur | `#7B3FA0` | delt |
| 4 | Oker | `#8F5B00` | skrådelt |
| 5 | Petrol | `#0F6E77` | skråkløvd |
| 6 | Magenta | `#A3266A` | kvadrert |
| 7 | Oliven | `#5F6B14` | sparre |
| 8 | Skifer | `#4F5B66` | ginnet |

Display: **Gloock** — No new face. Protokoll's own serif, at 400, for titles, the word and the truth: the serif of an oath. Body: **Atkinson Hyperlegible** — The interface; 400 and 700.

Radius: plate 3 px · button 3 px · chip 999 px. Stroke: hair 2 px · gold 2 px.

### Contrast (WCAG 2.1: text 4.5:1, or the pair's own floor; a pair under its floor fails the build)

| Foreground | Background | Ratio | Floor | Pass |
|---|---|---|---|---|
| `paaGull` `#151515` | `gull` `#F1EEE7` | 15.76 | 4.5 | ✓ |
| `paaGull` `#151515` | `gullHover` `#E2DDD2` | 13.48 | 4.5 | ✓ |
| `paaGull` `#151515` | `gullTrykk` `#D3CDC0` | 11.53 | 4.5 | ✓ |
| `paaEik` `#F1EEE7` | `eik` `#151515` | 15.76 | 4.5 | ✓ |
| `paaEik` `#F1EEE7` | `eik2` `#262626` | 13.06 | 4.5 | ✓ |
| `eikDempet` `#A8A398` | `eik` `#151515` | 7.27 | 4.5 | ✓ |
| `eikDempet` `#A8A398` | `eik2` `#262626` | 6.02 | 4.5 | ✓ |
| `gull` `#F1EEE7` | `eik` `#151515` | 15.76 | 4.5 | ✓ |
| `blekk` `#151515` | `papir` `#F1EEE7` | 15.76 | 4.5 | ✓ |
| `blekk` `#151515` | `papirLys` `#FAF8F3` | 17.21 | 4.5 | ✓ |
| `blekk` `#151515` | `papirLinje` `#D6D1C6` | 12.00 | 4.5 | ✓ |
| `blekk` `#151515` | `gullLys` `#E2DCCF` | 13.37 | 4.5 | ✓ |
| `blekk` `#151515` | `seglLys` `#DFE5F7` | 14.51 | 4.5 | ✓ |
| `blekk2` `#4A4741` | `papir` `#F1EEE7` | 7.99 | 4.5 | ✓ |
| `blekk2` `#4A4741` | `papirLys` `#FAF8F3` | 8.72 | 4.5 | ✓ |
| `blekk2` `#4A4741` | `gullLys` `#E2DCCF` | 6.78 | 4.5 | ✓ |
| `segl` `#2346C8` | `papir` `#F1EEE7` | 6.52 | 4.5 | ✓ |
| `segl` `#2346C8` | `papirLys` `#FAF8F3` | 7.11 | 4.5 | ✓ |
| `segl` `#2346C8` | `seglLys` `#DFE5F7` | 6.00 | 4.5 | ✓ |
| `segl` `#2346C8` | `gullLys` `#E2DCCF` | 5.53 | 4.5 | ✓ |
| `asur` `#151515` | `papir` `#F1EEE7` | 15.76 | 4.5 | ✓ |
| `asur` `#151515` | `papirLys` `#FAF8F3` | 17.21 | 4.5 | ✓ |
| `papirLys` `#FAF8F3` | `player1` `#B42B22` | 5.98 | 4.5 | ✓ |
| `papirLys` `#FAF8F3` | `player2` `#2D7A3E` | 4.99 | 4.5 | ✓ |
| `papirLys` `#FAF8F3` | `player3` `#7B3FA0` | 6.46 | 4.5 | ✓ |
| `papirLys` `#FAF8F3` | `player4` `#8F5B00` | 5.40 | 4.5 | ✓ |
| `papirLys` `#FAF8F3` | `player5` `#0F6E77` | 5.63 | 4.5 | ✓ |
| `papirLys` `#FAF8F3` | `player6` `#A3266A` | 6.50 | 4.5 | ✓ |
| `papirLys` `#FAF8F3` | `player7` `#5F6B14` | 5.50 | 4.5 | ✓ |
| `papirLys` `#FAF8F3` | `player8` `#4F5B66` | 6.55 | 4.5 | ✓ |
| `bein` `#F1EEE7` | `kort` `#151515` | 15.76 | 4.5 | ✓ |
| `beinDempet` `#B9B3A6` | `kort` `#151515` | 8.75 | 4.5 | ✓ |
| `bein` `#F1EEE7` | `kobolt` `#2346C8` | 6.52 | 4.5 | ✓ |
| `kortKant` `#6B675F` | `kort` `#151515` | 3.24 | 3 | ✓ |
| `bein` `#F1EEE7` | `kortKant` `#6B675F` | 4.86 | 3 | ✓ |
| `kobolt` `#2346C8` | `papir` `#F1EEE7` | 6.52 | 3 | ✓ |
| `kort` `#151515` | `papir` `#F1EEE7` | 15.76 | 3 | ✓ |

Non-text: gull on papir measures 1.00:1, so every gold surface on paper carries a 1.5 px blekk outline.

### Motion

Two beats, both on 13. The punch: each lie gets three holes, one after another, and the punched-out discs fall away behind it. The fill: the truth fills solid cobalt from its bottom edge up. Nothing else in the look moves. Reduced Motion: the holes are simply there and the truth is simply cobalt.

| Beat | Values | Note |
|---|---|---|
| `hull` | duration 170ms, ease cubic-bezier(0.3, 1.9, 0.5, 1), stagger 140ms | Each hole opens with a snap and a slight overshoot, a ring of light round its disc; three holes 140 ms apart, after the lie's verdict lands (13) |
| `skive` | duration 520ms, ease cubic-bezier(0.55, 0, 0.9, 0.45) | The punched-out disc drops away behind the card, shrinking, seen only through its hole (13) |
| `fyll` | duration 280ms, ease cubic-bezier(0.22, 1, 0.36, 1) | The truth fills with cobalt from the bottom edge up, after it has risen (13) |

## Look: Maska / Straight Face (`skins.maska`, extends protokoll)

Emitted as `:root[data-skin="protokoll"][data-look="maska"]`; switched by `?skin=maska` or the Stil control (screens 18, 19). Every protokoll rule still applies; this block re-declares each `--pk-` role and adds its own parts under `--ma-`. Source: .design/looks/spec.md §Maska.

> Bluffing is keeping a straight face: «å holde maska». During the vote every claim wears the same deadpan face. On the reveal the liars cannot hold it: a lie that fooled someone cracks into a guilty grin, a lie nobody bought winces, and both blush. The truth never had anything to hold, so it keeps its calm face and gives one small nod. The interface keeps a poker face too: greys only, so the only colour is people.

| Token | Hex | Role |
|---|---|---|
| `--pk-papir` | `#E6E4E0` | Warm grey page |
| `--pk-papir-lys` | `#FFFFFF` | White cards, plates and inputs |
| `--pk-papir-linje` | `#C9C6C0` | Hairlines, sunken fills, disabled plates |
| `--pk-blekk` | `#141414` | Black ink: text, outlines, every face's line, and the main button on the light page (redrawn in look-maska.css) |
| `--pk-blekk2` | `#4D4A45` | Secondary text |
| `--pk-eik` | `#242322` | Charcoal: home ground, secret card, handover |
| `--pk-eik2` | `#33322F` | Raised surface on charcoal |
| `--pk-eik-dempet` | `#AAA7A0` | Secondary text on charcoal |
| `--pk-gull` | `#FFFFFF` | White: the accent on charcoal (main button, hold ring, tagline) and the shields' partitions |
| `--pk-gull-hover` | `#EDEBE7` | Accent hover |
| `--pk-gull-trykk` | `#DCD9D3` | Accent pressed |
| `--pk-gull-lys` | `#D6D3CD` | The voter's pick, the board's leader: a deeper grey |
| `--pk-segl` | `#141414` | The truth's words: «Sant» and its tally, in black; the interface shows no colour |
| `--pk-segl-lys` | `#F2F1EE` | Faint grey wash |
| `--pk-asur` | `#141414` | Game master, GM decoy, focus ring: black, told apart by the dashed line, not by a colour |
| `--pk-paa-gull` | `#141414` | Text on gull |
| `--pk-paa-eik` | `#FFFFFF` | Text on eik |
| `--ma-strek` | `#141414` | The face's line: ring, eyes and mouth, the same 2 px ink as everything else |
| `--ma-ansikt` | `#FFFFFF` | The face's ground, the card's white |
| `--ma-rodme` | `#E26B7B` | The blush: the cheeks of a cracked lie on 13, and nowhere else |

| Seat | Tincture | Hex | Partition |
|---|---|---|---|
| 1 | Blå | `#2457C5` | helt |
| 2 | Grønn | `#2E7D32` | kløvd |
| 3 | Lilla | `#7B3FA0` | delt |
| 4 | Oransje | `#B8520A` | skrådelt |
| 5 | Rød | `#B3261E` | skråkløvd |
| 6 | Blågrønn | `#00796B` | kvadrert |
| 7 | Oker | `#8D6E00` | sparre |
| 8 | Magenta | `#A3266A` | ginnet |

Display: **Atkinson Hyperlegible** — No new face. Atkinson at 700 for titles, the word and the truth: neutral like signage, deadpan. Body: **Atkinson Hyperlegible** — The interface; 400 and 700.

Radius: plate 8 px · button 8 px · chip 999 px. Stroke: hair 2 px · gold 2 px.

### Contrast (WCAG 2.1: text 4.5:1, or the pair's own floor; a pair under its floor fails the build)

| Foreground | Background | Ratio | Floor | Pass |
|---|---|---|---|---|
| `paaGull` `#141414` | `gull` `#FFFFFF` | 18.42 | 4.5 | ✓ |
| `paaGull` `#141414` | `gullHover` `#EDEBE7` | 15.47 | 4.5 | ✓ |
| `paaGull` `#141414` | `gullTrykk` `#DCD9D3` | 13.08 | 4.5 | ✓ |
| `paaEik` `#FFFFFF` | `eik` `#242322` | 15.69 | 4.5 | ✓ |
| `paaEik` `#FFFFFF` | `eik2` `#33322F` | 12.82 | 4.5 | ✓ |
| `eikDempet` `#AAA7A0` | `eik` `#242322` | 6.53 | 4.5 | ✓ |
| `eikDempet` `#AAA7A0` | `eik2` `#33322F` | 5.34 | 4.5 | ✓ |
| `gull` `#FFFFFF` | `eik` `#242322` | 15.69 | 4.5 | ✓ |
| `blekk` `#141414` | `papir` `#E6E4E0` | 14.51 | 4.5 | ✓ |
| `blekk` `#141414` | `papirLys` `#FFFFFF` | 18.42 | 4.5 | ✓ |
| `blekk` `#141414` | `papirLinje` `#C9C6C0` | 10.81 | 4.5 | ✓ |
| `blekk` `#141414` | `gullLys` `#D6D3CD` | 12.33 | 4.5 | ✓ |
| `blekk` `#141414` | `seglLys` `#F2F1EE` | 16.31 | 4.5 | ✓ |
| `blekk2` `#4D4A45` | `papir` `#E6E4E0` | 6.95 | 4.5 | ✓ |
| `blekk2` `#4D4A45` | `papirLys` `#FFFFFF` | 8.82 | 4.5 | ✓ |
| `blekk2` `#4D4A45` | `gullLys` `#D6D3CD` | 5.90 | 4.5 | ✓ |
| `segl` `#141414` | `papir` `#E6E4E0` | 14.51 | 4.5 | ✓ |
| `segl` `#141414` | `papirLys` `#FFFFFF` | 18.42 | 4.5 | ✓ |
| `segl` `#141414` | `seglLys` `#F2F1EE` | 16.31 | 4.5 | ✓ |
| `segl` `#141414` | `gullLys` `#D6D3CD` | 12.33 | 4.5 | ✓ |
| `asur` `#141414` | `papir` `#E6E4E0` | 14.51 | 4.5 | ✓ |
| `asur` `#141414` | `papirLys` `#FFFFFF` | 18.42 | 4.5 | ✓ |
| `papirLys` `#FFFFFF` | `player1` `#2457C5` | 6.47 | 4.5 | ✓ |
| `papirLys` `#FFFFFF` | `player2` `#2E7D32` | 5.13 | 4.5 | ✓ |
| `papirLys` `#FFFFFF` | `player3` `#7B3FA0` | 6.86 | 4.5 | ✓ |
| `papirLys` `#FFFFFF` | `player4` `#B8520A` | 4.94 | 4.5 | ✓ |
| `papirLys` `#FFFFFF` | `player5` `#B3261E` | 6.54 | 4.5 | ✓ |
| `papirLys` `#FFFFFF` | `player6` `#00796B` | 5.32 | 4.5 | ✓ |
| `papirLys` `#FFFFFF` | `player7` `#8D6E00` | 4.81 | 4.5 | ✓ |
| `papirLys` `#FFFFFF` | `player8` `#A3266A` | 6.90 | 4.5 | ✓ |
| `strek` `#141414` | `ansikt` `#FFFFFF` | 18.42 | 3 | ✓ |
| `strek` `#141414` | `papir` `#E6E4E0` | 14.51 | 3 | ✓ |
| `rodme` `#E26B7B` | `ansikt` `#FFFFFF` | 3.17 | 3 | ✓ |

Non-text: gull on papir measures 1.27:1, so every gold surface on paper carries a 1.5 px blekk outline.

### Motion

Two beats, both on 13. The crack: a lie's mouth twitches twice and then sets, a grin if anyone fell for it and a wince if nobody did, and the blush comes up. The nod: the truth's face dips once. Nothing else in the look moves. Reduced Motion: the set mouths, the blush and the still face are simply there.

| Beat | Values | Note |
|---|---|---|
| `sprekk` | duration 420ms, ease ease-out | The mouth flips deadpan → cracked twice, then holds cracked; the blush fades in over the second half, after the lie's verdict lands (13) |
| `nikk` | duration 300ms, ease cubic-bezier(0.37, 0, 0.63, 1), drop 3px | The truth's face dips 3 px and comes back, once, after it has risen (13) |

## Look: Tampen brenner / Getting Warmer (`skins.tampen`, extends protokoll)

Emitted as `:root[data-skin="protokoll"][data-look="tampen"]`; switched by `?skin=tampen` or the Stil control (screens 18, 19). Every protokoll rule still applies; this block re-declares each `--pk-` role and adds its own parts under `--tb-`. Source: .design/looks/spec.md §Tampen brenner.

> «Kaldt … varmt … tampen brenner!», the hot-and-cold game every child plays, and "you're getting warmer" in English. Everyone at the table is hunting for the truth, so the game is seen through a thermal camera. Everything starts cold. On the reveal the truth heats up until it burns white-hot; the lies stay cold, except for a small warm print where someone's hand chose them.

| Token | Hex | Role |
|---|---|---|
| `--pk-papir` | `#0E1530` | The cold page: deep navy, the colour of a room at room temperature |
| `--pk-papir-lys` | `#172248` | Plates and inputs, a step lighter |
| `--pk-papir-linje` | `#2A3A6A` | Hairlines, sunken fills, disabled plates |
| `--pk-blekk` | `#EAF4FF` | Ice-white: text and outlines on the cold page |
| `--pk-blekk2` | `#A9BCDD` | Secondary text |
| `--pk-eik` | `#080D20` | The coldest panel: home ground, secret card, handover |
| `--pk-eik2` | `#131C3E` | Raised surface on the coldest panel |
| `--pk-eik-dempet` | `#93A6CC` | Secondary text on the coldest panel |
| `--pk-gull` | `#EAF4FF` | Ice-white: the main button, hold ring and tagline. Never warm, because heat belongs to the truth |
| `--pk-gull-hover` | `#FFFFFF` | Main button hover |
| `--pk-gull-trykk` | `#C9DAF2` | Main button pressed |
| `--pk-gull-lys` | `#22346A` | The board's leader: a brighter cold plate |
| `--pk-segl` | `#7FD3FF` | Cold cyan: the truth's words away from the reveal («Sant», the goal line). Heat stays on 13 |
| `--pk-segl-lys` | `#15305A` | Faint cyan wash |
| `--pk-asur` | `#9FE8DA` | Game master, GM fake, focus ring: a cold mint, told apart by the dashed line |
| `--pk-paa-gull` | `#0E1530` | Navy text on the ice-white button |
| `--pk-paa-eik` | `#EAF4FF` | Text on eik |
| `--tb-kort` | `#1A2752` | The cold card: every claim on 11 and every lie on 13 |
| `--tb-kort-kant` | `#5F7FC2` | The cold card's edge and its tally track |
| `--tb-fiolett` | `#5B2A86` | Heat, step 1 of 5: the coolest warmth, the outer rim of a voter's print |
| `--tb-magenta` | `#B8327A` | Heat, step 2 |
| `--tb-oransje` | `#F06B2A` | Heat, step 3: the core of a voter's print |
| `--tb-gul` | `#FFC83D` | Heat, step 4: the truth's edge and glow |
| `--tb-hvitglod` | `#FFF7E6` | Heat, step 5, white-hot: the truth's core on 13, and nothing else in the look |
| `--tb-glod-blekk` | `#160E1E` | Dark ink on the white-hot truth, and the halo that keeps a crest legible on it |

| Seat | Tincture | Hex | Partition |
|---|---|---|---|
| 1 | Rosa | `#FF9C9C` | helt |
| 2 | Grønn | `#8EE59B` | kløvd |
| 3 | Lilla | `#C9A7FF` | delt |
| 4 | Sand | `#FFD27A` | skrådelt |
| 5 | Akva | `#7FDDE8` | skråkløvd |
| 6 | Rosé | `#FF9FD6` | kvadrert |
| 7 | Lime | `#D4E57A` | sparre |
| 8 | Skifer | `#B8C4D6` | ginnet |

Display: **Atkinson Hyperlegible** — No new face. Atkinson at 700 for titles, the word and the truth: the plain readout of an instrument, crisp light on dark across a table. Body: **Atkinson Hyperlegible** — The interface; 400 and 700.

Radius: plate 6 px · button 6 px · chip 999 px. Stroke: hair 2 px · gold 2 px.

### Contrast (WCAG 2.1: text 4.5:1, or the pair's own floor; a pair under its floor fails the build)

| Foreground | Background | Ratio | Floor | Pass |
|---|---|---|---|---|
| `paaGull` `#0E1530` | `gull` `#EAF4FF` | 16.16 | 4.5 | ✓ |
| `paaGull` `#0E1530` | `gullHover` `#FFFFFF` | 17.97 | 4.5 | ✓ |
| `paaGull` `#0E1530` | `gullTrykk` `#C9DAF2` | 12.66 | 4.5 | ✓ |
| `paaEik` `#EAF4FF` | `eik` `#080D20` | 17.34 | 4.5 | ✓ |
| `paaEik` `#EAF4FF` | `eik2` `#131C3E` | 14.95 | 4.5 | ✓ |
| `eikDempet` `#93A6CC` | `eik` `#080D20` | 7.87 | 4.5 | ✓ |
| `eikDempet` `#93A6CC` | `eik2` `#131C3E` | 6.78 | 4.5 | ✓ |
| `gull` `#EAF4FF` | `eik` `#080D20` | 17.34 | 4.5 | ✓ |
| `blekk` `#EAF4FF` | `papir` `#0E1530` | 16.16 | 4.5 | ✓ |
| `blekk` `#EAF4FF` | `papirLys` `#172248` | 13.90 | 4.5 | ✓ |
| `blekk` `#EAF4FF` | `papirLinje` `#2A3A6A` | 9.88 | 4.5 | ✓ |
| `blekk` `#EAF4FF` | `gullLys` `#22346A` | 10.68 | 4.5 | ✓ |
| `blekk` `#EAF4FF` | `seglLys` `#15305A` | 11.78 | 4.5 | ✓ |
| `blekk2` `#A9BCDD` | `papir` `#0E1530` | 9.35 | 4.5 | ✓ |
| `blekk2` `#A9BCDD` | `papirLys` `#172248` | 8.04 | 4.5 | ✓ |
| `blekk2` `#A9BCDD` | `gullLys` `#22346A` | 6.18 | 4.5 | ✓ |
| `segl` `#7FD3FF` | `papir` `#0E1530` | 10.84 | 4.5 | ✓ |
| `segl` `#7FD3FF` | `papirLys` `#172248` | 9.32 | 4.5 | ✓ |
| `segl` `#7FD3FF` | `seglLys` `#15305A` | 7.90 | 4.5 | ✓ |
| `segl` `#7FD3FF` | `gullLys` `#22346A` | 7.17 | 4.5 | ✓ |
| `asur` `#9FE8DA` | `papir` `#0E1530` | 12.86 | 4.5 | ✓ |
| `asur` `#9FE8DA` | `papirLys` `#172248` | 11.06 | 4.5 | ✓ |
| `papirLys` `#172248` | `player1` `#FF9C9C` | 7.72 | 4.5 | ✓ |
| `papirLys` `#172248` | `player2` `#8EE59B` | 10.18 | 4.5 | ✓ |
| `papirLys` `#172248` | `player3` `#C9A7FF` | 7.69 | 4.5 | ✓ |
| `papirLys` `#172248` | `player4` `#FFD27A` | 10.86 | 4.5 | ✓ |
| `papirLys` `#172248` | `player5` `#7FDDE8` | 9.87 | 4.5 | ✓ |
| `papirLys` `#172248` | `player6` `#FF9FD6` | 8.23 | 4.5 | ✓ |
| `papirLys` `#172248` | `player7` `#D4E57A` | 11.25 | 4.5 | ✓ |
| `papirLys` `#172248` | `player8` `#B8C4D6` | 8.76 | 4.5 | ✓ |
| `blekk` `#EAF4FF` | `kort` `#1A2752` | 12.97 | 4.5 | ✓ |
| `blekk2` `#A9BCDD` | `kort` `#1A2752` | 7.50 | 4.5 | ✓ |
| `glodBlekk` `#160E1E` | `hvitglod` `#FFF7E6` | 17.66 | 4.5 | ✓ |
| `glodBlekk` `#160E1E` | `gul` `#FFC83D` | 12.17 | 4.5 | ✓ |
| `kortKant` `#5F7FC2` | `kort` `#1A2752` | 3.64 | 3 | ✓ |
| `kortKant` `#5F7FC2` | `papir` `#0E1530` | 4.54 | 3 | ✓ |
| `hvitglod` `#FFF7E6` | `papir` `#0E1530` | 16.86 | 3 | ✓ |

Non-text: gull on papir measures 16.16:1, so every gold surface on paper carries a 1.5 px blekk outline.

### Motion

Two beats, both on 13. The heat-up: the truth warms through the ramp, violet, magenta, orange, yellow, to white-hot, and starts to glow. The prints: a warm halo comes up behind each voter's crest on a lie. Nothing else in the look moves. Reduced Motion: the truth is simply white-hot and the prints are simply there.

| Beat | Values | Note |
|---|---|---|
| `gloding` | duration 760ms, ease cubic-bezier(0.45, 0, 0.25, 1) | The truth heats through the five steps of the ramp after it has risen; its type turns dark as it passes orange (13) |
| `avtrykk` | duration 420ms, ease cubic-bezier(0.22, 1, 0.36, 1) | A voter's warm print swells in behind their crest on a lie, after the lie's verdict lands (13) |

## Look: Falsk / Off Key (`skins.falsk`, extends protokoll)

Emitted as `:root[data-skin="protokoll"][data-look="falsk"]`; switched by `?skin=falsk` or the Stil control (screens 18, 19). Every protokoll rule still applies; this block re-declares each `--pk-` role and adds its own parts under `--fa-`. Source: .design/looks/spec.md §Falsk.

> Norwegian packs the game into one musical pun. «Falsk» means both fake and out of tune; «det stemmer» means that's right, and a «stemme» is a vote, a voice and tuning. English has "rings true", "a false note" and "off key". So every claim is a note on a small staff. During the vote they all sit on the same line. On the reveal the lies go off key: one that fooled someone goes sharp, one nobody bought falls flat. The truth holds its pitch and gets the natural sign, in the one colour of the look, the green of a tuner that says in tune.

| Token | Hex | Role |
|---|---|---|
| `--pk-papir` | `#F3ECDC` | Cream manuscript paper |
| `--pk-papir-lys` | `#FBF7EC` | Plates and inputs: a fresh sheet |
| `--pk-papir-linje` | `#DDD3BE` | Hairlines, sunken fills, disabled plates |
| `--pk-blekk` | `#1A1714` | Engraving black: text, notes, accidentals, and the main button on the light page (redrawn in look-falsk.css) |
| `--pk-blekk2` | `#554E45` | Secondary text |
| `--pk-eik` | `#1A1714` | Piano black: home ground, secret card, handover |
| `--pk-eik2` | `#2A2622` | Raised surface on piano black |
| `--pk-eik-dempet` | `#B8AE9C` | Secondary text on piano black |
| `--pk-gull` | `#F3ECDC` | Ivory: the accent on piano black (main button, hold ring, tagline), like the keys |
| `--pk-gull-hover` | `#FBF7EC` | Accent hover |
| `--pk-gull-trykk` | `#E2D9C4` | Accent pressed |
| `--pk-gull-lys` | `#EAE0C8` | The board's leader: a deeper cream |
| `--pk-segl` | `#1E6B45` | Tuner green: the truth's words («Sant», its tally), in tune |
| `--pk-segl-lys` | `#E1EEDF` | Faint green wash behind the truth |
| `--pk-asur` | `#2F4A8A` | Game master, GM fake, focus ring: a deep blue, told apart by the dashed line |
| `--pk-paa-gull` | `#1A1714` | Text on gull |
| `--pk-paa-eik` | `#F3ECDC` | Text on eik |
| `--fa-note` | `#1A1714` | Every notehead, rest, sharp and flat: the same engraving black |
| `--fa-linje` | `#8A8172` | The five lines of each card's staff |
| `--fa-stemt` | `#1E6B45` | In tune: the truth's staff, its note and its natural sign on 13, and nothing else in the look |

| Seat | Tincture | Hex | Partition |
|---|---|---|---|
| 1 | Rød | `#B42B22` | helt |
| 2 | Blå | `#2D5DA8` | kløvd |
| 3 | Lilla | `#7B3FA0` | delt |
| 4 | Oker | `#8F5B00` | skrådelt |
| 5 | Petrol | `#0F6E77` | skråkløvd |
| 6 | Magenta | `#A3266A` | kvadrert |
| 7 | Umbra | `#6B5B3E` | sparre |
| 8 | Skifer | `#4F5B66` | ginnet |

Display: **Gloock** — No new face. Protokoll's own serif, at 400, for titles, the word and the truth: the engraved title page of a score. Body: **Atkinson Hyperlegible** — The interface; 400 and 700.

Radius: plate 3 px · button 3 px · chip 999 px. Stroke: hair 2 px · gold 2 px.

### Contrast (WCAG 2.1: text 4.5:1, or the pair's own floor; a pair under its floor fails the build)

| Foreground | Background | Ratio | Floor | Pass |
|---|---|---|---|---|
| `paaGull` `#1A1714` | `gull` `#F3ECDC` | 15.16 | 4.5 | ✓ |
| `paaGull` `#1A1714` | `gullHover` `#FBF7EC` | 16.67 | 4.5 | ✓ |
| `paaGull` `#1A1714` | `gullTrykk` `#E2D9C4` | 12.71 | 4.5 | ✓ |
| `paaEik` `#F3ECDC` | `eik` `#1A1714` | 15.16 | 4.5 | ✓ |
| `paaEik` `#F3ECDC` | `eik2` `#2A2622` | 12.76 | 4.5 | ✓ |
| `eikDempet` `#B8AE9C` | `eik` `#1A1714` | 8.14 | 4.5 | ✓ |
| `eikDempet` `#B8AE9C` | `eik2` `#2A2622` | 6.84 | 4.5 | ✓ |
| `gull` `#F3ECDC` | `eik` `#1A1714` | 15.16 | 4.5 | ✓ |
| `blekk` `#1A1714` | `papir` `#F3ECDC` | 15.16 | 4.5 | ✓ |
| `blekk` `#1A1714` | `papirLys` `#FBF7EC` | 16.67 | 4.5 | ✓ |
| `blekk` `#1A1714` | `papirLinje` `#DDD3BE` | 12.01 | 4.5 | ✓ |
| `blekk` `#1A1714` | `gullLys` `#EAE0C8` | 13.59 | 4.5 | ✓ |
| `blekk` `#1A1714` | `seglLys` `#E1EEDF` | 14.87 | 4.5 | ✓ |
| `blekk2` `#554E45` | `papir` `#F3ECDC` | 6.96 | 4.5 | ✓ |
| `blekk2` `#554E45` | `papirLys` `#FBF7EC` | 7.66 | 4.5 | ✓ |
| `blekk2` `#554E45` | `gullLys` `#EAE0C8` | 6.24 | 4.5 | ✓ |
| `blekk2` `#554E45` | `seglLys` `#E1EEDF` | 6.83 | 4.5 | ✓ |
| `segl` `#1E6B45` | `papir` `#F3ECDC` | 5.50 | 4.5 | ✓ |
| `segl` `#1E6B45` | `papirLys` `#FBF7EC` | 6.05 | 4.5 | ✓ |
| `segl` `#1E6B45` | `seglLys` `#E1EEDF` | 5.39 | 4.5 | ✓ |
| `segl` `#1E6B45` | `gullLys` `#EAE0C8` | 4.93 | 4.5 | ✓ |
| `asur` `#2F4A8A` | `papir` `#F3ECDC` | 7.23 | 4.5 | ✓ |
| `asur` `#2F4A8A` | `papirLys` `#FBF7EC` | 7.95 | 4.5 | ✓ |
| `papirLys` `#FBF7EC` | `player1` `#B42B22` | 5.93 | 4.5 | ✓ |
| `papirLys` `#FBF7EC` | `player2` `#2D5DA8` | 6.05 | 4.5 | ✓ |
| `papirLys` `#FBF7EC` | `player3` `#7B3FA0` | 6.41 | 4.5 | ✓ |
| `papirLys` `#FBF7EC` | `player4` `#8F5B00` | 5.35 | 4.5 | ✓ |
| `papirLys` `#FBF7EC` | `player5` `#0F6E77` | 5.58 | 4.5 | ✓ |
| `papirLys` `#FBF7EC` | `player6` `#A3266A` | 6.45 | 4.5 | ✓ |
| `papirLys` `#FBF7EC` | `player7` `#6B5B3E` | 6.15 | 4.5 | ✓ |
| `papirLys` `#FBF7EC` | `player8` `#4F5B66` | 6.49 | 4.5 | ✓ |
| `note` `#1A1714` | `papirLys` `#FBF7EC` | 16.67 | 3 | ✓ |
| `linje` `#8A8172` | `papirLys` `#FBF7EC` | 3.59 | 3 | ✓ |
| `stemt` `#1E6B45` | `seglLys` `#E1EEDF` | 5.39 | 3 | ✓ |

Non-text: gull on papir measures 1.00:1, so every gold surface on paper carries a 1.5 px blekk outline.

### Motion

One beat, on 13: the pitch bend. A lie's note slides off the line, up a step if it fooled someone and down a step if nobody bought it, and its sharp or flat appears. The truth's note holds the line with a short vibrato that settles, and its natural sign appears. Nothing else in the look moves. Reduced Motion: every note simply sits where it ends.

| Beat | Values | Note |
|---|---|---|
| `bend` | duration 420ms, ease cubic-bezier(0.3, 0, 0.2, 1) | A lie's note slides half a staff space (3 px) off the middle line, after its verdict lands (13) |
| `vibrato` | duration 640ms, ease ease-out | The truth's note wavers round the line, a little less each time, and settles on it (13) |
