# alt-a: Kommunestyresalen

**Idea in one sentence:** every round is a council meeting everyone knows is a farce: proposals go on a ballot, bluffs get struck out of the minutes, and the truth is stamped "vedtatt" with the seal while the gavel falls.

**The one fact only this subject has:** a Norwegian kommunevåpen (municipal coat of arms) must use exactly **two tinctures and one charge**, flat, with no shading. That rule shapes the whole system:
- **Logo:** a shield in asur and gull with one charge, the **ø**. Its ring is a link from the ordførerkjede (chain of office) and its slash is the **gavel**. One drawing works on light and dark: the asur field gives the edge on paper, the gold rim gives it on oak.
- **Player identities:** every player is a two-tincture shield. They are told apart by **heraldic partition** (helt, kløvd, delt, skrådelt; later skråkløvd, kvadrert, sparre, ginnet up to 8 players) and also by tincture, with the initial always in a paper roundel at the centre. You can tell them apart in greyscale.
- **Palette:** metal (gull) and colour (asur), on the materials of the room: møtebok paper, ink, varnished oak, seal-wax red.

## First screen (01 Home, "salen")
Dark oak panelling. The ordførerkjede hangs across the screen from edge to edge, and the medallion is the logo. "Ordføreren" is set in Gloock at 58 px, with "Les rommet." in gold below. One gold primary, "Nytt spill", with a chain-link glyph, then an outline "Slik spiller du" and two text links. The language toggle sits top right as a segmented control. When the screen opens, the medallion swings to rest.

## Signature moment: Klubbeslaget (13 Reveal, the truth beat)
The bluffs are struck through in ink one after another, and each shows its verdict "Forkastet", its author and who it fooled. Then the seal-red stamp ("Sannheten" plus a drawn tick) **lands** on the truth with the game's only overshoot, and the row dips 2 px as if the table took the blow. The truth is the only entry set in Gloock and never struck, inside a double rule.

## Motion language: "møtets gang"
| Beat | What moves | Duration and easing |
|---|---|---|
| **Klubbeslaget** | seal: scale 1.7 to 1, rotate -16° to -9°, fade in; then a 2 px row dip | 260 ms `cubic-bezier(.3,1.6,.5,1)`, dip 140 ms ease-out, starts 500 ms after the last strike |
| **Strykningen** | an ink line drawn left to right across each bluff (one per wrapped line) | 360 ms `cubic-bezier(.16,1,.3,1)`, 450 ms between entries |
| **Krysset** | two strokes cross the ballot box on selection | 2 × 160 ms ease-out, the second offset 140 ms |
| **Kjedet svinger** | the Home medallion swings -5° / +3° / -1.2° / 0 | 1600 ms ease-out-expo, once per visit |
| **Trykket** | a pressed button sinks 2 px and the gold darkens | 90 ms transform, 140 ms colour |

Reduced motion: the seal and strikes fade in over 150 ms, the chain stays still, the button changes colour only. Every element starts from its visible state, so nothing depends on the animation to be seen.

## Palette, roles and measured contrast (WCAG ratios)
| Token | Hex | Role |
|---|---|---|
| Papir | #F4EFE3 | play-screen ground (the minutes) |
| Papir lys | #FBF6EA | entries and ballot rows |
| Papir linje | #E9E1CF | rules, sunken fills, disabled |
| Blekk | #1D1F2B | text, strikes, outlines |
| Blekk 2 | #55525A | secondary text |
| Eik | #2A1C14 | Home and **GM private ("Lukket møte")** ground |
| Eik dempet | #C9B9A0 | secondary text on oak |
| Gull | #D9A93C | **your turn / primary**, chain, logo charge (fill only, never text on paper) |
| Gull lys | #F5E9C8 | your-turn band, selected ballot |
| Segl | #9C2A22 | **truth** |
| Segl lys | #F8E9E2 | truth row |
| Asur | #23408E | **game master / GM decoy**, focus ring, logo field |
| Vert / Purpur / Tenné | #2F5F3E / #5E3B6E / #8A4B1E | player tinctures (Blekk is the fourth) |

Text pairs, measured:
- Blekk on Papir 14.26 · on Papir lys 15.18 · on Papir linje 12.58 · on Gull lys 13.54 · on Segl lys 13.83
- Blekk 2 on Papir 6.68 · on Papir lys 7.10 · on Papir linje 5.89 · on Gull lys 5.95 · on Segl lys 6.47
- Blekk on Gull (button) 7.55 · hover #E4B852 8.79 · pressed #C29530 5.95
- Segl on Papir 6.61 · on Papir lys 7.04 · on Segl lys 6.41
- Asur on Papir 8.34 · on Papir lys 8.87
- Papir on Eik 14.36 · Eik dempet on Eik 8.58 · Gull on Eik 7.60 · Papir on Eik 2 12.19 · Eik dempet on Eik 2 7.28
- Papir on Vert 6.47 · on Purpur 7.87 · on Tenné 5.89 · on Blekk 14.26 (in case tokens ever carry paper text)
- Non-text: Gull on Papir is only 1.89, so every gold surface on paper carries a 1.5 to 2 px ink outline. Gull rim on Asur is 4.41.

## Type pair
- **Gloock** (OFL): a high-contrast display serif with the weight of engraved civic lettering. Used for the title, the word under vote, ballot letters, the truth, and headings. Its Norwegian glyphs (ø, å) are checked in the render.
- **Atkinson Hyperlegible** (OFL): body, proposals, names, buttons. It was drawn to tell letters apart at a distance, which is the job of reading across a table. 16 to 18 px body; labels are sentence case, never tracked capitals.

## Roles: one council gesture each, colour comes second
| Role | Gesture (works without colour) | Colour |
|---|---|---|
| Truth | stamped seal with a tick, double rule, Gloock, never struck, "Vedtatt som sannheten" | Segl |
| Bluff | struck through in the minutes, "Forkastet", author and who it fooled | Blekk |
| GM decoy | dashed frame, gavel icon, "ordstyrerens falske svar", the GM's token | Asur |
| Your turn / primary | chain-link glyph, solid fill, the only gold on screen | Gull |
| Game master (private) | "Lukket møte": the screen switches from paper to oak, with a sealed-shield icon | Eik |
| Players | heraldic partition plus initial in the roundel | four tinctures |

## Copy notes
All strings come from `STR.nb` except these comp proposals, which need nb and en keys: "Lever stemmen" / "Cast your vote", "Stemmen kan ikke trekkes tilbake." / "No take-backs.", "Kryss av for ett forslag. Ditt eget svar er skjult." (extends `cantOwn`), "Forkastet" / "Struck", "Vedtatt som sannheten" / "Carried: the truth", "lurte" / "fooled", "fant den" / "found it". The GM word stays **ordstyrer**, as in the live copy.

## Swap test
Take away the council and nothing is left: the ø-as-chain-link-and-gavel mark only reads for a game called *Ordføreren*. Two-tincture heraldic tokens only make sense in a Norwegian municipal frame. Striking a proposal out of the minutes and stamping the winner "vedtatt" only means something where a vote decides the truth. Put this skin on a trivia app or a dating app and every gesture lies.

## Honest risk
1. **Solemnity can smother the playfulness.** The oak, the serif and the seal can read as a public-sector form rather than a party game. The joke has to come from copy and motion (the dip, the strike), and if the copy goes flat the skin turns dull.
2. **The struck-through bluffs cost some legibility** at reveal, exactly when people want to re-read the lie. Mitigations: Blekk 2 text, a 2 px line at 60 % height, and the author line stays unstruck. This needs a real table test.
3. **Heraldic tokens get dense at 8 players and 26 px.** Partitions such as gyronny or chevron need a test at Dynamic Type XL. The fallback is to drop the partition and keep tincture plus initial.
4. Seal red and asur are close in hue luminance for some colour-vision types. The gestures carry the role, but the two should never appear unlabeled next to each other.
