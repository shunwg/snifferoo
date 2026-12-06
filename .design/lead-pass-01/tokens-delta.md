# Tokens delta — lead-pass-01 (G1: R20, R21)

Source: `DesignSystem/tokens.json` → `node Tools/tokens-build.mjs` → `Lab/css/tokens.css`, `DesignSystem/DESIGN-TOKENS.md`.

## New colour tokens

| Token (tokens.json) | CSS custom property | Value | Replaced literal(s) |
|---|---|---|---|
| `color.semantic.shade.0` | `--color-shade-0` | `#00000000` | `rgba(0,0,0,0)` ×5, screens.css `@keyframes landmarkFlare` |
| `color.semantic.shade.3` | `--color-shade-3` | `#00000008` | `#00000008`, base.css `.btn.secondary:active` |
| `color.semantic.shade.9` | `--color-shade-9` | `#00000018` | `#00000018`, components.css `.holdbtn` conic track; screens.css `.scoreline`, `.step`, `.scorerow` dashed rules |
| `color.semantic.shade.10` | `--color-shade-10` | `#0000001A` | `rgba(0,0,0,.10)`, components.css `.clockbar` track |
| `color.semantic.shade.20` | `--color-shade-20` | `#00000033` | `#00000033`, components.css `.votedots .dot` ring |
| `color.semantic.shade.30` | `--color-shade-30` | `#0000004D` | `rgba(0,0,0,.30)`, screens.css `.pawn` shadow |
| `color.semantic.paper.0` | `--color-paper-0` | `#FFFFFF00` | `#FFFFFF00`, screens.css `@keyframes goalglow` |
| `color.semantic.paper.6` | `--color-paper-6` | `#FFFFFF10` | `#ffffff10`, base.css in-card `.btn.secondary:active` |
| `color.semantic.paper.15` | `--color-paper-15` | `#FFFFFF26` | `#FFFFFF26`, goalglow |
| `color.semantic.paper.18` | `--color-paper-18` | `#FFFFFF2E` | `#ffffff2e` ×2, base.css in-card secondary button ring and in-card chip/pill border |
| `color.semantic.paper.27` | `--color-paper-27` | `#FFFFFF44` | `#FFFFFF44`, goalglow |
| `color.semantic.paper.33` | `--color-paper-33` | `#FFFFFF55` | `#FFFFFF55`, goalglow |
| `color.semantic.bgLayers.handoverGlow` | `--color-bg-layers-handover-glow` | `#2D2D32` | `#2d2d32`, components.css `.handover` radial wash (opaque, so it joins the background layers rather than an alpha family) |

Named `shade` (black) and `paper` (white) rather than `ink`, because `--color-ink` already exists and is the
off-white text colour; an `ink` alpha family that is black would read backwards.

## Reused existing tokens (value already existed)

| Literal | Where | Now |
|---|---|---|
| `#0000000a` | components.css `.modebtn:active` | `--color-bg-layers-glow-primary` (`#0000000A`) |
| `rgba(0,0,0,.04)` | components.css `.ratingpill` | `--color-bg-layers-glow-primary` (`#0000000A` = 3.9%, the 0.1% rounding is invisible) |
| `#ffffff` | screens.css goalglow inset ring | `--color-bg` (`#FFFFFF`) |

## New type tokens

| Token | CSS | Value | Replaced | Class |
|---|---|---|---|---|
| `type.scale.hero` | `--type-hero-size`, `--type-hero-weight` | `clamp(40px, 12vw, 54px)`, 700 | inline `style="font-size:clamp(40px,12vw,54px)"` on Home h1 (ui.js) | `.hero-title` |
| `type.scale.stat` | `--type-stat-size`, `--type-stat-weight` | `44px`, 700 | inline `style="font-size:44px"` on the Profile rating (ui.js) | `.stat-num` |

## Removed in G2

- `rgba(0,0,0,.18)` on `.holdbtn` was briefly `--color-shade-18`; R22 deleted the shadow, so the token went with it.

## Not tokenised in G1

- `#00000022` on `.card .pchip` (components.css) — the whole rule is deleted by R14 (G2).
- `rgba(255,197,61,.55)` in screens.css `@keyframes landmarkFlare` — a gold hue in a monochrome system,
  on the board. A token would enshrine a hue; replacing it with a grey changes the board's landmark flare,
  which the rulings put out of scope (S2, board/theme seam). Left as is and returned as a question.
