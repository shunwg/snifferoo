// hairline.js — mounts the valgurne Hairline figure (the Protokoll skin's
// centrepiece on Home 01 and the waiting room 10).
//
// The engine is the hairline kernel, vendored unchanged as a CLASSIC script at
// vendor/hairline-kernel.js (MIT, notice in vendor/hairline-LICENSE.txt). It
// defines the one global `HL`, so it must load before this module:
//   <script src="vendor/hairline-kernel.js"></script>
// The figure itself is figure-valgurne.js, the validated figure byte for byte;
// hairline-registry.js catches its `hairline({...})` declaration and must
// evaluate first, which the import order below guarantees.
//
// This mounts the figure the way the hairline bench does — a [data-hairline]
// stage, a 400 × 320 svg made with HL.mk, a read-out object — and nothing else:
// no tour, no autoplay. The figure moves only for a pointer or for set().

import { hlTake } from "./hairline-registry.js";
import "./figure-valgurne.js";

const hlUrne = hlTake("valgurne");

// The palette maps onto the kernel's five --hairline-* inputs. Eik is the
// plate (the ground the plates are filled with), papir the outline, gull the
// one highlight; the medium and dim strokes are papir mixed down into eik.
const hlEik = "var(--color-skin-eik, #2A1C14)";
const hlPapir = "var(--color-skin-papir, #F4EFE3)";
const hlGull = "var(--color-skin-gull, #D9A93C)";
const hlPalette = {
  "--hairline-plate": hlEik,
  "--hairline-edge": hlPapir,
  "--hairline-hi": hlGull,
  "--hairline-mid": `color-mix(in srgb, ${hlPapir} 62%, ${hlEik})`,
  "--hairline-lo": `color-mix(in srgb, ${hlPapir} 34%, ${hlEik})`,
  "--hairline-stroke": "1.1",
};

/**
 * Mounts the ballot box into `el`, sized to fit it at the figure's 5:4.
 * `value` is the number of slips in the box, 0–8 (Home idles at 3; 10 WAIT
 * follows how many lies are in). `label(n)` may give the stage's accessible
 * name, in the current language; without it the stage is decorative.
 * Reduced motion (asked for here or by the OS) holds the rest pose: every
 * change lands at once.
 * @returns {{ set(value: number): void, destroy(): void }}
 */
export function mountUrne(el, { value = 3, reducedMotion, label } = {}) {
  const K = globalThis.HL;
  if (!K) throw new Error("hairline: load vendor/hairline-kernel.js before js/hairline.js");
  K.inject(document);

  const stage = document.createElement("div");
  stage.setAttribute("data-hairline", hlUrne.name);
  for (const [k, v] of Object.entries(hlPalette)) stage.style.setProperty(k, v);
  stage.style.margin = "0 auto";
  const svg = K.mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, stage);
  el.appendChild(stage);

  // The kernel maps the pointer through the stage's box, so the stage keeps
  // the viewBox's 5:4 exactly: the largest 5:4 box that fits the container.
  const fitStage = () => {
    const w = el.clientWidth, h = el.clientHeight;
    const width = h > 0 ? Math.min(w, h * 1.25) : w;
    stage.style.width = `${Math.floor(width)}px`;
  };
  fitStage();
  const ro = typeof ResizeObserver === "function" ? new ResizeObserver(fitStage) : null;
  ro?.observe(el);

  let n = value;
  const name = () => {
    if (typeof label !== "function") { stage.setAttribute("aria-hidden", "true"); return; }
    stage.removeAttribute("aria-hidden");
    stage.setAttribute("role", "img");
    stage.setAttribute("aria-label", label(n));
  };
  name();

  // The read-out lives outside the drawing on the bench; here nothing shows it.
  let readText = "";
  const read = {
    get textContent() { return readText; },
    set textContent(v) { readText = v == null ? "" : String(v); },
  };

  const handle = hlUrne.mount({ stage, svg, read }, n);
  const still = reducedMotion ?? matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still) K.setReducedMotion(true);

  let gone = false;
  return {
    set(v) {
      if (gone) return;
      n = Math.max(0, Math.min(8, Math.round(Number(v) || 0)));
      handle.set(n);
      name();
    },
    destroy() {
      if (gone) return;
      gone = true;
      handle.destroy();
      ro?.disconnect();
      stage.remove();
    },
  };
}
