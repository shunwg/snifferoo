# Provenance

Vendored from https://github.com/nutlope/hallmark (`skills/hallmark/`, commit `04977e1`, 2026-11-11) on 2026-12-02,
at the user's request. Licence: MIT, see `LICENSE` in this folder. Unmodified.

How it applies here: Hallmark is a *website/landing-page* skill. Its own pre-flight says a root `DESIGN.md` is a
locked system that overrides its defaults, and ours does. So its taste rules that contradict DESIGN.md (tracked
uppercase eyebrows, pure #fff/#000 in the monochrome palette, its themes and page shapes) are **dismissed, not
fixed**. What earns its place is the zero-dependency linter: `node .claude/skills/hallmark/scripts/sloplint.mjs
Lab/index.html Lab/css --genre playful --scope app` (add `--render` for contrast checks in a real browser).
Use it as `/hallmark audit <path>`, which reports and edits nothing. Do not run `/hallmark redesign` on the Lab.
