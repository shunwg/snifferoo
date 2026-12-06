# Alt B — "the user"

**Idea.** One passed phone, read at arm's length: every screen says who holds it, the word is the biggest thing on the glass, there is exactly one lamp-amber thing to press, and it sits under the thumb.

## First screen (01 Home)
Night-room ground (#17130F), no decoration. Top row: sound button left, Norsk/English segmented toggle right. Centre-left: the Ø-tick mark at 104 px, "Ordføreren" at 58 px Bricolage 800, "Les rommet." in lamp amber, the pitch line in dimmed paper. Bottom third, in thumb reach: "Nytt spill" (64 px tall, the only filled thing), "Slik spiller du" outlined, then "Profilen din" and "Om" as underlined links. About 20 words on the screen.

## Signature moment
Two halves of one idea: **who** and **what**.
- **The holder band** (11): a full-width band in the current player's identity colour, their token shape at 52 px with an ink ring, and the existing copy `votingTime(n)` ("Markus, hva er sannheten?") with the clock. From across the table you see "the blue square is up" before you can read a letter.
- **The truth landing** (13): bluffs land compact, their letter struck by the Ø slash, author token and voter tokens beside them; the truth then floods out of its tick into a full-width mint card, with "Sannheten" at 30 px and the definition at 25 px. Readable from the sofa.

## Motion language
| Beat | What moves | Duration and easing |
|---|---|---|
| **Bytte** (handover) | Holder band slides down 24 px and fades in with the new identity colour and shape | 280 ms, cubic-bezier(.16,1,.3,1) |
| **Trykk** (press) | Primary sinks 4 px, its 5 px under-ledge collapses to 1 px, fill darkens | 90 ms down cubic-bezier(.3,0,.5,1), 160 ms back expo-out |
| **Valg** (pick) | Letter badge fills amber, 3 px border draws, tick strokes on | 140 ms fill, 180 ms stroke, expo-out |
| **Avsløring** (unmask, per bluff) | Slash strokes across the letter (dashoffset), author token slides in from left, voter tokens stagger | 220 ms slash, 240 ms author, 60 ms stagger |
| **Landing** (truth) | Mint floods from the tick outward (clip-path circle), tick draws, label rises 6 px | 520 ms flood, 180 ms tick, expo-out |

Reduced motion: every beat becomes a 150 to 200 ms crossfade; the press keeps its colour change but drops the translate. The landing still reads because colour, tick and the word "Sannheten" all arrive.

## Palette (roles) and measured contrast (WCAG 2.x)
| Token | Hex | Role |
|---|---|---|
| ground | #17130F | page, lamp-lit night |
| surface / surface-2 | #231E19 / #2F2822 | option rows / selected and hover |
| paper | #F5EEE4 | primary text |
| paper-dim | #C4B8A8 | secondary text |
| line | #736455 | outlines (3.24:1 on ground) |
| lamp | #FFB443 | your turn / the one action / selection |
| truth | #5FD08F | truth, always with a tick |
| bluff | #FF8A73 | bluff, always with the struck letter |
| gm | #C3AEFF | game master and decoy, always with keyhole + dashed frame |
| Åse / Markus / Ingrid / Jonas | #FFC2DD / #9FD3FF / #F4E38A / #E9B48A | identity, always with shape (circle / square / hexagon / arch) and the initial inside |

Text pairs: paper on ground 16.04, on surface 14.34, on surface-2 12.60 · paper-dim on ground 9.48, on surface 8.47, on surface-2 7.44 · lamp on ground 10.44 · bluff on surface 7.19 · gm on ground 9.52 · ink on lamp 10.44, on hover 11.93, on pressed 8.34 · ink on truth 9.60 · ink on bluff 8.04 · ink on gm 9.52 · ink on Åse 12.33, Markus 11.65, Ingrid 14.26, Jonas 10.00 · disabled #A89C8C on #2F2822 5.39. Every pair clears 4.5:1; the lowest is the disabled label.

## Type pair
**Bricolage Grotesque** (OFL) 700 to 800, optical size 96 for the word, names, letters and numbers: a grotesque with ink-trap character that stays legible at 54 px across a room. **Atkinson Hyperlegible Next** (OFL) 400 to 800 for everything read: built for low-vision legibility, which is the 1 m problem. Both must be bundled for the offline file.

## Roles, never by colour alone
truth = tick in an ink badge + word "Sannheten" · bluff = letter struck by a slash + author line · GM decoy = dashed frame + keyhole + "Ordstyrerens falske svar" · your turn = the single filled button + selected row tick · game master = keyhole beside their token · players = shape + initial.

## Swap test
Cover the name and the screens still belong to this game only: the Ø is a Norwegian letter, its slash is the game's "lie" mark and its tick the "truth" mark, and that pair of strokes recurs on the bluff badges and the truth badge. The holder band is built around one phone moving between people, which no single-device app needs. Swap in a generic logo and the struck letters and tick lose their source.

## Honest risk
It is quiet. Personality sits in type, the press and one amber, so it can read as a well-made utility rather than a party; the board and celebration screens would have to carry the joy this direction withholds. Second: Atkinson draws a slashed zero, which echoes Ø in timers; numbers are set in Bricolage in the build. Third: eight identity colours plus four role colours crowd the pastel range; the shapes do the real work and must never be dropped. Copy notes: "Stem på D" / "Vote D" is a new string (vote is tap-to-vote today), and `theTruth` would move from "SANNHETEN" to sentence case "Sannheten".
