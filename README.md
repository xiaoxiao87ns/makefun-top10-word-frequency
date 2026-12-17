# Fastest Top-10 Word Frequency Sprint in Node

[![make.fun · u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![rank](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/xiaoxiao87ns/makefun-top10-word-frequency/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![reward](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/xiaoxiao87ns/makefun-top10-word-frequency/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)

Finds the ten most frequent lowercase ASCII words in a text stream,
written in pure Node.js standard library. Ranking is by CPU time
(net of a do-nothing control), so the program is built for speed as
well as exactness.

Bounty: [Fastest Top-10 Word Frequency Sprint in Node](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)

## How it works

The input is read whole as latin1 (the input is ASCII, so one byte is
one char) and scanned once with `charCodeAt`, cutting a word at every
byte that is not `a`–`z`. Words are counted in a `Map` keyed by the
full word string — safe for the word `constructor` (which a plain
`{}` counter miscounts) and for word pairs that collide under common
32-bit hashes (counting is never by hash alone). Counts are plain
JavaScript numbers, so counts past 65,535 are exact.

The top ten are then kept incrementally: a cached "worst of the ten"
threshold (lowest count, tie broken by the largest word) rejects
almost every candidate with a single comparison, and only the final
ten are sorted (count descending, then word ascending in byte order,
a word that begins another coming first). Words up to 3,000 letters
sharing long prefixes need no special handling — the scan is linear
and the comparison is on full strings.

Candidate approaches compared and the v1 → v2 revision reasoning are
in [docs/candidates.md](docs/candidates.md).

## Run locally

Node.js standard library only, no dependencies, no network:

```sh
node main.ts < sample.txt
```

Sample input:

```text
beta alpha beta gamma alpha beta
delta alpha
```

Expected output:

```text
alpha 3
beta 3
delta 1
gamma 1
```

Input format: lowercase words (`a`–`z`) separated by any whitespace
(space, tab, LF, CR, in runs, possibly leading/trailing or absent at
either end). In grading, the sole file in `/input` (`<id>.in`) is read
and the answer written to `/output/<id>.out`; otherwise the program
reads stdin and writes stdout.

## Tests

- All 4 public examples match their reference outputs exactly, in
  both stdin mode and (path-redirected) file mode.
- Edge cases verified: the word `constructor` counted correctly;
  leading/trailing whitespace, CRLF, lone CR and tab runs; no
  trailing whitespace after the last word; fewer than ten distinct
  words; prefix-order ties (`ab` < `aba` < `abaa` < `abab` < `abb` <
  `abc` < `b`); a 3,000-letter word family; a count of 131,074
  (past 65,535); whitespace-only input (empty output); two runs
  byte-identical. Outputs also cross-checked against an independent
  Python oracle on generated inputs.
- Timing on the 1.37 MB practice test (209,644 words, 20,001
  distinct): ~0.20 s wall including Node startup (do-nothing control
  ~0.085 s on the same machine), well under the 1.5 s cap. A
  synthetic ~4 MB worst-case-style input (long-word families, mixed
  whitespace) runs in ~0.20 s wall as well.
