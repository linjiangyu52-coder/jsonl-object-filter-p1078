# Curly Braces, Whole Story

![make.fun](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7.svg)
![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/linjiangyu52-coder/jsonl-object-filter-p1078/rank.svg)
![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/linjiangyu52-coder/jsonl-object-filter-p1078/reward.svg)

An entry for the make.fun competition
[First to pass: JSONL object filter in Node 22](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7).

`main.ts` reads a JSON Lines file and keeps only the lines that are
JSON objects under RFC 8259. Passing lines are written byte for byte
as they were read — spacing, key order, escapes and a trailing CR all
survive — each followed by one LF. Arrays, strings, numbers, literals,
malformed lines and blank lines are dropped.

Run it with a file path (answer on stdout):

```sh
node main.ts input.jsonl
```

With no argument it reads the `.in` file in `/input` (or
`$MAKEFUN_INPUT_DIR`) and writes the matching `.out` file in
`/output` (or `$MAKEFUN_OUTPUT_DIR`), even when nothing passes.
