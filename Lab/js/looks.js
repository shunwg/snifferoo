// looks.js — the styles a player can pick under «Stil» (screens 18, 19).
//
// Klassisk is the absence of any attribute (and no longer the default: LK_DEFAULT below).
// Protokoll is <html data-skin="protokoll">.
// The looks (2026-12-09 and -10, .design/looks/spec.md) are Protokoll's structure with
// other values: <html data-skin="protokoll" data-look="nattmote">. data-skin stays
// "protokoll", so every Protokoll branch in ui.js keeps rendering, and the look only
// swaps tokens (DesignSystem/tokens.json → skins.<look>, extends "protokoll") plus one
// CSS file of signature parts (Lab/css/look-<name>.css).
//
// Pure: no DOM, no storage, so the mapping is testable without a browser.
// Top-level names carry the lk* prefix (the standalone bundle shares one scope).

export const LK_LOOKS = ["nattmote", "hyttekveld", "sendetid", "rosetrykk", "hoylytt", "utslag", "svarthvitt", "kryssord", "snakkeboble", "napp", "hull", "maska", "tampen", "falsk"];
/** What a new player sees, and what any player sees until they pick under «Stil». Høylytt since
 *  2026-12-13 (DESIGN §10), when Shun asked for a coloured, animated style as the normal one;
 *  Klassisk, the greyscale system of DESIGN §2, stays one pick away. Only a pick is stored, so
 *  changing this moves everyone who never chose and no one who did. */
export const LK_DEFAULT = "hoylytt";
/** The order of the picker on 18 and 19: the default first, then Klassisk, Protokoll and the looks. */
export const LK_STYLES = [LK_DEFAULT, "classic", "protokoll", ...LK_LOOKS.filter((l) => l !== LK_DEFAULT)];

/** Any input → a style that exists. Unknown or missing means the default. */
export const lkValid = (name) => (LK_STYLES.includes(name) ? name : LK_DEFAULT);

/** The two attributes a style sets on <html>; null means "remove it". */
export function lkAttrs(name) {
  const s = lkValid(name);
  if (s === "classic") return { skin: null, look: null };
  return { skin: "protokoll", look: LK_LOOKS.includes(s) ? s : null };
}

/** Read the style back from the two attributes (the inverse of lkAttrs). */
export function lkFromAttrs(skin, look) {
  if (skin !== "protokoll") return "classic";
  return LK_LOOKS.includes(look) ? look : "protokoll";
}

/** The string key of a style's name: skinClassic, skinProtokoll, skinNattmote … */
export const lkLabelKey = (name) => {
  const s = lkValid(name);
  return `skin${s[0].toUpperCase()}${s.slice(1)}`;
};

/** Looks whose room has been re-lit and rendered (.design/table3d/render-table3d.cjs
 *  --look <name>). A look not listed here sits in Protokoll's room; a test checks
 *  that every listed folder holds its three pictures. */
export const LK_ROOMS = ["nattmote", "hyttekveld", "sendetid", "rosetrykk", "hoylytt", "utslag", "svarthvitt", "kryssord", "snakkeboble", "napp", "hull", "maska", "tampen", "falsk"];

/** Folder of the pre-rendered room (back, front, tavle-near). Each look has its own
 *  light; the kit, the cast and table3d.json stay shared in `base`. */
export const lkRoom = (name, base = "media/table3d") =>
  (LK_ROOMS.includes(name) ? `${base}-${name}` : base);
