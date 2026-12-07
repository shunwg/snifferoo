# QA report: Lurendreier (browser Lab), 2026-12-07

gstack `/qa`, Full mode, Standard tier. Target `http://localhost:8797/Lab/index.html` (`node Tools/serve-lab.mjs 8797`),
headless Chromium via Playwright. The evidence (screenshots, probe scripts, `baseline.json`) is in
`.gstack/qa-reports/run-20261207T085111Z/`, which is local only.

## Health score

| | Console | Visual | Functional | UX | Content | Accessibility | **Weighted** |
|---|---|---|---|---|---|---|---|
| Baseline | 100 | 92 | 100 | 100 | 92 | 74 | **94** |
| After fixes | 100 | 100 | 100 | 100 | 100 | 100 | **100** |

Links and Performance are not scored. The game is one page with no outbound navigation, and the only performance
number taken was the offline bundle size, 1169 KB. The weighted score covers the six tested categories (80 % of the
rubric weight).

## Coverage

| Surface | How | Result |
|---|---|---|
| Fixtures 01–25 × both skins × nb/en × 360/390 px | `sweep.cjs` (200 pages): console errors, horizontal overflow, unnamed controls, Norwegian leaking into en | 200 pages: 0 console errors, 0 overflow, 0 unnamed controls, `<html lang>` correct on all 200 |
| Hotseat round, start to finish | `explore.cjs`: Home → Nytt spill → Én telefon → 3 players → handover → bluffs → vote → reveal → board | passes, 0 console errors |
| Own screen with bots, 2 rounds | `online.cjs`: GM dash, bluff, table (10), face mirror, vote, reveal | passes, 0 console errors |
| Two clients (host + guest) | `twoclient.cjs`: the guest pulls a face, and the host sees the toast | "Gjest: Sjokkert" toast reaches the host within 2.2 s |
| Large text | viewport emulation of 160 % page zoom (225 px) and 320 px on 01/09/10/12/13 | fixed (ISSUE-005) |
| Intro film | `?skin=protokoll&intro=1` | plays the 12 s film and ends on Home |

## Issues

| ID | Severity | Category | Finding | Fix | Status |
|---|---|---|---|---|---|
| ISSUE-003 | High | Accessibility / privacy | While the handover cover was up, the previous player's screen (and their bluff) could still be reached with Tab or a screen reader. | The cover is a labelled modal dialog. `#app` is `inert` and `aria-hidden` until the phone is taken, then restored once. | Verified in the browser and pinned by a test |
| ISSUE-002 | Medium | Accessibility | `<html lang>` stayed `nb` in the English build, so screen readers read English with Norwegian phonetics. | `render()` sets `lang` from the UI language. | Verified (nb → `nb`, en → `en`) |
| ISSUE-004 | Medium | Content | The verdicts "Forkastet"/"Vedtatt" are council-minutes language and miss the point of the game after the rename. | Changed to "Avslørt"/"Exposed" and "Sant"/"True", including the seal ring. DIVERGENCE row added. | Verified |
| ISSUE-005 | Medium | Visual | At large text, the hero title overflowed by 28 px, "dvergmål" broke letter by letter beside the notebook, and the face mirror covered a name at the table. | Hero floor lowered from 42 to 30 px (in `tokens.json`). The word scales with width. Below 340 px the notebook moves under the word. The mirror sits in the caption row. | Verified at 225, 320 and 390 px |
| ISSUE-001 | Low | Accessibility | The mode buttons were announced as "Én telefonÉn telefon går rundt…". | A visually hidden separator; `.sr-only` moved to `base.css`. | Verified (aria snapshot) |

The regression pins are in `Lab/js/qa-regressions.test.mjs`. The fixes are in commit `ef4e4bb`.

## Observations (not defects)

- The sweep's Norwegian-leak check flagged 12 en pages (fixtures 08/11/12). Every hit is the fixture card's definition ("Gammelt og poetisk ord for ekko."), not UI copy.

- On the board, the totals count up after the hop animation, which is intended.
- The en fixtures use the Norwegian demo card. Live en games draw from `deck_en.json`.
- The trailer's seal still reads "Vedtatt". It is marketing footage made before ISSUE-004, and the in-app intro does not show the seal.

## Gates

`node --test Lab/js/*.test.mjs`: 124/124 pass. Also green: `tokens-build --check`, `rules-sheet --check`,
`validate_deck --all`, `check-game-feel --check` and `check-fake-parity --check`. The standalone build was rebuilt.
