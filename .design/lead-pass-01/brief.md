# Brief — lead-pass-01 (Ordføreren, browser Lab)

**Target screens** (render with http://localhost:8787/Lab/index.html?fixture=NN, viewport 430×932):
- **01 Home** — first impression: what the game is, start a game. Job: get a group playing in one tap.
- **13 Reveal** — the signature moment: lie by lie, who fooled whom. Job: drama that reads across a table.
- **16 Winner** — the payoff. Job: crown the winner, credit the best liar ("Størst oppslutning"), restart.
- **19 Profile** — the player's own record. Job: honest stats, erasable. Visibly broken today ("👃 undefined").
Before captures (2x): /home/user/snifferoo/.design/lead-pass-01/before/{01,13,16,19}.png

**Design authority (beats every skill):** /home/user/snifferoo/DESIGN.md (monochrome light system §2,
surface language §2, rosette/oppslutning §4, motion §7, voice §8, accessibility floor §9 —
eyebrows ARE uppercase tracked by design; pure white page and black planes ARE the palette).
/home/user/snifferoo/CLAUDE.md (no colours/fonts outside DesignSystem/tokens.json; every string nb + en;
Reference/ is FROZEN; Lab/css/tokens.css and DESIGN-TOKENS.md are GENERATED).

**Stack:** vanilla JS + CSS, no framework. Screens drawn by Lab/js/ui.js (SCREENS.<ID>), strings in
Lab/js/state.js (STR nb/en), styles in Lab/css/{base,components,screens,themes}.css, tokens in
DesignSystem/tokens.json → node Tools/tokens-build.mjs. Fixtures in Lab/js/fixtures.js.
Server already running on :8787. Playwright available via require('playwright').

**Skill paths:**
- unslop: /home/user/snifferoo/.claude/skills/unslop
- hallmark: /home/user/snifferoo/.claude/skills/hallmark
- impeccable: /root/.claude/skills/synced/50c72605-8298-48a0-afbc-369a7f0c82fa_43bbb492-906e-4558-8e6d-1ad600bc7d06/impeccable
- awwwards: /root/.claude/skills/synced/50c72605-8298-48a0-afbc-369a7f0c82fa_43bbb492-906e-4558-8e6d-1ad600bc7d06/awwwards
- game-feel: /home/user/snifferoo/.claude/skills/game-feel (project motion register; gate Tools/check-game-feel.mjs)
- astryx: the `astryx` command is installed (v0.7.19). The project does NOT use Astryx.

**Lint scope:** Lab/index.html Lab/css/base.css Lab/css/components.css Lab/css/screens.css Lab/css/themes.css
and Lab/js/ui.js for markup. Skip Lab/vendor, Lab/css/tokens.css, Reference/, dist/.

**Out of scope:** the board (14) was fixed last pass; new features; any change to game rules;
a new visual world. Improve inside the existing system.
