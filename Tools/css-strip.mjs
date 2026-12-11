// css-strip.mjs — drop /* … */ comments from a stylesheet, for the bundle only.
//
// The Lab's stylesheets explain themselves at length, and those notes stay in
// the source. In dist/Lurendreier.html they are ~70 KB the player downloads and
// never reads, inside a file with a hard size budget. build-standalone.mjs runs
// the game's own CSS through this; the vendored font sheets keep their licence
// notes untouched.
//
// What it must never do is change what the CSS means:
//  - a "/*" inside a quoted string ("a/*b", content: '/*') is text, not a comment;
//  - an unquoted url(…) is one token, so a "/*" in a data URI stays;
//  - "/*!" comments are kept, by the usual convention for notices;
//  - a comment between two word characters (a/**/b) becomes one space, so the
//    two tokens never fuse; anywhere else it becomes nothing (.a/**/.b stays the
//    compound .a.b, as the browser reads it).
// A line left holding only whitespace by a removed comment is dropped.
// Zero dependencies; pure (string in, string out).

const WORD = /[A-Za-z0-9_\-\u0080-￿]/;

export function stripCssComments(src) {
  let out = "";
  let i = 0;
  const n = src.length;
  while (i < n) {
    const c = src[i];
    // quoted string: copy verbatim, honouring backslash escapes
    if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < n && src[j] !== c) {
        if (src[j] === "\\") j++;
        else if (src[j] === "\n") break; // unterminated: CSS ends the string at the newline
        j++;
      }
      out += src.slice(i, Math.min(j + 1, n));
      i = j + 1;
      continue;
    }
    // unquoted url(…): one token up to the closing paren
    if ((c === "u" || c === "U") && /^url\(/i.test(src.slice(i, i + 4)) && !WORD.test(src[i - 1] || "")) {
      let j = i + 4;
      while (j < n && /\s/.test(src[j])) j++;
      if (src[j] !== '"' && src[j] !== "'") {
        while (j < n && src[j] !== ")") { if (src[j] === "\\") j++; j++; }
        out += src.slice(i, j + 1);
        i = j + 1;
        continue;
      }
      out += src.slice(i, i + 4);
      i += 4;
      continue;
    }
    // comment
    if (c === "/" && src[i + 1] === "*") {
      const end = src.indexOf("*/", i + 2);
      const stop = end === -1 ? n : end + 2;
      if (src[i + 2] === "!") { out += src.slice(i, stop); i = stop; continue; }
      const before = out[out.length - 1] || "";
      const after = src[stop] || "";
      if (WORD.test(before) && WORD.test(after)) out += " ";
      i = stop;
      // the comment had a line to itself: drop the indent before it and the newline after it
      const lineStart = out.lastIndexOf("\n") + 1;
      if (/^[ \t]*$/.test(out.slice(lineStart))) {
        let k = i;
        while (k < n && (src[k] === " " || src[k] === "\t")) k++;
        if (k >= n || src[k] === "\n" || src[k] === "\r") {
          out = out.slice(0, lineStart);
          i = src[k] === "\r" && src[k + 1] === "\n" ? k + 2 : k + 1;
        }
      }
      continue;
    }
    out += c;
    i++;
  }
  return out;
}
