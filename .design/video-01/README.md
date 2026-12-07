# video-01: "Les rommet" intro and trailer

These are portrait films (720×1280, 30 fps) for Lurendreier in the Protokoll look. Four fictional players, generated in code, play one round at a lamp-lit oak table:

- Åse, the ordstyrer, reads "dvergmål" from a card only she sees.
- Everyone sketches an answer in pencil in a small spiral notebook. The film shows Markus's lie over his shoulder and then close.
- The pages are torn out, folded and posted into the valgurne.
- The five answers are read out as strips A–E.
- One poker-face beat follows, with all four faces held blank and staring into the lens.
- The shield tokens slide onto the answers the players believe.
- Markus's lie fools two players ("lurte 2"), and the truth is stamped "Vedtatt".
- The two fooled players drop their jaws, and Markus answers with a side-glance and a lopsided smirk.

The round content is the repo's own (`Lab/js/state.js` MINI_DECK / MINI_FAKES). The end card and the card back carry the Lurendreier arms from `logo-lurendreier.svg`, which the scene loads as an image and does not redraw.

`scene.html` is a self-contained three.js scene that exposes `window.renderAt(t)`. It is deterministic: there is no clock and all noise is seeded. The URL picks the timeline:

- `?cut=trailer&lang=nb|en` is the 48 s trailer, with "Protokoll § n" kickers.
- `?cut=intro&lang=nb|en` is the 12 s intro. It keeps a 150 px caption safe area on each side and ends on a flat `#2A1C14` end card.

**Re-render.** Run `NODE_PATH=$(npm root -g) node render.cjs --cut trailer --lang nb --out <frames>`. Add `--stills 11,36.4` to render single frames instead.

- The script serves the repo root locally, because the captions load `Lab/vendor/protokoll-fonts.css`.
- It drives headless Chromium through Playwright, with SwiftShader for WebGL.

`./audio.sh trailer-audio.m4a` builds the trailer soundtrack from ffmpeg generators only.

**Encode.** Encode the trailer with:

```
ffmpeg -framerate 30 -i <frames>/f%05d.jpg -i trailer-audio.m4a -vf "scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:v libx264 -crf 20 -preset slow -c:a copy -t 48 -movflags +faststart trailer.mp4
```

The intros use the same command at `-crf 27` with `-an`, because the app plays them muted. `trailer.mp4` and `intro.mp4` are the bokmål cuts, and the `-en` files are English.

**Licences.**

- `three.module.js` is three.js r160 (MIT, header kept).
- Gloock and Atkinson Hyperlegible are SIL OFL 1.1 and load from the Lab's vendored CSS.
- The arms are the project's own `logo-lurendreier.svg`. The seal, roundel and tokens redraw the project's own Protokoll marks (`Lab/js/marks.js`).
- Every model, texture, motion and sound here is original and generated in code.
- The 54 % line cites Bond & DePaulo (2006), *Accuracy of deception judgments*, a meta-analysis of 206 studies.
