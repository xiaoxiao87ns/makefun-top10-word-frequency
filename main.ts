// Fastest Top-10 Word Frequency Sprint in Node — v2 (final).
//
// Reads the sole file in /input/<id>.in and writes the top 10 words
// (count descending, ties by word ascending in byte order) to
// /output/<id>.out, one "<word> <count>" per line. When /input has no
// file (local testing), falls back to stdin -> stdout.
//
// Method: read the whole input as latin1 (input is ASCII, so one byte
// is one char), scan it once with charCodeAt cutting words at every
// byte that is not a-z, count full words in a Map (safe for the word
// "constructor" and for hash-colliding word pairs), then keep the best
// ten incrementally with a cached worst-of-ten threshold, and sort
// only those ten at the end. See docs/candidates.md for timings.
import * as fs from "node:fs";
import * as path from "node:path";

function solve(text) {
  const counts = new Map();
  const n = text.length;
  let start = -1;
  for (let i = 0; i < n; i++) {
    const c = text.charCodeAt(i);
    if (c >= 97 && c <= 122) {
      if (start < 0) start = i;
    } else if (start >= 0) {
      const w = text.slice(start, i);
      counts.set(w, (counts.get(w) || 0) + 1);
      start = -1;
    }
  }
  if (start >= 0) {
    const w = text.slice(start);
    counts.set(w, (counts.get(w) || 0) + 1);
  }

  // Incremental top 10: top holds [word, count] pairs; wi/wc/ww cache
  // the worst entry (lowest count, tie -> largest word) so most
  // candidates are rejected by one comparison.
  const top = [];
  let wi = -1, wc = -1, ww = "";
  function refreshWorst() {
    wi = -1;
    for (let i = 0; i < top.length; i++) {
      const tw = top[i][0], tc = top[i][1];
      if (wi < 0 || tc < wc || (tc === wc && tw > ww)) { wi = i; wc = tc; ww = tw; }
    }
  }
  for (const [w, c] of counts) {
    if (top.length < 10) {
      top.push([w, c]);
      if (top.length === 10) refreshWorst();
    } else if (c > wc || (c === wc && w < ww)) {
      top[wi] = [w, c];
      refreshWorst();
    }
  }
  top.sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  return top.map(([w, c]) => w + " " + c).join("\n") + (top.length ? "\n" : "");
}

function main() {
  let files = [];
  try { files = fs.readdirSync("/input"); } catch { files = []; }
  if (files.length > 0) {
    const name = files[0];
    const text = fs.readFileSync(path.join("/input", name), "latin1");
    const outName = name.replace(/\.in$/, ".out");
    fs.mkdirSync("/output", { recursive: true });
    fs.writeFileSync(path.join("/output", outName), solve(text), "latin1");
  } else {
    const text = fs.readFileSync(0, "latin1");
    process.stdout.write(solve(text));
  }
}
main();
