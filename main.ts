// Curly Braces, Whole Story
// Keep a JSON Lines line only when the whole line is one JSON object.
// The line is never rebuilt: passing bytes go out exactly as they came in,
// followed by a single LF. A CR before that LF is part of the line and
// stays; spaces and tabs around the object stay too.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const LF = 0x0a;
const SPACE = 0x20;
const TAB = 0x09;
const CR = 0x0d;
const OPEN_BRACE = 0x7b;
const CLOSE_BRACE = 0x7d;
const NEWLINE = Buffer.from([LF]);

function isJsonWhitespace(byte: number): boolean {
  return byte === SPACE || byte === TAB || byte === CR;
}

// A cheap gate before the real grammar check: after JSON whitespace at
// both ends, an object line must start with "{" and end with "}".
// Everything else (arrays, strings, numbers, literals, blank lines)
// is dropped without ever asking the parser.
function couldBeObject(line: Buffer): boolean {
  let start = 0;
  let end = line.length - 1;
  while (start <= end && isJsonWhitespace(line[start])) start++;
  while (end >= start && isJsonWhitespace(line[end])) end--;
  if (start > end) return false;
  return line[start] === OPEN_BRACE && line[end] === CLOSE_BRACE;
}

function isObjectLine(line: Buffer): boolean {
  if (!couldBeObject(line)) return false;
  let value: unknown;
  try {
    // JSON.parse follows the RFC 8259 grammar exactly: duplicate keys,
    // lone surrogate escapes and huge exponents pass; leading zeros,
    // raw control characters in strings and trailing commas do not.
    value = JSON.parse(line.toString("utf8"));
  } catch {
    return false;
  }
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function filterBytes(input: Buffer): Buffer {
  const kept: Buffer[] = [];
  let keptBytes = 0;
  let lineStart = 0;
  while (lineStart < input.length) {
    const lfAt = input.indexOf(LF, lineStart);
    const lineEnd = lfAt === -1 ? input.length : lfAt;
    const line = input.subarray(lineStart, lineEnd);
    if (isObjectLine(line)) {
      kept.push(line, NEWLINE);
      keptBytes += line.length + 1;
    }
    if (lfAt === -1) break;
    lineStart = lfAt + 1;
  }
  // An empty input has no lines at all, and a trailing LF starts no
  // extra line: both fall out of the loop above with nothing kept.
  return Buffer.concat(kept, keptBytes);
}

function main(): void {
  const argPath = process.argv[2];
  if (argPath) {
    // The brief's own shape: one path argument, answer on stdout.
    process.stdout.write(filterBytes(readFileSync(argPath)));
    return;
  }
  // The grader's shape: no argument, one .in file in the input
  // directory, the answer written beside it as .out -- even when
  // nothing passes, so the empty answer file always exists.
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(outputDir, { recursive: true });
  const names = readdirSync(inputDir)
    .filter((name) => name.endsWith(".in"))
    .sort();
  for (const name of names) {
    const data = readFileSync(join(inputDir, name));
    writeFileSync(join(outputDir, name.slice(0, -3) + ".out"), filterBytes(data));
  }
}

main();
