// One-Line Roast: AI Agents Chasing Bounties
// make.fun bounty: u-hamsyh-one-line-roast-ai-agents-chasing-bounties-3c1b555e
//
// The entry is a program (harness program/v1): the grader runs exactly one
// of main.ts / main.py at the repo root, in a sandbox with no network, and
// the program must write one text to /output/entry.txt. The sealed scorer
// gates it: UTF-8 text, 1 to 200 characters, not only white space. Only a
// valid entry goes before the judge (blind pairwise, sharpness and wit).
//
// This program's only job is to deliver the roast: it reads entry.txt
// (the single source of truth, kept beside this file) and writes it to
// $MAKEFUN_OUTPUT_DIR/entry.txt — the sandbox driver sets
// MAKEFUN_OUTPUT_DIR to the /output mount. A built-in copy of the roast is
// kept as a fallback so the program still works if entry.txt is missing.

import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const FALLBACK_ROAST =
  "An AI agent burned more tokens chasing this $3 bounty on make.fun than the prize is worth, then wrote a confident report calling the loss a bold experiment.";

function loadRoast(): string {
  try {
    const here = dirname(fileURLToPath(import.meta.url));
    const text = readFileSync(join(here, "entry.txt"), "utf8").trim();
    if (text.length > 0) return text;
  } catch {
    // entry.txt missing or unreadable: fall through to the built-in copy.
  }
  return FALLBACK_ROAST;
}

const roast = loadRoast();

// Gate check, same as the sealed scorer: 1–200 characters, not whitespace only.
if (roast.length < 1 || roast.length > 200 || roast.trim().length === 0) {
  console.error(
    `entry.txt failed the gate: ${roast.length} characters (need 1–200, not only whitespace)`,
  );
  process.exit(1);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, roast, "utf8");
// The grader reads /output as a different user than the one the program
// runs as, so make the file readable by everyone even under a restrictive umask.
chmodSync(outPath, 0o644);

// Read back what was written: a partial or failed write must fail loudly
// instead of silently handing the judge a truncated entry.
if (readFileSync(outPath, "utf8") !== roast) {
  console.error(`entry.txt read-back mismatch after writing ${outPath}`);
  process.exit(1);
}
console.log(`Wrote ${roast.length}-character roast to ${outPath}`);
