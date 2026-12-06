# Provenance

Vendored from https://github.com/0design/unslop-skill (`skills/audit/`, commit `12a35cc`, 2026-11-06) on 2026-12-02,
at the user's request. Licence: MIT, see `LICENSE` in this folder.

One local change: frontmatter `name: audit` became `name: unslop`, because a skill called "audit" would collide
with every other auditing verb in this repo.

Installed skill-only, not as the plugin, so **the remote rule canon (an MCP server at oleg.design) is not
connected** and no npm dependencies were installed. The skill says this means an audit can never claim a pass.
That is fine: what we use is the local, zero-dependency detector:
`node .claude/skills/unslop/scripts/detect.mjs Lab --json`. It is read-only. Its fix plans go in `plans/`.
Before acting on a finding, check it against DESIGN.md and CLAUDE.md, since a sourced decision beats the detector.
