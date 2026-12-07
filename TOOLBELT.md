# TOOLBELT.md — external tools invited into this project

Philosophy: **5–6 active MCPs max.** Every MCP tool definition eats context; a lean belt beats a full one. (Skills are different: they load on demand and cost nothing until invoked — the skill list below can grow.) Install the Core tier by hand; the list below is the record of what is invited.

**Cross-platform tier (Windows + Mac):** Node ≥ 18 — runs the whole `Tools/` toolchain (`validate_deck.mjs`, `tokens-build.mjs`, `serve-lab.mjs`) and the Lab engine tests. This is the only tool the Windows phase needs.

## Core (install day 1)
| Tool | Type | Install | Why |
|---|---|---|---|
| **XcodeBuildMCP** (cameroncooke) | MCP | `claude mcp add xcodebuild -- npx -y xcodebuildmcp@latest` then `npx -y xcodebuildmcp@latest init` | Build, run, device deploy, logs, simulator UI automation — the backbone. Its `init` also installs two companion agent skills |
| **ios-simulator skill** (conorluddy) | Skill | `git clone https://github.com/conorluddy/ios-simulator-skill.git .claude/skills/ios-simulator` | Lets Claude tap through the game and screenshot it — powers our playtest-loop |
| **frontend-design** (Anthropic) | Plugin | `/plugin install frontend-design` | Keeps the UI from drifting into generic-AI look; pairs with DESIGN.md |
| **code-review + security-guidance** (Anthropic) | Plugins | `/plugin install code-review` · `/plugin install security-guidance` | Default review on every change |

## Situational (add when the need appears — not before)
| Tool | Install | Add when… |
|---|---|---|
| **Xcode native MCP** (Xcode 26.3+) | Enable in Xcode → Settings → Intelligence, then `claude mcp add --transport stdio xcode -- xcrun mcpbridge` | You want Apple's own bridge; can replace XcodeBuildMCP if you prefer fewer moving parts. Don't run both with all tools enabled |
| **context7** | Community marketplace → `/plugin` browser | Claude starts hallucinating SwiftUI/SwiftData APIs |
| **xclaude** (bmdragos) | See repo README (installs via Mint) | You're at M7 and want archive→sign→upload→TestFlight driven from Claude. The release-captain skill knows how to use it |
| **Axiom iOS Games skill** | mcpmarket.com/tools/skills/ios-game-development-axiom | If the board ceremony outgrows SwiftUI Canvas (heavy particles/physics) and you move BoardView to SpriteKit |
| **Figma MCP** (official) | figma.com → Dev Mode MCP, then `claude mcp add` per their docs | You start sketching board themes in Figma and want Claude to read the frames |
| **mobile-ios-design skill** | Via XcodeBuildMCP docs page | You want HIG deep-dives beyond DESIGN.md |
| **skill-creator** (Anthropic) | `/plugin install skill-creator` | You catch yourself correcting Claude the same way 3+ times → bake it into a project skill |

## Deliberately NOT invited
| Tool | Why not |
|---|---|
| Unity / Godot MCPs | Wrong tool — this is a SwiftUI app, not an engine game |
| ~~Firebase / Supabase plugins~~ | **Superseded 2026-08-15.** This row said "revisit only at online-multiplayer v3" — that condition was met, and Shun asked for required Google/Apple sign-in. Supabase auth is now an approved exception in CLAUDE.md, reached only through `Lab/js/auth.js` over REST. Firebase stays out. Note the row was about MCP *plugins*: no npm package was added either way, since sign-in is a redirect and one GET |
| Playwright / Chrome DevTools | The Lab is browser-based, but Claude's built-in Browser pane covers it — no extra web MCPs |
| Any analytics SDK MCP | Privacy label is "Data Not Collected" (CLAUDE.md guardrail) |

## House skills & agents (already in this repo)
`.claude/skills/`: **card-author** · **playtest-loop** · **release-captain** · **asset-wrangler** · **game-director** (phase-gated orchestrator) · **qa-gate** (validator battery) · **playtest-panel** (5 simulated player personas) · **motion-designer** (original Lottie assets) · **game-feel** (how the game feels to touch)
`.claude/agents/`: **swift-reviewer** · **swiftui-specialist**
`.claude/commands/`: **/playtest** · **/newcards** · **/ship** · **/theme** · **/director** · **/qa**

**game-feel vs motion-designer** — the split is deliberate and neither may drift into the other. `game-feel` owns *game-state* motion (pawn hops, nose growth, card pops, chip flips, screen entrances), input response, haptics, sound pairing and pacing. `motion-designer` owns *celebration overlays* only, as Lottie JSON. Grounded in Swink's *Game Feel* (2009) ch. 1, which classifies a turn-based bluffing game as "naked polish" — so polish carries the entire feel load, and `game-feel` exists to stop that being spent at random.

### Third-party skills (usable, but not ours)
`.claude/skills/game-design` — installed 2026-08-15 at the user's request from
`rbergman/dark-matter-marketplace`. A single-mechanic evaluation framework: the 5-Component Filter
(Clarity, Motivation, Response, Satisfaction, Fit), a Numbers Policy that forbids unlabelled
figures, a state-machine checklist and a symptom-to-skill debugging table. Genuinely useful here,
and its Response/Satisfaction components trace to the same Swink source as our **game-feel**.

Two caveats, both in its `PROVENANCE.md`. It bills itself as a *hub* and routes to 26 sibling
skills, **25 of which are not installed** — the self-contained frameworks work, the "Deep Dive"
routing does not. And the source repo carries **no licence**, so it is fine on disk but wants
resolving before this repo goes public.

The marketplace also ships its own `game-feel`. **It was not installed and must not be** — ours is
the house skill above, and `Tools/check-game-feel.mjs` gates against it.

`.claude/skills/hallmark` + `.claude/skills/unslop` were installed 2026-12-02 at the user's request
(nutlope/hallmark and 0design/unslop-skill, both MIT, see each folder's `PROVENANCE.md`). They are two
anti-slop auditors for frontend code. **Use them as read-only linters, not as designers.** DESIGN.md
outranks both. Their first run against `Lab/` found a shipped invisible-text bug (the milestone marks on
screen 14) and 34 colour literals outside `tokens.json`, which the Definition of Done forbids but no gate
checks. Hallmark auto-triggers on "build something new", and its pre-flight defers to DESIGN.md.

`.claude/skills/lead-designer` (ours, 2026-12-06) coordinates all of the above as one team. The lead
runs in the main thread (a subagent cannot start subagents) and starts six specialists whose briefs
are in its `agents/` folder: slop-auditor (unslop + hallmark), craft-critic (impeccable + hallmark
gates + awwwards + copy), access-feel-auditor (impeccable audit + DESIGN.md §9 + game-feel),
pattern-scout (astryx patterns, never the library), implementer (git worktree), verifier. It rules
every finding against DESIGN.md before anything is built. In this repo it is a design pass *under*
game-director: token changes still write `.design/<slug>/tokens-delta.md`.

### Reference-only skills (not house skills — do not use for Lurendreier work)
`.claude/skills/reference-game-developer` (Unity/Unreal, MIT) and `.claude/skills/reference-shader-techniques` (HLSL/GLSL) were installed 2026-07-26 from the [Snyk game-dev skills roundup](https://snyk.io/articles/top-claude-skills-3d-modeling-game-dev-shader-programming/) at the user's request, as background reading. **Neither applies to this stack** — we have no game engine, no physics engine, no WebGL and no shader stage. Their auto-triggers were removed for exactly that reason: upstream they fire on "game development", "game optimization", "visual effects" and "rendering optimization", which would have loaded Unity object-pooling advice into CSS work. Each carries a `PROVENANCE.md` with the fetch record, the licence position, and the original frontmatter. For anything they sound like they cover, use **game-feel**.

Asset sourcing lives in `ASSETS.md` — 4 Kenney CC0 packs go in `AssetsIncoming/`, which is **not tracked in git** (download URLs are in ASSETS.md). Lottie authoring: the **text-to-lottie** skill (from `diffusionstudio/lottie`, vendored into `.claude/skills/text-to-lottie/` — see its PROVENANCE.md) backs motion-designer with spec maps, motion-taste rules, and recipes; `Lab/vendor/lottie.min.js` (MIT) powers the Lab preview page at `/Lab/lottie/player.html`.
