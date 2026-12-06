# remake-01 — Ordføreren, a new design world from scratch (opt-in skin)

**Ask (Shun, 2026-12-06):** remake the whole design and UI from scratch, all new assets from buttons to
logo, and add motion. Skills: design-director (orchestrates), impeccable (lead, Operate mode for play
screens), hallmark (craft floor + sloplint), astryx (component anatomy and states only; the stack stays
vanilla JS + CSS), hairline-create (one isometric line figure, vendored engine, Home centrepiece).

**Decisions already taken by Shun**
- Opt-in skin beside the old look: `?skin=<name>`, remembered in the profile. Default look unchanged.
- Clean slate, keep the name "Ordføreren". New palette, type, logo, components, motion.
- Hairline engine (MIT) may be vendored into `Lab/vendor/` with a CLAUDE.md exception row.

**Product truth that does not change:** PRD rules, every screen 01–25 and its job, all nb+en copy keys,
the engine, the transport seam, the board theme seam (Salongen/Fjellet/Verdensrommet keep their rules),
accessibility floor (DESIGN.md §9: 4.5:1, nothing by colour alone, reduced motion → crossfades, Dynamic
Type XL, 44 px targets), offline single-file bundle (fonts must be bundled, OFL), no analytics.

**The game in one line:** a Norwegian living-room bluffing game. One player is spillmester (game master)
and holds an obscure word plus its true meaning; everyone else invents a fake definition; all versions are
read out, players vote for the one they think is true; points for finding the truth and for fooling
others; pawns hop along a board. Played round a table, often on one passed phone. Voice: playful
conspirator, sentence case, never childish (DESIGN.md §8).

**Roles that need distinct visual treatment:** truth, bluff, GM decoy, your turn / primary action,
game master (private), player identities (up to 8; initial always inside the token).

**Screens for the concept round:** 01 Home, 11 Vote, 13 Reveal (truth beat). Current renders:
`Screens/png/01-home.png`, `11-vote.png`, `13-reveal.png`. Copy from `Lab/js/state.js` (STR.nb).
Live app: `node Tools/serve-lab.mjs <port>` → `/Lab/index.html?fixture=NN`.

**Out of scope:** Reference/ (FROZEN), deck content, rules, network code.
