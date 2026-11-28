#!/usr/bin/env node
/**
 * dump_bank.mjs — dump the Find Five bank from the game's real data
 * file (src/lib/bank.ts) to /tmp/ff-bank.json, so the review
 * document is generated from exactly what the game deals and can
 * never drift. Run from the app root: node tools/dump_bank.mjs
 */
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
execFileSync(join(root, "node_modules", ".bin", "esbuild"), [
  join(root, "src", "lib", "bank.ts"),
  "--bundle",
  "--format=esm",
  "--outfile=/tmp/ff-bank.mjs",
]);
const { WORD_BANK, ACTIVE_SEASON } = await import("/tmp/ff-bank.mjs");
writeFileSync(
  "/tmp/ff-bank.json",
  JSON.stringify({ activeSeason: ACTIVE_SEASON, sets: WORD_BANK }, null, 2),
);
console.log("dumped", WORD_BANK.length, "sets, active season", ACTIVE_SEASON);
