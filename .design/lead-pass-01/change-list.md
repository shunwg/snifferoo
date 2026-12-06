# Change list — lead-pass-01

Approved by the lead designer from `rulings.md`. Implement exactly this; anything that needs a new
decision comes back as a question. Every user-facing string goes in **both** `nb` and `en` in
`Lab/js/state.js`, in the voice of DESIGN.md §8. No colour or font outside `DesignSystem/tokens.json`.

## G1 — Design system first (tokens.json → `node Tools/tokens-build.mjs`)
- **R20** Add alpha tokens for every colour literal in `Lab/css/base.css`, `components.css`, `screens.css`
  (not `themes.css`, which is deferred). Name them by role and strength in the existing token style
  (e.g. an ink family `#000000xx` and a paper family `#ffffffxx`), reuse an existing token where the
  value already exists, rebuild, and replace each literal with `var(--…)`. Comments may keep hex.
- **R21** Add type tokens `hero` = `clamp(40px, 12vw, 54px)` (today inline at ui.js Home h1) and
  `stat` = `44px` (Profile rating). Expose them as classes (`.hero-title`, `.stat-num`); remove the
  inline `font-size` from ui.js for those two.
- Write `.design/lead-pass-01/tokens-delta.md`: each new token, value, and the literal(s) it replaced.

## G2 — Shared components (Lab/css)
- **R6** `.wordchip`: delete the `border` and `box-shadow: var(--shadow-hard)` lines.
- **R7** `.wordchip .w`: no ellipsis. `white-space: normal; overflow-wrap: anywhere;`.
- **R14** Delete the `.card .pchip` override at components.css:105 (base.css:53 already handles in-card
  chips). `.card .pchip.done`: light plate `var(--color-text-on-surface)` with `var(--color-text-on-bg)` ink.
- **R15** `.btn:disabled`: `opacity: 1; background: transparent; color: var(--color-text-secondary);
  box-shadow: inset 0 0 0 1px var(--color-hairline) (or the existing line token); cursor: default;`
  and no press transform. Keep the native `disabled` attribute. Must read as unavailable, not faded.
- **R22** `.holdbtn`: remove the hard offset `box-shadow`.
- **R26** Top bar: the right-hand icon cluster is `display:flex; gap; flex-shrink:0` and never wraps;
  the brand wordmark yields first at narrow widths (extend the existing rule near base.css:92).
- **R27** `.scoreline` spans and `.author`: `flex-wrap: wrap; min-width: 0` so text wraps inside cards.
- **R28** Inside the reduced-motion block (base.css ~187): give `.pop`, `.truth-enter` an opacity-only
  crossfade using the existing fade-in duration token (more specific selector + `!important` to beat
  the blanket rule). No transform under reduced motion. `node Tools/check-game-feel.mjs --check` must pass.

## G3 — 13 Reveal (`SCREENS.REVEAL`, components.css reveal block)
- **R2** Delete the inline `style` on the truth `.letter` (ui.js ~1336) so components.css applies. The
  "✓ SANNHETEN" label: no inline colour; class it (e.g. `.truth-label`) in `var(--color-text-on-surface)`.
- **R3** Voters: render each with the existing `dot(v.color, v.name)` helper (keep the `land` class on
  the newest card). The dot row gets an `aria-label` listing voter names (nb/en string).
- **R4** `.opt.bluff` / `.opt.decoy`: remove `opacity`. Plates stay opaque `--color-surface-sunk`;
  secondary lines use `--color-text-secondary-on-surface`. Bluff vs decoy stays carried by the dashed edge.
- **R5** `.reveal.truth-shown .opt:not(.truth)`: remove `filter: blur` **and** the opacity. The truth
  already wins by its ring, its label and the settle beat. Every reveal text must hold ≥ 4.5:1.
- **R8** Replace `votes: "stemmer"` / `"votes"` with a function: nb `n === 1 ? "1 stemme" : \`${n} stemmer\``,
  en `n === 1 ? "1 vote" : \`${n} votes\``. Update every call site (REVEAL, VOTEWAIT, anywhere else).
- **R23** After a reveal step re-renders, restore focus to `#revealnext` (or `#toboard` when the reveal
  is done) if the user's focus was on the reveal button before. Follow the existing `refreshGmAction()` pattern.
- **R24** On each beat write one line to the existing `.sr-live` region: the letter, author(s) and vote
  count; on the truth, "✓ Sannheten: …" / "✓ The truth: …". New nb/en strings.

## G4 — 16 Winner (`SCREENS.WINNER`)
- **R10** The winner h1 uses `.hero-title` (Home's display scale). Standings become an `<ol class="standings">`
  (no bullets, same `.scoreline` look) with an `aria-label` ("Resultat" / "Standings"). Winner row(s)
  (all of `G.winnersIdx` when shared): `font-weight: 700` and `markCrown(12)` after the name.
- **R11** Award card, left-aligned against its badge: an `.eyebrow` title ("Størst oppslutning" /
  "Most backing"), the name in display weight, and a `.small` detail with the count in words:
  nb `Rommet trodde på ${name} ${n === 1 ? "én gang" : `${n} ganger`}.` en `The chamber believed ${name} ${n === 1 ? "once" : `${n} times`}.`
  No glyph-in-parentheses. Replace `topBacking` with these keys.
- **R12** Do not render the award card when `liar.backing === 0`.

## G5 — 19 Profile (`SCREENS.PROFILE`)
- **R1** Show `p.backing ?? 0` with `markRosette(14)`; no 👃. No numeric cell may render `undefined`/`NaN`.
- **R13 (+A12)** Rating hero: a visually hidden label ("Rating") before the number; number uses `.stat-num`.
  Render `profileBest` only when `p.best > p.rating`. Stats as `<dl>` (`dt` label, `dd` value) with the
  existing `.scoreline` look. When `p.games === 0`, one `.small` hint: nb "Ratingen starter på 1000 og
  flytter seg etter hvert spill." en "Your rating starts at 1000 and moves after every game."
- **R18** Keep the wipe **one tap** (PRD §10). Demote it from `.btn.secondary` to a link-weight button
  (`.linkbtn`) labelled as today. Remove the duplicate `#profback` "Tilbake" (the top bar has back).
- **R19** Privacy line by sign-in state: signed in → `signinPrivacy` plus the erase sentence; signed out
  → today's line. Find the signed-in check in `Lab/js/auth.js` (read-only use; do not build endpoints).

## G6 — 01 Home and copy
- **R16** On Home, the language segment's selected state is a hairline + bold text, not a filled plate:
  scope it to `.home-lang` so other segment controls keep their fill. Add `aria-pressed` to both buttons.
- **R17** Render `ratingPill()` on Home only when `PROFILE.games > 0`.
- **R9** English: "the the Chair" → "the Chair", "The the Chair" → "The Chair" (state.js 155, 175, 186).
- **R25** `#themebtn` / `#mutebtn`: `aria-label` from new nb/en strings ("Bytt brett" / "Change board",
  "Lyd" / "Sound"), `aria-pressed` reflecting sound on, emoji wrapped `aria-hidden="true"`.

## Done means
1. All gates green: `node --test Lab/js/engine.test.mjs Lab/js/fixtures.test.mjs Lab/js/fakepool.test.mjs Lab/js/online.test.mjs`,
   `node Tools/tokens-build.mjs --check`, `node Tools/rules-sheet.mjs --check`, `node Tools/validate_deck.mjs --all`,
   `node Tools/check-game-feel.mjs --check`, `node Tools/check-fake-parity.mjs --check`.
2. `node Tools/build-standalone.mjs` rebuilt.
3. Screens re-snapped into `Screens/png/NN-<id>.png` at 534×932, device scale 1, reduced motion, 4 s
   settle, for 01, 13, 16, 19 and any other screen a shared change visibly alters. (`snap-screens.mjs`
   cannot launch Chromium here; use Playwright directly with the same settings.)
4. A dated row in `Lab/DIVERGENCE.md` for the reveal changes (blur removed, plates opaque) citing
   DESIGN §7/§9 and this pass.
5. Every changed screen looked at in nb **and** en.
