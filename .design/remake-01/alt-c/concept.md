# Alt C: Valgvake (election night)

**Idea in one sentence:** the whole game is a printed election night. Every surface is either a paper
ballot slip (stemmeseddel) or an ink tally graphic, the vote is a live count, and the reveal is the
moment a result gets called.

## First screen (01 Hjem)
Ink night. The new mark (a ballot slip whose marked ring, struck through by a vermilion pen stroke,
makes the ø) drops onto the table. Under it sits the wordmark "Ordføreren" in condensed tally type,
with "Les rommet." in count-yellow italic and the pitch on one line. The language toggle (Norsk / English)
is printed as a two-slot segment. Below: "Nytt spill" (yellow, with a drop-into-the-box icon), "Slik spiller du"
as a paper slip button, and "Profilen din" and "Om" as underlined links. Nothing else exists on the screen.

## Signature moment: Kåringen (13, the truth beat)
The bluffs are counted first. Each slip lands, its bar grows and its number ticks up, then a red
"Løgn" stamp slams down. Only after that does the ink "Sannheten" panel open. It wipes in from the left like a
broadcast graphic, the truth's count ticks up, and the double-ruled green stamp lands last, with one soft
green pulse around the panel. The result is called, not shown.

## Motion language
| Beat | What | Duration / easing |
|---|---|---|
| **Innlevering** (slip in) | the slip rises 16 px and settles from a 0.8° tilt | 320 ms, `cubic-bezier(.16,1,.3,1)`, 110 ms stagger |
| **Opptelling** (count) | the bar grows with `scaleX` from 0 while the tabular numeral counts up (cubic ease-out) | 620 ms, `cubic-bezier(.22,1,.36,1)` |
| **Stempel** (stamp) | scales from 1.5× to 0.97× to 1× with a 1.5 px blur that clears, keeping its own rotation | 200 ms (truth: 240 ms), `cubic-bezier(.3,0,.2,1)` |
| **Kåringen** (the call) | the truth panel opens with `clip-path: inset()` from the left, then its count runs, the stamp lands and one 700 ms pulse plays | 460 ms, `cubic-bezier(.16,1,.3,1)` |
| **Brett** (fold) | your own slip folds away with `rotateX`. On vote, choosing a slip draws the pen tick (stroke-dashoffset, 220 ms) | 240 ms |

Reduced motion: every beat becomes a 200 ms opacity crossfade (rows first, then the call 260 ms later),
the numbers appear at their final values and nothing moves through space. The default DOM holds the
final state, so the page is complete with scripting off. The comp has a live replay button plus a
"Redusert bevegelse" toggle that runs the crossfade path.

## Palette (roles)
| Token | Hex | Role |
|---|---|---|
| ink | #15130F | night background |
| ink-2 | #221F19 | tally graphic panels |
| ink-line | #3A352C | hairlines, bar tracks |
| paper | #F3EEE2 | ballot slips |
| paper-2 | #E6DFCF | folded slip, bar track on paper |
| text / muted | #1B1814 / #5B5447 | print on paper |
| muted-ink | #B3AA99 | secondary text on ink |
| action | #F2C230 (hover #F7D25A, pressed #D9A915) | your turn, primary action, selection ring |
| truth | #1D7148 on paper / #4CBF80 on ink | the called truth |
| bluff | #B8351E | the Løgn stamp, the logo's pen stroke |
| gm | #4B3E9E on paper / #A99BF0 on ink | game master (private), GM decoy |
| players | Åse #E08A2E circle · Markus #3E9AA8 square · Ingrid #D16A9A diamond · Jonas #9AAB36 hexagon | identities, initial always inside |

### Measured contrast of every text pair (WCAG)
| Pair | Ratio |
|---|---|
| text on paper | 15.28 |
| muted on paper | 6.47 |
| muted on paper-2 (folded slip) | 5.64 |
| paper on ink / ink-2 | 16.02 / 14.19 |
| muted-ink on ink / ink-2 | 8.06 / 7.14 |
| paper and muted-ink on sheet #0D0C0A | 16.89 / 8.50 |
| ink on action (primary) / on hover / on pressed | 11.07 / 12.65 / 8.51 |
| action on ink (tagline, selected letter) | 11.07 |
| muted-ink on ink-2 (disabled button) | 7.14 |
| truth-hi on ink-2 (stamp) / ink on truth-hi (letter C) | 7.10 / 8.01 |
| bluff on paper (Løgn stamp) | 5.09 |
| gm on paper (decoy note, stamp, letter) | 7.31 |
| gm-hi on ink-2 ("Åse er ordstyrer") | 6.76 |
| ink on player hues (initials) | Åse 6.93, Markus 5.65, Ingrid 5.51, Jonas 7.29 |
| player hue on ink (waiting, hollow tokens) | same as above |

Non-text: truth-hi bar on ink-line track 5.26. Avoid one pair: bluff on paper-2 is 4.44, so bluff red never
sits on the folded or track tone as text.

### Roles never by colour alone
- **Truth:** a double-ruled rectangular stamp with a ✓ icon and the word "Sannheten", on an ink panel (not a slip) that opens last.
- **Bluff:** a single-ruled stamp with an ✕ icon reading "Løgn", plus "skrevet av" and the author token.
- **GM decoy:** dashed slip rule, dashed letter box, a diamond icon, "Falskt svar" and "ordstyrerens falske svar".
- **Your turn / primary:** yellow fill, a drop-into-the-box icon, and a label that names the action ("Stem på C"). The selected slip shifts right and tilts, its box inverts and a pen tick is drawn.
- **Game master:** an indigo line with a padlock-seal icon ("Åse er ordstyrer").
- **Players:** four shapes (circle, square, diamond, hexagon) with the initial inside. A hollow dashed outline means "has not voted yet".

## Type pair
- **Big Shoulders Display** 800 to 900 (OFL): the broadcast voice for the word, the numbers, buttons and stamps. Condensed, so "dvergmål" fits at 62 px and tallies read across a table.
- **Newsreader** 400 to 600 (OFL), optical sizes: the ballot and dictionary voice for definitions, body copy and labels. Definitions look like dictionary entries, which makes a lie look plausible.
- Both have full ø/å/æ coverage. For the offline single-file bundle both get subset and inlined as woff2.

## Why it passes the swap test
Swap the paper slips for cards and the tallies for chips, and the reveal stops being a *count*. The
game's own vocabulary already belongs to an election: ordfører, ordstyrer, stemme, oppslutning
("rommets oppslutning"). Here that vocabulary becomes the whole material, so the form *is* the scoring:
one vote is one tick of a bar, and fooling the room is a vote count you watch climb. No other bluffing
game or generic party skin gets this for free, and the mark (the struck ring as the ø) only works for this name.

## Honest risk
1. **Election night is a serious genre.** Pushed too far it reads as civic or political, or as a broadcaster pastiche. The guard: no channel bugs, no tickers, no news-red-and-blue, no studio chrome, only paper and a count. The copy has to stay playful ("Løgn" stamps, not "Forkastet").
2. **Dark-first** depends on the living-room-at-night scene. In daylight the slips carry the screen, but 01 is mostly ink.
3. **The count needs pacing.** With 8 players and 8 slips, a 110 ms stagger plus 620 ms counts gets long. Bluffs with 0 votes should skip their count and land as one stamped group.
4. **Two new copy keys** the comp needed and STR lacks, nb/en: `stampBluff` "Løgn" / "Lie", `castVote(l)` "Stem på {l}" / "Vote {l}" (the Lab votes on tap today, so this adds a confirm step to 11 that PRD would have to bless). "Falskt svar" reuses the existing decoy wording.
5. The perforated top edge is cut from ink, so it only works on ink. A slip on paper needs a different edge.
