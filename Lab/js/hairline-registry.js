// hairline-registry.js — catches a Hairline figure's declaration.
//
// A figure file (figure-*.js) is the validated figure, byte for byte, and it
// ends with a call to a global `hairline({ name, means, rules, range, tour,
// mount })`, the way the hairline bench expects. This module must evaluate
// BEFORE the figure, so hairline.js imports it first: it installs that global,
// files each declaration by name, and hlTake() removes the global again once
// the figure has been taken, leaving `HL` (the vendored kernel) as the only
// global the seam needs.

const hlFigures = new Map();

const hlDeclare = (figure) => { hlFigures.set(figure.name, figure); };
globalThis.hairline = hlDeclare;

/** The declared figure called `name`; also retires the temporary global. */
export function hlTake(name) {
  if (globalThis.hairline === hlDeclare) delete globalThis.hairline;
  const figure = hlFigures.get(name);
  if (!figure) throw new Error(`hairline: no figure "${name}" was declared`);
  return figure;
}
