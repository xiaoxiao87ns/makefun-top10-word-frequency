# Algorithm candidates and revision notes

All timings are in-process on this machine (Node v24), best/median of
30 runs over the 1.37 MB practice test (209,644 words, 20,001
distinct), counting plus top-10 selection, input already in memory.
Every candidate produced the reference output.

## Candidates considered

1. **Regex split on whitespace** (`text.split(/\s+/)`, drop empties,
   count in a `Map`, sort distinct). Simple, but allocates a string
   per token including empties between whitespace runs. Best 65.3 ms.
2. **Regex match** (`text.match(/[a-z]+/g)`, count in a `Map`, sort
   distinct). The v1 baseline. Best 57.1 ms.
3. **Manual `charCodeAt` scan of the latin1 string + `Map`**, sort
   distinct. One pass, words cut at non-`a-z` bytes, `slice` per word.
   Best 49.8 ms.
4. **Manual Buffer byte scan + `Map`** (`buf.toString("latin1", s, i)`
   per word). Buffer indexing plus a decode call per word loses to
   the string scan. Best 68.7 ms.
5. **Regex match + `Object.create(null)` counter.** Avoids the
   `constructor` trap, but property access on a dictionary object is
   slower than `Map` here. Best 63.8 ms.
6. **Sort all words, count runs of equal words.** Sorts 209,644
   strings to count 20,001 distinct ones. Best 127.8 ms — the
   approach the rules warn leaves the least margin.
7. **Manual scan + `Object.create(null)` counter.** Best 54.4 ms —
   still slower than the same scan with a `Map`.
8. **`RegExp.exec` loop** over `/[a-z]+/g`. Best 56.2 ms, no better
   than `match`.

## Chosen design (v2)

Manual `charCodeAt` scan of the latin1 string (candidate 3) for
counting, plus incremental top-10 selection instead of sorting all
distinct words: while iterating the `Map`, keep the best ten pairs
and a cached worst-of-ten threshold (lowest count; tie → largest
word). A candidate replaces the worst only if its count is higher,
or equal with a smaller word — so cutoff ties at 10th place follow
exact byte order (prefix word first). Only the final ten are sorted.

Measured head-to-head (best/median of 40 runs, practice test):

- Manual scan + `Map` + sort all distinct: 48.6 / 50.4 ms
- Manual scan + `Map` + incremental top-10 (rescan worst): 33.7 / 37.5 ms
- Manual scan + `Map` + incremental top-10 (cached threshold): **33.2 / 35.4 ms**

## v1 → v2 change

v1 was a correct baseline: `text.match(/[a-z]+/g)`, count in a `Map`,
sort all distinct entries, slice ten (best 57.1 ms in-process). v2
keeps the same I/O contract (file mode `/input/<id>.in` →
`/output/<id>.out`, stdin→stdout fallback locally) and replaces the
core: a single manual scan (no regex token array of 209,644 strings)
and incremental top-10 selection with a cached threshold (no sort of
20,001 entries). Same exact answers — including `constructor`,
counts past 65,535, 3,000-letter words, and hash-colliding pairs,
since counting is by full word in a `Map` — at roughly 40% less
in-process time.

## Test summary

- All 4 public examples match reference outputs exactly, in both
  stdin mode and file mode (verified via a path-redirected copy,
  since `/input` is not writable locally).
- Edge cases: `constructor` ×3; leading/trailing whitespace, CRLF,
  lone CR, tab runs; last word with no trailing whitespace; fewer
  than ten distinct; prefix-order ties at the cutoff
  (`ab`, `aba`, `abaa`, `abab`, `abb`, `abc`, `b`); 3,000-letter word
  family sharing a 2,999-letter prefix; count 131,074; whitespace-only
  input → empty output; two runs byte-identical. Cross-checked
  against an independent Python oracle on generated inputs: all match.
- Wall time including Node startup on this machine: practice test
  ~0.20 s (median of 5; do-nothing control ~0.085 s), synthetic ~4 MB
  worst-case-style input ~0.20 s — well under the 1.5 s per-test cap.
