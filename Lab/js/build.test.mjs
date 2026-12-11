// build.test.mjs — the bundle's CSS comment stripper (Tools/css-strip.mjs).
// The stripper only runs in Tools/build-standalone.mjs; a mistake there shows up
// only in dist/Lurendreier.html, never while serving the Lab, so it is pinned here.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripCssComments as strip } from "../../Tools/css-strip.mjs";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
const BUILD = read("../../Tools/build-standalone.mjs");
const CSS_FILES = JSON.parse(BUILD.match(/const CSS_FILES = (\[[^\]]*\])/)[1]);

test("comments go, the rules around them stay", () => {
  assert.equal(strip(".a { color: red; } /* why */\n.b { x: 1 }"), ".a { color: red; } \n.b { x: 1 }");
  assert.equal(strip("/* a\n   long note */\n.a { x: 1 }"), ".a { x: 1 }");
  assert.equal(strip(".a {\n  /* note */\n  x: 1;\n}"), ".a {\n  x: 1;\n}");
  assert.equal(strip(".a { x: 1 /* inline */; }"), ".a { x: 1 ; }");
});

test("a /* inside a string or an unquoted url() is text, not a comment", () => {
  assert.equal(strip(`.a::before { content: "/* not */"; }`), `.a::before { content: "/* not */"; }`);
  assert.equal(strip(`.a::before { content: '/*'; } /* gone */`), `.a::before { content: '/*'; } `);
  assert.equal(strip(`.a { content: "say \\"/*\\" ok"; }`), `.a { content: "say \\"/*\\" ok"; }`);
  assert.equal(strip(`.a { mask: url(data:image/svg+xml,a/*b*/c); }`), `.a { mask: url(data:image/svg+xml,a/*b*/c); }`);
  assert.equal(strip(`.a { mask: url( "x/*y.svg" ) }`), `.a { mask: url( "x/*y.svg" ) }`);
});

test("tokens never fuse, compound selectors never split", () => {
  assert.equal(strip("a/**/b"), "a b");          // two idents stay two
  assert.equal(strip(".a/**/.b{}"), ".a.b{}");   // still a compound selector
  assert.equal(strip("calc(1px/**/+/**/2px)"), "calc(1px+2px)");
});

test("notices marked /*! are kept, unterminated comments end the sheet", () => {
  assert.equal(strip("/*! licence */\n.a{}"), "/*! licence */\n.a{}");
  assert.equal(strip(".a{} /* open"), ".a{} ");
});

test("every bundled stylesheet: no comment survives, nothing else changes", () => {
  for (const f of CSS_FILES) {
    const src = read(`../css/${f}`);
    const out = strip(src);
    assert.equal(strip(out), out, `${f}: stripping twice changes it`);
    // Outside strings, the structure is untouched: same braces, semicolons, parens.
    const shape = (s) => s.replace(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g, "S")
      .replace(/\/\*[\s\S]*?\*\//g, "").replace(/[^{};()]/g, "");
    assert.equal(shape(out), shape(src), `${f}: braces/semicolons changed`);
    assert.ok(!/\/\*(?!!)/.test(out.replace(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g, "S")
      .replace(/url\([^)"']*\)/g, "U")), `${f}: a comment survived`);
    assert.ok(out.length < src.length || !src.includes("/*"), `${f}: nothing was stripped`);
  }
});

test("the build strips the game's CSS and leaves the font sheets' licence notes", () => {
  assert.match(BUILD, /import \{ stripCssComments \} from "\.\/css-strip\.mjs"/);
  assert.match(BUILD, /CSS_FILES\.map\(\(f\) => read\(`Lab\/css\/\$\{f\}`\)\.then\(stripCssComments\)\)/);
  const fontBlock = BUILD.match(/const fontCss = \[[\s\S]*?\]\.join\("\\n"\);/)[0];
  assert.ok(!fontBlock.includes("stripCssComments"), "font sheets must keep their notes");
});
