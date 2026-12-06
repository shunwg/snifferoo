# Rulings — lead-pass-01

Lead designer's verdict on every finding from slop-auditor (S, 15), craft-critic (C, 19), pattern-scout
(P, 13) and access-feel-auditor (A, 17): 64 raw findings. Authority order: the user → DESIGN.md / PRD / CLAUDE.md → accessibility
floor → skill taste. Duplicates are merged into one row and credit every agent that raised them.

## ACCEPT — becomes a change

| id | finding | raised by | evidence | ruling reason |
|---|---|---|---|---|
| R1 | Profile shows "👃 undefined": renderer reads `p.nose`, field is `backing`; emoji is the retired nose | C1 · S5 · P1 · A2 | ui.js:2363, rating.js:180-189 | Bug. DESIGN §4 (the rosette replaced the nose) |
| R2 | "✓ SANNHETEN" invisible on the truth beat: #000 on #000; inline style also blacks out the letter disc | C2 · P10 · A1 | ui.js:1336, :1338 | Bug. Signature moment loses its word. §9 4.5:1 |
| R3 | Voters are blank grey discs; the table cannot see who fell for whom | C3 · P9 · A7 | ui.js:1340 vs `dot()` ui.js:115 | DESIGN §2 requires the initial inside every player token; the helper already exists (inventory: reuse) |
| R4 | Revealed bluffs/decoys fade the whole card (opacity .62/.78) so text falls to ~2.4–3.9:1 | S3 · C4 · A4 | components.css:163-164 | §9 floor. DESIGN §2 asks the plate to *sink*, not the text to fade |
| R5 | After the truth lands, losers are blurred (`blur(1.5px)` + .45) | C5 · S3 · A3 | components.css:173 | DESIGN §7 says "Dim", not blur; blur erases authors mid-argument |
| R6 | Word chip draws a 2.5 px outline + hard offset shadow | C6 | components.css:335-341 | DESIGN §2: "No outlines by default… No hard offset shadows" |
| R7 | Word chip truncates long compounds with an ellipsis | C7 | components.css:344-347 | DESIGN §9: Dynamic Type XL without truncation |
| R8 | "1 stemmer" / "1 votes" | S4 · C8 · P9 | state.js:33, :174 | Grammar, both languages (DESIGN §8) |
| R9 | English "the the Chair" (3 strings) | C9 | state.js:155, :175, :186 | Bug: a find-and-replace leftover |
| R10 | Winner: the award card outweighs the winner; h1 smaller than Home's; winner's row unmarked | C10 · P7 | ui.js:1675-1683 | DESIGN §1/§2: hierarchy is value. Reuse Home's display scale and `markCrown()` |
| R11 | Award copy names Jonas then says "deg" on a passed phone; count hides in "( 5)" (reads "( 5)" aloud) | C11 · P8 · A13 | state.js:38/:179, ui.js:1678 | Clarity + screen reader. Title/name/detail structure, count in words |
| R12 | Award shown even when nobody was believed (0) | C12 | ui.js:1672 | Avoid a false claim |
| R13 | Profile: "Toppnotering" repeats the rating on a fresh profile; zeros with no explanation | C14 · P2 · P3 · A12 | ui.js:2357-2363 | Hide best when equal; one-line hint while games = 0 (nb + en) |
| R14 | In-card chips: borders and the win fill are ~1.1:1 on the dark card (cascade override) | S6 · P4 | components.css:105, :115-117 | §9 nothing by colour alone; the win state must read |
| R15 | Disabled buttons are opacity-only and read as a faded primary | S8 · P11 · A16 | base.css:158-159 | §9. Restyle only; native `disabled` kept (aria-disabled refactor out of scope) |
| R16 | Home: the language toggle is a filled dark control at the same value as "Nytt spill" | S7 · C16 · A14 | components.css:126-129 | DESIGN §2: the primary action is the brightest thing. Selected = hairline, not fill, on Home |
| R17 | Home: "1000 · Habil" Elo pill shown to a first-run player | C17 | ui.js:609 | Jargon before meaning. Show once games > 0 |
| R18 | "Slett profilen" is the visual primary of Profile; "Tilbake" duplicates the top-bar back | C13 · P5 | ui.js:2370-2377 | Keep **one tap** (PRD §10 comment is deliberate), demote to a link-weight destructive action, drop duplicate back |
| R19 | Profile privacy line says "we hold no copy" unconditionally | S10 · C15 · P6 · A17 | state.js:71/:209 | CLAUDE.md guardrail: copy may never re-assert "we store nothing". Branch on sign-in, reuse `signinPrivacy` |
| R20 | Colour literals in base/components/screens CSS outside tokens.json | S1 | 21 lines in 3 files | CLAUDE.md Definition of Done. Add alpha tokens via tokens.json → tokens-build; write tokens-delta.md |
| R21 | Inline font sizes for Home title and Profile rating | S12 | ui.js:603, :2357 | CLAUDE.md: no fonts outside tokens. `type.hero` + `type.stat`, used as classes (also serves R10) |
| R23 | Each reveal beat drops keyboard focus to `<body>`; switch users re-tab 5 stops per beat | A5 | ui.js:548, :1395 | DESIGN §9: GM flow operable with Switch Control |
| R24 | Reveal beats, the truth and the GM steal are silent to screen readers | A6 | no live region in `.reveal` | DESIGN §9: waiting states never strand VoiceOver users. Reuse the existing `.sr-live` |
| R25 | Theme and mute buttons are named only by emoji; mute state not exposed | A8 | ui.js:557-558 | WCAG 4.1.2; strings in nb + en |
| R26 | At 200 % zoom the top bar's right cluster wraps onto the content | A9 | base.css:81, ui.js:555 | WCAG 1.4.10 |
| R27 | At 200 % zoom stat values and decoy attribution spill out of their cards | A11 | screens.css:118, components.css:188 | WCAG 1.4.10 |
| R28 | Reduced Motion turns the reveal pop and truth settle into hard cuts | A15 | base.css:187-189 | DESIGN §9 "pops → crossfades" (non-negotiable); the fade token exists and is unused |
| R22 | Hard offset shadow on the hold button | S11 | components.css:303 | DESIGN §2. One line |

## DEFER — real, accepted in principle, too wide for this pass

| finding | raised by | why later |
|---|---|---|
| Type sizes in px ignore the user's font size; at 2× root the hierarchy inverts | A10 | DESIGN §9 wants it, but moving every `type.*` token to rem changes all 25 screens. Its own pass, with all screens re-snapped |
| Profile empty state as a full composed block | P3 | R13 adds the one-line hint; the full block is new UI |

## DISMISS — with the line that settles it

| finding | raised by | reason |
|---|---|---|
| Tracked uppercase eyebrows | S14 (sloplint 67) | DESIGN §2 Type table mandates them |
| Pure #fff / #000 | S14 (sloplint 7b) | DESIGN §2: the monochrome palette is deliberate |
| Em dash in `<title>`, Hallmark stamp, text-wrap balance | S14 | Hallmark house conventions, not project rules |
| Off-4px spacing (×45) | S13 | tokens.json has no spacing scale; nothing to breach |
| `.badge.top` 1.00:1 | S15 | False positive: filled shape |
| Hide the top-bar wordmark on Home | C16 (part) | DESIGN §4: the rosette is "the top-bar brand" on every screen |
| Middle-dot separators | C19 | Hallmark gate 63 is house taste; DESIGN does not rule on it. Not worth churn this pass |
| Three-tier button doc, busy state on sign-in/join | P13 · P12 | Out of scope for the four target screens |
| Sash width → scaleX, clockbar height | S9 | Motion register is game-feel's (gated by check-game-feel); a separate pass |
| Gold glow on the board, themes.css literals | S2 · S1 (part) | Board and theme seam out of scope (segment 6); logged for a theme pass |

## ESCALATE — the owner decides

| id | question | why it is yours |
|---|---|---|
| E1 | Make "Slett profilen" a two-tap confirm? | PRD §10 and the code comment chose one tap on purpose. R18 keeps one tap and only demotes it |
| E2 | DESIGN §2 colour table says `confirmed` is #FFFFFF, "the brightest value"; tokens set it to #000 since the inversion, so the truth plate is the same black as the word chip | A spec amendment: either the table changes or the token does. R2 fixes the invisible label either way |
| E3 | English title "Wor(l)d-Leader" pun and the "political party game" pitch | A naming decision (craft-critic C18) |
