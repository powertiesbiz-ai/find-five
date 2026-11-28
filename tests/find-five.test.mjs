#!/usr/bin/env node
/**
 * find-five.test.mjs — the v1 test plan, run against the app's real
 * lib code (src/lib), staged and bundled with esbuild, executed
 * under node. Prints PASS/FAIL per assertion and exits non-zero on
 * any failure.
 *
 * Coverage:
 *  - Bank integrity: size, unique ids, exactly five words and three
 *    decoys per set, THE SINGLE-WORD RULE (every word one token,
 *    letters only, 3 to 10 letters), valid tiers/tags, the season
 *    field on every set, category counts (business the majority),
 *    non-seasonal tier pool sizes, seasonal windows covering all
 *    eleven holidays, no em dashes in bank copy.
 *  - No shared themes with The Common Thread: a snapshot fixture of
 *    the Common Thread bank's theme names (tests/fixtures) is
 *    compared, normalized (case and punctuation insensitive),
 *    against every NON-seasonal Find Five theme. Holiday themes are
 *    exempt by Keith's ruling. Refresh the snapshot when either
 *    bank is swapped and re-check both banks.
 *  - Tier schedule: deterministic, distribution near the 30/45/25
 *    mix across a year, never three Hard days in a row.
 *  - Dealing: deterministic; each seasonal set deals on its one
 *    designated day (Christmas, Thanksgiving, Tax Day, Independence
 *    Day, New Year) and no set deals on two consecutive days; dealt
 *    sets match the day's tier on other days; the no-repeat rotation
 *    deals a
 *    tier's whole pool before any set repeats; the repeat horizon
 *    is measured and printed.
 *  - Grid placement: every day of a year deals and places cleanly
 *    (grid size by tier, placements spell their words, board fully
 *    filled); every set in the bank places at its own tier;
 *    generation is deterministic.
 *  - Selection: a placement's endpoints (and their reverse) find
 *    the word; a diagonal run is rejected on Easy; a non-word run
 *    is a no-op; found words cannot be re-found; selections stop
 *    once the finding stage ends.
 *  - Blanks: the blank order is a permutation of the five words and
 *    finding a word fills exactly its blank; the reveal hatch marks
 *    a word found and revealed, and can carry a round to naming.
 *  - Theme naming: picks are gated until all five words are found;
 *    wrong picks are marked and counted; repeat picks are no-ops;
 *    the right pick completes the round; try counts are exact.
 *  - Streak logic: completions count; same-day re-play never
 *    double-counts; next-day extension; miss-a-day break; display
 *    liveness; best kept.
 *  - Lockout (once-per-day rule): unlock = later of next day's start
 *    and completion + 12h; locked/open availability across the
 *    boundary; migration of pre-rule saved states; countdown
 *    formatting; the lockout never breaks a streak by itself.
 *  - Shared hub key: every save also writes
 *    powerties-games:streak:find-five in the hub's shape.
 *  - Round persistence: the saved round round-trips (found words
 *    included); yesterday's round never loads for today.
 *  - Share text: the exact published formats, first try and N tries.
 *  - Explore button (source-level, App.tsx/game.css): the
 *    explore-other-apps affordance is a button-styled link to the
 *    hub, present in both end-state panels (results banner, after
 *    the Daily Dose door; locked come-back panel), and no text-link
 *    invite survives anywhere.
 *
 * Usage: node tests/find-five.test.mjs   (from the app root)
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const staging = join(here, ".staging");
const esbuildBin = join(root, "node_modules", ".bin", "esbuild");

rmSync(staging, { recursive: true, force: true });
mkdirSync(join(staging, "lib"), { recursive: true });
for (const f of ["prng.ts", "dates.ts", "bank.ts", "game.ts", "streak.ts", "share.ts", "storage.ts"]) {
  cpSync(join(root, "src", "lib", f), join(staging, "lib", f));
}
cpSync(
  join(root, "tests", "fixtures", "common-thread-themes.json"),
  join(staging, "common-thread-themes.json"),
);

const driver = `
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { addDays, startOfDayMs } from "./lib/dates";
import { ACTIVE_SEASON, WORD_BANK } from "./lib/bank";
import {
  dealForDate, tierForDate, tierWord, tierPool, isSeasonalDay,
  seasonalSetForDate, startRound, generateGrid, gridSize, runCells,
  applySelection, revealOneWord, guessTheme,
} from "./lib/game";
import {
  emptyStreakState, recordPlay, isPlayedToday, streakForDisplay,
  computeUnlockAt, isLockedOut, roundAvailability, formatCountdown,
  normalizeStreakState,
} from "./lib/streak";
import { buildShareText } from "./lib/share";
import {
  loadStreakState, saveStreakState, SHARED_STREAK_KEY,
  loadRound, saveRound,
} from "./lib/storage";

let passed = 0;
const failures = [];
function check(name, fn) {
  try { fn(); passed++; console.log("PASS", name); }
  catch (err) { failures.push(name); console.log("FAIL", name, String(err)); }
}

const yearKeys = [];
for (let i = 0; i < 365; i++) yearKeys.push(addDays("2026-01-01", i));

// ── Bank integrity ────────────────────────────────────────────────
check("bank: at least 110 sets (v1 ships 122)", () => {
  assert.ok(WORD_BANK.length >= 110, "only " + WORD_BANK.length);
  assert.equal(WORD_BANK.length, 122);
});

check("bank: ids are unique", () => {
  const ids = new Set(WORD_BANK.map((s) => s.id));
  assert.equal(ids.size, WORD_BANK.length);
});

check("bank: every set has five unique words and three unique decoys", () => {
  for (const s of WORD_BANK) {
    assert.equal(s.words.length, 5, s.id);
    assert.equal(new Set(s.words.map((w) => w.toUpperCase())).size, 5, s.id);
    assert.equal(s.decoys.length, 3, s.id);
    assert.equal(new Set(s.decoys).size, 3, s.id);
    assert.ok(!s.decoys.includes(s.theme), s.id);
  }
});

check("bank: THE SINGLE-WORD RULE — every word is one token, letters only, 3 to 10", () => {
  for (const s of WORD_BANK) {
    for (const w of s.words) {
      assert.ok(/^[A-Za-z]{3,10}$/.test(w), s.id + " has a bad word: " + JSON.stringify(w));
      assert.equal(w.toUpperCase().length >= 3 && w.toUpperCase().length <= 10, true, s.id);
    }
  }
});

check("bank: tiers, categories, tags and season are valid on every set", () => {
  for (const s of WORD_BANK) {
    assert.ok(["easy", "standard", "hard"].includes(s.tier), s.id);
    assert.ok(["business", "general", "seasonal"].includes(s.category), s.id);
    assert.ok(Array.isArray(s.tags) && s.tags.length > 0, s.id);
    assert.equal(s.season, ACTIVE_SEASON, s.id);
    assert.equal(typeof s.theme, "string", s.id);
    assert.ok(s.theme.length > 0, s.id);
  }
});

check("bank: business is the majority, near the 60/25/15 territory mix", () => {
  const biz = WORD_BANK.filter((s) => s.category === "business").length;
  const gen = WORD_BANK.filter((s) => s.category === "general").length;
  const sea = WORD_BANK.filter((s) => s.category === "seasonal").length;
  assert.equal(biz, 72);
  assert.equal(gen, 32);
  assert.equal(sea, 18);
  assert.ok(biz / WORD_BANK.length > 0.55, "business share too low");
});

check("bank: non-seasonal tier pools meet their floors (Easy 30+, Standard 45+, Hard 25+)", () => {
  assert.ok(tierPool("easy").length >= 30, "easy " + tierPool("easy").length);
  assert.ok(tierPool("standard").length >= 45, "standard " + tierPool("standard").length);
  assert.ok(tierPool("hard").length >= 25, "hard " + tierPool("hard").length);
  assert.equal(tierPool("easy").length, 33);
  assert.equal(tierPool("standard").length, 45);
  assert.equal(tierPool("hard").length, 26);
});

check("bank: seasonal sets are Easy, windowed, and cover all eleven holidays", () => {
  const labels = new Set();
  for (const s of WORD_BANK.filter((x) => x.category === "seasonal")) {
    assert.equal(s.tier, "easy", s.id);
    assert.ok(s.window, s.id);
    assert.ok(/^\\d{2}-\\d{2}$/.test(s.window.start), s.id);
    assert.ok(/^\\d{2}-\\d{2}$/.test(s.window.end), s.id);
    assert.ok(s.window.start <= s.window.end, s.id);
    assert.ok(/^\\d{2}-\\d{2}$/.test(s.window.day), s.id);
    assert.ok(s.window.start <= s.window.day && s.window.day <= s.window.end,
      s.id + " designated day falls outside its window");
    labels.add(s.window.label);
  }
  const ffDays = WORD_BANK.filter((x) => x.category === "seasonal").map((s) => s.window.day);
  assert.equal(new Set(ffDays).size, ffDays.length, "two seasonal sets share a designated day");
  const want = ["Christmas", "Thanksgiving", "Independence Day", "Halloween",
    "Valentine's Day", "New Year", "Tax Day", "Mother's Day", "Father's Day",
    "Back to School", "Labor Day"];
  for (const w of want) assert.ok(labels.has(w), "missing holiday " + w);
  assert.equal(labels.size, 11);
  for (const s of WORD_BANK.filter((x) => x.category !== "seasonal")) {
    assert.equal(s.window, undefined, s.id);
  }
});

check("bank: no em dashes or en dashes anywhere in bank copy", () => {
  for (const s of WORD_BANK) {
    const all = [s.theme, ...s.words, ...s.decoys, ...s.tags].join(" ");
    assert.ok(!all.includes("—"), s.id);
    assert.ok(!all.includes("–"), s.id);
  }
});

// ── No shared themes with The Common Thread ──────────────────────
const ctFixture = JSON.parse(readFileSync(new URL("./common-thread-themes.json", import.meta.url), "utf8"));
const normalizeTheme = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().replace(/\\s+/g, " ");

check("themes: the Common Thread fixture snapshot is complete (120 themes)", () => {
  assert.equal(ctFixture.themes.length, 120);
});

check("themes: no NON-seasonal Find Five theme duplicates a Common Thread theme (holidays exempt)", () => {
  const ct = new Set(ctFixture.themes.map(normalizeTheme));
  for (const s of WORD_BANK) {
    if (s.category === "seasonal") continue;
    assert.ok(!ct.has(normalizeTheme(s.theme)), "duplicated theme: " + s.theme);
  }
});

check("themes: Find Five's own themes are unique among themselves (normalized)", () => {
  const seen = new Set();
  for (const s of WORD_BANK) {
    const n = normalizeTheme(s.theme);
    assert.ok(!seen.has(n), "self-duplicated theme: " + s.theme);
    seen.add(n);
  }
});

// ── Tier schedule ─────────────────────────────────────────────────
check("schedule: tierForDate is deterministic", () => {
  for (const k of yearKeys) assert.equal(tierForDate(k), tierForDate(k));
});

check("schedule: a year of tiers lands near the 30/45/25 mix", () => {
  const counts = { easy: 0, standard: 0, hard: 0 };
  for (const k of yearKeys) counts[tierForDate(k)]++;
  assert.ok(counts.easy >= 95 && counts.easy <= 125, "easy " + counts.easy);
  assert.ok(counts.standard >= 145 && counts.standard <= 185, "standard " + counts.standard);
  assert.ok(counts.hard >= 75 && counts.hard <= 105, "hard " + counts.hard);
});

check("schedule: never three Hard days in a row across two years", () => {
  let run = 0;
  for (let i = 0; i < 730; i++) {
    const t = tierForDate(addDays("2026-01-01", i));
    run = t === "hard" ? run + 1 : 0;
    assert.ok(run < 3, "three Hard in a row at offset " + i);
  }
});

// ── Dealing ───────────────────────────────────────────────────────
check("dealing: dealForDate is deterministic", () => {
  for (const k of ["2026-01-01", "2026-03-15", "2026-07-04", "2026-11-28", "2026-12-25"]) {
    assert.equal(dealForDate(k).set.id, dealForDate(k).set.id);
  }
});

check("dealing: a seasonal set deals on its one designated day, and only that day", () => {
  const xmas = dealForDate("2026-12-25");
  assert.equal(xmas.seasonal, true);
  assert.equal(xmas.set.window.label, "Christmas");
  // The three Christmas sets spread one per day across Dec 24, 25, 26.
  const xmasIds = ["2026-12-24", "2026-12-25", "2026-12-26"].map((k) => seasonalSetForDate(k).id);
  assert.equal(new Set(xmasIds).size, 3, "the Christmas sets should each deal on their own day");
  const tax = dealForDate("2026-04-15");
  assert.equal(tax.seasonal, true);
  assert.equal(tax.set.window.label, "Tax Day");
  assert.equal(seasonalSetForDate("2026-04-13"), null);
  assert.equal(seasonalSetForDate("2026-04-14"), null);
  const july = dealForDate("2026-07-04");
  assert.equal(july.seasonal, true);
  assert.equal(july.set.window.label, "Independence Day");
  const ny = dealForDate("2026-01-01");
  assert.equal(ny.seasonal, true);
  assert.equal(ny.set.window.label, "New Year");
  // Thanksgiving: two sets, on Nov 26 and Nov 27; the rest of the
  // window deals the plain rotation (never a back-to-back repeat).
  assert.equal(seasonalSetForDate("2026-11-26").window.label, "Thanksgiving");
  assert.equal(seasonalSetForDate("2026-11-27").window.label, "Thanksgiving");
  assert.notEqual(seasonalSetForDate("2026-11-26").id, seasonalSetForDate("2026-11-27").id);
  assert.equal(seasonalSetForDate("2026-11-25"), null);
  assert.equal(seasonalSetForDate("2026-11-28"), null);
  assert.ok(isSeasonalDay("2026-10-31"));
  assert.ok(!isSeasonalDay("2026-11-25"));
  assert.ok(!isSeasonalDay("2026-03-15"));
  assert.equal(seasonalSetForDate("2026-03-15"), null);
});

check("dealing: no set deals on two consecutive days across 2026 and 2027", () => {
  let prev = dealForDate("2026-01-01").set.id;
  for (let i = 1; i < 730; i++) {
    const key = addDays("2026-01-01", i);
    const id = dealForDate(key).set.id;
    assert.notEqual(id, prev, key + " dealt the same set as the day before");
    prev = id;
  }
});

check("dealing: every seasonal set deals exactly once a year, on its designated day", () => {
  for (const year of ["2026", "2027"]) {
    const counts = new Map();
    for (let i = 0; i < 365; i++) {
      const dealt = dealForDate(addDays(year + "-01-01", i));
      if (dealt.seasonal) counts.set(dealt.set.id, (counts.get(dealt.set.id) ?? 0) + 1);
    }
    for (const s of WORD_BANK.filter((x) => x.category === "seasonal" && x.season === ACTIVE_SEASON)) {
      assert.equal(counts.get(s.id) ?? 0, 1, year + ": " + s.id + " did not deal exactly once");
      assert.equal(seasonalSetForDate(year + "-" + s.window.day).id, s.id,
        year + ": " + s.id + " is not the set dealt on its designated day");
    }
  }
});

check("dealing: outside windows, the dealt set matches the day's tier", () => {
  for (const k of yearKeys) {
    if (isSeasonalDay(k)) continue;
    const d = dealForDate(k);
    assert.equal(d.seasonal, false);
    assert.equal(d.set.tier, tierForDate(k), k);
    assert.equal(d.tier, tierForDate(k), k);
  }
});

check("dealing: the no-repeat rotation deals a tier's whole pool before any repeat", () => {
  for (const tier of ["easy", "standard", "hard"]) {
    const pool = tierPool(tier);
    const dealt = [];
    for (const k of yearKeys) {
      if (isSeasonalDay(k)) continue;
      if (tierForDate(k) !== tier) continue;
      dealt.push(dealForDate(k).set.id);
      if (dealt.length >= pool.length) break;
    }
    assert.equal(dealt.length, pool.length, tier + " did not deal a full cycle in a year");
    assert.equal(new Set(dealt).size, pool.length, tier + " repeated inside its first cycle");
  }
});

check("dealing: repeat horizon — at least 60 days of unique rotation play before any repeat", () => {
  // Seasonal sets are excluded on purpose: each holiday set deals
  // on its one designated day (the holiday exception in Keith's
  // rules), so the horizon measures the no-repeat rotation, which
  // is what a player's memory actually tests. The
  // horizon is the count of days dealt before the first repeated
  // set appears (the same measure The Common Thread reports).
  const seen = new Set();
  let horizon = Infinity;
  for (let i = 0; i < 365; i++) {
    const k = addDays("2026-01-01", i);
    const d = dealForDate(k);
    if (d.seasonal) continue;
    if (seen.has(d.set.id)) { horizon = i; break; }
    seen.add(d.set.id);
  }
  console.log("  repeat horizon (days of unique play before the first repeat):", horizon);
  assert.ok(horizon >= 60, "first rotation repeat came too soon: day " + horizon);
});

// ── Grid placement ────────────────────────────────────────────────
check("grid: sizes by tier are 8, 10, 12", () => {
  assert.equal(gridSize("easy"), 8);
  assert.equal(gridSize("standard"), 10);
  assert.equal(gridSize("hard"), 12);
});

check("grid: a full year of deals places cleanly", () => {
  for (const k of yearKeys) {
    const r = startRound(k);
    assert.equal(r.letters.length, r.size * r.size, k);
    assert.ok(r.letters.every((c) => /^[A-Z]$/.test(c)), k);
    assert.equal(r.placements.length, 5, k);
    for (const p of r.placements) {
      const spelled = p.cells.map((i) => r.letters[i]).join("");
      assert.equal(spelled, r.words[p.word], k + " set " + r.setId);
    }
  }
});

check("grid: every set in the bank places at its own tier", () => {
  for (const s of WORD_BANK) {
    const g = generateGrid(s, s.tier, "proof:" + s.id);
    assert.equal(g.placements.length, 5, s.id);
    for (const p of g.placements) {
      assert.equal(p.cells.map((i) => g.letters[i]).join(""), s.words[p.word].toUpperCase(), s.id);
    }
  }
});

check("grid: generation is deterministic for the same seed", () => {
  const s = WORD_BANK[10];
  const a = generateGrid(s, s.tier, "seed:x");
  const b = generateGrid(s, s.tier, "seed:x");
  assert.deepEqual(a.letters, b.letters);
  assert.deepEqual(a.placements, b.placements);
});

// ── Selection ─────────────────────────────────────────────────────
function findWord(state, w) {
  const p = state.placements.find((x) => x.word === w);
  return applySelection(state, p.cells[0], p.cells[p.cells.length - 1]);
}

check("selection: a placement's endpoints find its word, and fill its blank", () => {
  const r0 = startRound("2026-03-16");
  const r1 = findWord(r0, 2);
  assert.notEqual(r1, r0);
  assert.equal(r1.found.length, 1);
  assert.equal(r1.found[0].word, 2);
  assert.equal(r1.found[0].revealed, false);
  assert.equal(r1.status, "finding");
});

check("selection: reversed endpoints find the word too", () => {
  const r0 = startRound("2026-03-16");
  const p = r0.placements.find((x) => x.word === 0);
  const r1 = applySelection(r0, p.cells[p.cells.length - 1], p.cells[0]);
  assert.equal(r1.found.length, 1);
  assert.equal(r1.found[0].word, 0);
});

check("selection: diagonal runs are rejected on Easy, allowed on Standard", () => {
  const easyDay = yearKeys.find((k) => !isSeasonalDay(k) && tierForDate(k) === "easy");
  const er = startRound(easyDay);
  assert.equal(runCells(er.size, "easy", 0, er.size + 1), null, "easy diagonal should be invalid");
  const stdDay = yearKeys.find((k) => !isSeasonalDay(k) && tierForDate(k) === "standard");
  const sr = startRound(stdDay);
  assert.deepEqual(runCells(sr.size, "standard", 0, sr.size + 1), [0, sr.size + 1]);
});

check("selection: a non-word run and a bent run are no-ops", () => {
  const r0 = startRound("2026-03-16");
  assert.equal(applySelection(r0, 0, 1), r0, "two stray letters should not match");
  assert.equal(runCells(r0.size, r0.tier, 0, r0.size + 2), null, "bent run");
  const mid = Math.floor(r0.size / 2) * r0.size;
  assert.equal(applySelection(r0, mid, mid), r0, "single cell");
});

check("selection: a found word cannot be found twice", () => {
  const r0 = startRound("2026-03-16");
  const r1 = findWord(r0, 1);
  const p = r1.placements.find((x) => x.word === 1);
  const r2 = applySelection(r1, p.cells[0], p.cells[p.cells.length - 1]);
  assert.equal(r2, r1);
  assert.equal(r2.found.length, 1);
});

// ── Blanks and the reveal hatch ───────────────────────────────────
check("blanks: the blank order is a shuffled permutation of the five words", () => {
  for (const k of ["2026-01-05", "2026-03-16", "2026-06-20", "2026-11-28"]) {
    const r = startRound(k);
    assert.deepEqual([...r.blankOrder].sort((a, b) => a - b), [0, 1, 2, 3, 4], k);
    for (const w of r.blankOrder) {
      assert.equal(typeof r.words[w], "string");
    }
  }
});

check("reveal: the hatch marks one word found and revealed, on its placed cells", () => {
  const r0 = startRound("2026-03-16");
  const r1 = revealOneWord(r0);
  assert.equal(r1.found.length, 1);
  assert.equal(r1.found[0].revealed, true);
  const p = r0.placements.find((x) => x.word === r1.found[0].word);
  assert.deepEqual(r1.found[0].cells, p.cells);
});

check("reveal: five hatches carry the round to naming, then the hatch stops", () => {
  let r = startRound("2026-03-16");
  for (let i = 0; i < 5; i++) r = revealOneWord(r);
  assert.equal(r.found.length, 5);
  assert.ok(r.found.every((f) => f.revealed));
  assert.equal(r.status, "naming");
  assert.equal(revealOneWord(r), r);
});

// ── Theme naming ──────────────────────────────────────────────────
function solvedRound(key) {
  let r = startRound(key);
  for (let w = 0; w < 5; w++) r = findWord(r, w);
  return r;
}

check("naming: theme picks are gated until all five words are found", () => {
  const r0 = startRound("2026-03-16");
  assert.equal(guessTheme(r0, r0.theme), r0, "picking during finding must be a no-op");
  const r1 = findWord(r0, 0);
  assert.equal(guessTheme(r1, r1.theme), r1);
});

check("naming: finding all five by selection opens naming with the options shuffled from the bank", () => {
  const r = solvedRound("2026-03-16");
  assert.equal(r.status, "naming");
  assert.equal(r.options.length, 4);
  assert.ok(r.options.includes(r.theme));
  const set = WORD_BANK.find((s) => s.id === r.setId);
  for (const d of set.decoys) assert.ok(r.options.includes(d));
});

check("naming: wrong picks are marked and counted, repeat picks are no-ops, the right pick completes", () => {
  const r = solvedRound("2026-03-16");
  const wrongs = r.options.filter((o) => o !== r.theme);
  const s1 = guessTheme(r, wrongs[0]);
  assert.equal(s1.status, "naming");
  assert.equal(s1.themeTries, 1);
  assert.deepEqual(s1.wrongPicks, [wrongs[0]]);
  assert.equal(guessTheme(s1, wrongs[0]), s1, "re-picking a marked option must be a no-op");
  const s2 = guessTheme(s1, wrongs[1]);
  assert.equal(s2.themeTries, 2);
  const s3 = guessTheme(s2, r.theme);
  assert.equal(s3.status, "done");
  assert.equal(s3.themeTries, 3);
  assert.equal(guessTheme(s3, wrongs[2]), s3, "picks after done are no-ops");
});

check("naming: a first-try theme records exactly one try; selections stop after finding", () => {
  const r = solvedRound("2026-03-17");
  const done = guessTheme(r, r.theme);
  assert.equal(done.themeTries, 1);
  const p = done.placements[0];
  assert.equal(applySelection(r, p.cells[0], p.cells[p.cells.length - 1]).found.length, 5);
});

// ── Streak logic ──────────────────────────────────────────────────
const D = "2026-11-27";
check("streak: first completion starts at 1 and keeps the try count", () => {
  const s = recordPlay(emptyStreakState(), D, { found: true, themeTries: 1 });
  assert.equal(s.currentStreak, 1);
  assert.equal(s.bestStreak, 1);
  assert.ok(isPlayedToday(s, D));
  assert.equal(s.lastFound, true);
  assert.equal(s.lastThemeTries, 1);
});

check("streak: same-day re-play does not double count or rewrite the result", () => {
  const s1 = recordPlay(emptyStreakState(), D, { found: true, themeTries: 2 });
  const s2 = recordPlay(s1, D, { found: true, themeTries: 1 });
  assert.equal(s2, s1, "the day's first result stands");
});

check("streak: next-day play extends the streak; a missed day breaks it, best kept", () => {
  let s = recordPlay(emptyStreakState(), D, { found: true, themeTries: 1 });
  s = recordPlay(s, addDays(D, 1), { found: true, themeTries: 3 });
  assert.equal(s.currentStreak, 2);
  s = recordPlay(s, addDays(D, 2), { found: true, themeTries: 2 });
  assert.equal(s.currentStreak, 3);
  s = recordPlay(s, addDays(D, 4), { found: true, themeTries: 1 }); // skipped D+3
  assert.equal(s.currentStreak, 1, "streak restarts at 1");
  assert.equal(s.bestStreak, 3, "best survives the break");
});

check("streak: display is alive today and yesterday, dead after a missed day", () => {
  const s = recordPlay(emptyStreakState(), D, { found: true, themeTries: 1 });
  assert.equal(streakForDisplay(s, D), 1);
  assert.equal(streakForDisplay(s, addDays(D, 1)), 1);
  assert.equal(streakForDisplay(s, addDays(D, 2)), 0);
  assert.equal(streakForDisplay(emptyStreakState(), D), 0);
});

// ── Lockout: once-per-day rule ────────────────────────────────────
check("lockout: unlock is the later of next day's start and completion + 12h", () => {
  const dayStart = startOfDayMs(D);
  const early = computeUnlockAt(D, dayStart + 2 * 3600 * 1000); // finished 2 AM
  assert.equal(early, startOfDayMs(addDays(D, 1)), "a 2 AM finish unlocks at next midnight");
  const late = computeUnlockAt(D, dayStart + 20 * 3600 * 1000); // finished 8 PM
  assert.equal(late, dayStart + 32 * 3600 * 1000, "an 8 PM finish unlocks 12h later, next morning");
  assert.equal(computeUnlockAt(D, null), startOfDayMs(addDays(D, 1)), "unknown finish time falls back to next midnight");
});

check("lockout: a counted play stamps lastPlayAt and nextUnlockAt", () => {
  const at = startOfDayMs(D) + 20 * 3600 * 1000;
  const s = recordPlay(emptyStreakState(), D, { found: true, themeTries: 1 }, at);
  assert.equal(s.lastPlayAt, at);
  assert.equal(s.nextUnlockAt, at + 12 * 3600 * 1000);
  assert.ok(isLockedOut(s, at + 1));
  assert.ok(!isLockedOut(s, s.nextUnlockAt));
});

check("lockout: availability is played for the counted day, locked during the window, open after", () => {
  const at = startOfDayMs(D) + 20 * 3600 * 1000;
  const s = recordPlay(emptyStreakState(), D, { found: true, themeTries: 1 }, at);
  assert.equal(roundAvailability(s, D, at + 1), "played");
  assert.equal(roundAvailability(s, addDays(D, 1), at + 1), "locked");
  assert.equal(roundAvailability(s, addDays(D, 1), s.nextUnlockAt), "open");
  assert.equal(roundAvailability(emptyStreakState(), D, at), "open");
});

check("lockout: the lockout never breaks a streak by itself", () => {
  const at = startOfDayMs(D) + 23 * 3600 * 1000; // finished 11 PM
  let s = recordPlay(emptyStreakState(), D, { found: true, themeTries: 1 }, at);
  const nextKey = addDays(D, 1);
  assert.equal(roundAvailability(s, nextKey, startOfDayMs(nextKey)), "locked");
  s = recordPlay(s, nextKey, { found: true, themeTries: 2 }, s.nextUnlockAt + 1000);
  assert.equal(s.currentStreak, 2, "the delayed next-day play still extends the streak");
});

check("lockout: pre-rule saved states migrate with a derived unlock", () => {
  const s = normalizeStreakState({ playedDate: D, lastPlayedDate: D, currentStreak: 4, bestStreak: 4 });
  assert.equal(s.nextUnlockAt, startOfDayMs(addDays(D, 1)));
  const s2 = normalizeStreakState({ playedDate: D, lastPlayAt: startOfDayMs(D) + 20 * 3600 * 1000 });
  assert.equal(s2.nextUnlockAt, startOfDayMs(D) + 32 * 3600 * 1000);
  assert.deepEqual(normalizeStreakState({}), emptyStreakState());
});

check("lockout: countdown formatting", () => {
  assert.equal(formatCountdown(0), "0:00:00");
  assert.equal(formatCountdown(-5000), "0:00:00");
  assert.equal(formatCountdown(3661000), "1:01:01");
  assert.equal(formatCountdown(12 * 3600 * 1000), "12:00:00");
});

// ── Storage and the shared hub key ────────────────────────────────
function withStorage(fn) {
  const mem = new Map();
  globalThis.localStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => { mem.set(k, String(v)); },
    removeItem: (k) => { mem.delete(k); },
  };
  try { fn(mem); } finally { delete globalThis.localStorage; }
}

check("storage: the shared hub streak key is written on every save, in the hub's shape", () => {
  assert.equal(SHARED_STREAK_KEY, "powerties-games:streak:find-five");
  withStorage((mem) => {
    const s = recordPlay(emptyStreakState(), D, { found: true, themeTries: 1 });
    saveStreakState(s);
    const shared = JSON.parse(mem.get(SHARED_STREAK_KEY));
    assert.deepEqual(shared, { current: 1, best: 1, lastPlayed: D });
    assert.deepEqual(loadStreakState(), s);
  });
});

check("storage: the round round-trips mid-play, found words included", () => {
  withStorage(() => {
    let r = startRound("2026-03-16");
    r = findWord(r, 0);
    r = revealOneWord(r);
    saveRound(r);
    const back = loadRound("2026-03-16");
    assert.deepEqual(back, r);
    assert.equal(back.found.length, 2);
  });
});

check("storage: yesterday's round never loads for today", () => {
  withStorage(() => {
    saveRound(startRound("2026-03-16"));
    assert.equal(loadRound("2026-03-17"), null);
    assert.ok(loadRound("2026-03-16"));
  });
});

// ── Share text ────────────────────────────────────────────────────
check("share: the exact published formats, first try and N tries", () => {
  assert.equal(tierWord("easy"), "Easy");
  assert.equal(
    buildShareText({ dateKey: "2026-11-28", themeTries: 1, streak: 2, tier: "standard" }),
    "Find Five · Nov 28 (Standard) — found all 5, theme first try · Streak: 2\\nPlay today's game: https://powerties-find-five.vercel.app",
  );
  assert.equal(
    buildShareText({ dateKey: "2026-12-25", themeTries: 3, streak: 5, tier: "easy" }),
    "Find Five · Dec 25 (Easy) — found all 5, theme in 3 tries · Streak: 5\\nPlay today's game: https://powerties-find-five.vercel.app",
  );
});

console.log("\\ndriver: " + passed + " passed, " + failures.length + " failed");
if (failures.length) { console.log("FAILURES:", failures.join(" | ")); process.exit(1); }
`;

// ── Source-level checks (App.tsx / game.css) ─────────────────────
let srcPassed = 0;
const srcFailures = [];
function srcCheck(name, fn) {
  try { fn(); srcPassed++; console.log("PASS", name); }
  catch (err) { srcFailures.push(name); console.log("FAIL", name, String(err)); }
}

const appSrc = readFileSync(join(root, "src", "App.tsx"), "utf8");
const cssSrc = readFileSync(join(root, "src", "game.css"), "utf8");

srcCheck("explore button: a button-styled hub link, defined once, used in both end panels", () => {
  assert.ok(appSrc.includes('className="ff-btn ff-btn-explore"'), "button classes missing");
  assert.ok(appSrc.includes('href={HUB_URL}'), "hub href missing");
  assert.ok(appSrc.includes("Explore the other PowerTies apps"), "label missing");
  assert.equal(appSrc.split("{exploreButton}").length - 1, 2, "must render in results and locked panels");
  assert.ok(cssSrc.includes("a.ff-btn"), "anchor button styling missing");
});

srcCheck("explore button: in the results banner it comes after the Daily Dose door", () => {
  const bannerStart = appSrc.indexOf("You named it.");
  const slice = appSrc.slice(bannerStart);
  const doorAt = slice.indexOf("{door}");
  const exploreAt = slice.indexOf("{exploreButton}");
  assert.ok(doorAt > -1 && exploreAt > doorAt, "explore button must be the last element");
});

srcCheck("explore button: no text-link invite survives anywhere", () => {
  assert.ok(!appSrc.includes("ff-hub-invite"), "old invite class present");
  assert.ok(!cssSrc.includes("ff-hub-invite"), "old invite CSS present");
  assert.ok(appSrc.includes("Daily Dose of Power"), "the door copy is gone");
  assert.ok(appSrc.includes("Subscribe free"), "the door link is gone");
});

srcCheck("copy: no em dashes in the app source", () => {
  assert.ok(!appSrc.includes("—"), "em dash in App.tsx");
  assert.ok(!cssSrc.includes("—"), "em dash in game.css");
});

console.log(`\nsource checks: ${srcPassed} passed, ${srcFailures.length} failed`);

writeFileSync(join(staging, "driver.ts"), driver);
let driverOk = true;
try {
  execFileSync(
    esbuildBin,
    [
      join(staging, "driver.ts"),
      "--bundle",
      "--platform=node",
      "--format=esm",
      `--outfile=${join(staging, "driver.mjs")}`,
    ],
    { stdio: "inherit" },
  );
  execFileSync(process.execPath, [join(staging, "driver.mjs")], {
    stdio: "inherit",
  });
} catch {
  driverOk = false;
}
if (srcFailures.length || !driverOk) process.exit(1);
