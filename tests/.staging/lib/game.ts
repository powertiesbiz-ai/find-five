/**
 * game.ts — the Find Five daily game.
 *
 * Five single words from one hidden theme are scattered in a letter
 * grid. There are no clues: under the board, five blank rows show
 * only how long each word is (in a shuffled order). The player finds
 * words by selecting straight runs of letters; a run that spells a
 * hidden word (forward or backward) locks it in and fills its blank.
 * When all five words are found, the player names the theme from
 * four options (the real theme plus three decoys); wrong picks are
 * marked and they pick again. The puzzle completes when the theme is
 * named. One quiet escape hatch (the Balance the Books precedent):
 * "Reveal one word" highlights a remaining word and counts it as
 * found, marked revealed.
 *
 * DEALING (deterministic, client-side, no server) mirrors The Common
 * Thread exactly:
 *  - Seasonal sets take priority inside their window (holidays are
 *    deliberately obvious Easy days).
 *  - Otherwise the day's tier comes from the block schedule shared
 *    with Balance the Books (20-day blocks, 6 Easy / 9 Standard /
 *    5 Hard, shuffled by seed, never three Hard in a row).
 *  - Within a tier, sets deal in a seeded NO-REPEAT rotation across
 *    the whole active bank (see bank.ts, the yearly freshness rule):
 *    a set cannot come up again until every set in its tier's pool
 *    has been dealt. When a pool runs out, a fresh cycle starts with
 *    a new shuffle.
 *
 * GRIDS by tier: Easy 8x8, words run right and down only. Standard
 * 10x10, right, down, and diagonals. Hard 12x12, all eight
 * directions, including reversed. Placement is deterministic from
 * the date and the set, with seeded retries; the test suite proves
 * every set in the bank places across a full year of deals.
 */
import { addDays } from "./dates";
import { hashString, mulberry32, shuffled } from "./prng";
import {
  ACTIVE_SEASON,
  WORD_BANK,
  type Tier,
  type WordSet,
} from "./bank";

export type { Tier, WordSet } from "./bank";

/* ── The tier schedule (the Balance the Books block system) ───────── */

const SCHEDULE_EPOCH = "2025-01-01";
const BLOCK_DAYS = 20;
const BLOCK_MIX: readonly Tier[] = [
  ...Array<Tier>(6).fill("easy"),
  ...Array<Tier>(9).fill("standard"),
  ...Array<Tier>(5).fill("hard"),
];

/**
 * A known-good block used only if repair ever failed to converge:
 * exact mix, no Hard run longer than one, safe against any neighbour.
 */
const CANONICAL_BLOCK: readonly Tier[] = [
  "easy", "standard", "hard", "standard", "easy",
  "standard", "hard", "standard", "standard", "easy",
  "hard", "standard", "easy", "standard", "hard",
  "standard", "easy", "standard", "easy", "hard",
];

/** Whole days from an epoch date key to a date key (UTC math). */
function daysBetween(fromKey: string, toKey: string): number {
  const parse = (key: string) => {
    const [y, m, d] = key.split("-").map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((parse(toKey) - parse(fromKey)) / 86_400_000);
}

/** Total "excess" Hard days in runs of 3+: sum of (runLength − 2). */
function hardExcess(seq: readonly Tier[]): number {
  let excess = 0;
  let run = 0;
  for (const t of seq) {
    run = t === "hard" ? run + 1 : 0;
    if (run > 2) excess += 1;
  }
  return excess;
}

/**
 * Repair a shuffled block so no three Hard days run in a row. The
 * previous block's last two days are fixed context on the left; only
 * this block's own days move. Each accepted swap strictly lowers the
 * total Hard-run excess, so the loop terminates.
 */
function repairBlock(block: Tier[], context: readonly Tier[]): Tier[] {
  const ctx = context.slice(-2);
  const out = [...block];
  for (let step = 0; step < 100; step++) {
    const ext: Tier[] = [...ctx, ...out];
    if (hardExcess(ext) === 0) return out;
    const before = hardExcess(ext);
    let swapped = false;
    let runStart = -1;
    let run = 0;
    let runEnd = -1;
    for (let i = 0; i < ext.length; i++) {
      if (ext[i] === "hard") {
        if (run === 0) runStart = i;
        run++;
        if (run >= 3) {
          runEnd = i;
          break;
        }
      } else {
        run = 0;
      }
    }
    if (runEnd < ctx.length) return [...CANONICAL_BLOCK]; // unreachable: context ≤ 2
    for (let j = ctx.length; j < ext.length; j++) {
      if (ext[j] === "hard" || (j >= runStart && j <= runEnd)) continue;
      const trial = [...ext];
      trial[runEnd] = ext[j];
      trial[j] = "hard";
      if (hardExcess(trial) < before) {
        out[runEnd - ctx.length] = ext[j];
        out[j - ctx.length] = "hard";
        swapped = true;
        break;
      }
    }
    if (!swapped) return [...CANONICAL_BLOCK];
  }
  return [...CANONICAL_BLOCK];
}

const blockCache: Tier[][] = [];

function blockSequence(blockIdx: number): Tier[] {
  for (let b = blockCache.length; b <= blockIdx; b++) {
    const rng = mulberry32(hashString(`find-five:schedule:${b}`));
    const raw = shuffled(rng, BLOCK_MIX);
    const prev = b > 0 ? blockCache[b - 1] : [];
    blockCache.push(repairBlock(raw, prev.slice(-2)));
  }
  return blockCache[blockIdx];
}

/** The difficulty tier the schedule assigns a date — same for every player. */
export function tierForDate(dateKey: string): Tier {
  const idx = daysBetween(SCHEDULE_EPOCH, dateKey);
  if (idx < 0) return "standard";
  const block = Math.floor(idx / BLOCK_DAYS);
  return blockSequence(block)[idx - block * BLOCK_DAYS];
}

/** "Easy" / "Standard" / "Hard" — the word used in the share line. */
export function tierWord(tier: Tier): string {
  return tier === "easy" ? "Easy" : tier === "hard" ? "Hard" : "Standard";
}

/** The label shown on the game screen. */
export function tierHeadline(tier: Tier, seasonal: boolean): string {
  if (seasonal) return "Today: a holiday treat";
  return tier === "easy"
    ? "Today: an easy one"
    : tier === "hard"
      ? "Today: a hard one"
      : "Today: standard";
}

/* ── The active bank ──────────────────────────────────────────────── */

/** The active season's sets, computed once (the bank is static data). */
const ACTIVE_BANK: WordSet[] = WORD_BANK.filter(
  (s) => s.season === ACTIVE_SEASON,
);

/** The sets the game can deal right now: the active season only. */
export function activeBank(): WordSet[] {
  return ACTIVE_BANK;
}

function monthDayOf(dateKey: string): string {
  return dateKey.slice(5); // "MM-DD"
}

/** True when a date key's MM-DD falls inside a set's window (inclusive). */
function inWindow(dateKey: string, set: WordSet): boolean {
  if (!set.window) return false;
  const md = monthDayOf(dateKey);
  return md >= set.window.start && md <= set.window.end;
}

/** True when the date falls in any active seasonal window. */
export function isSeasonalDay(dateKey: string): boolean {
  return activeBank().some(
    (s) => s.category === "seasonal" && inWindow(dateKey, s),
  );
}

/**
 * The seasonal set for a date, or null outside every window. When a
 * window holds several sets (Christmas has three), the day's
 * position inside the window picks which one; different windows
 * never overlap in the v1 bank, but if they ever did, the pick is
 * still seeded and stable for the date.
 */
export function seasonalSetForDate(dateKey: string): WordSet | null {
  const hits = activeBank().filter(
    (s) => s.category === "seasonal" && inWindow(dateKey, s),
  );
  if (hits.length === 0) return null;
  const labels = [...new Set(hits.map((s) => s.window!.label))].sort();
  const label =
    labels.length === 1
      ? labels[0]
      : labels[
          Math.floor(
            mulberry32(hashString(`find-five:seasonal:${dateKey}`))() *
              labels.length,
          )
        ];
  const group = hits
    .filter((s) => s.window!.label === label)
    .sort((a, b) => (a.id < b.id ? -1 : 1));
  if (group.length === 1) return group[0];
  const year = dateKey.slice(0, 4);
  const offset = daysBetween(`${year}-${group[0].window!.start}`, dateKey);
  return group[Math.abs(offset) % group.length];
}

/* ── The no-repeat rotation ───────────────────────────────────────── */

/** Rotation epoch: the count of tier days starts here. */
const ROTATION_EPOCH = "2026-01-01";

function byId(a: WordSet, b: WordSet): number {
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

/** The active, non-seasonal pool for a tier, in a stable order. */
export function tierPool(tier: Tier): WordSet[] {
  return activeBank()
    .filter((s) => s.category !== "seasonal" && s.tier === tier)
    .sort(byId);
}

/**
 * One cycle of a tier's rotation: a seeded shuffle of the whole pool.
 * Cycles after the first avoid opening with the set the previous
 * cycle closed on, so even the cycle boundary never deals an
 * immediate repeat (pools with more than one set).
 */
function cyclePermutation(tier: Tier, cycle: number): WordSet[] {
  const pool = tierPool(tier);
  if (pool.length <= 1) return pool;
  const rng = mulberry32(
    hashString(`find-five:rotation:${ACTIVE_SEASON}:${tier}:${cycle}`),
  );
  const perm = shuffled(rng, pool);
  if (cycle > 0) {
    const prevLast = cyclePermutation(tier, cycle - 1)[pool.length - 1];
    if (perm[0].id === prevLast.id) {
      [perm[0], perm[1]] = [perm[1], perm[0]];
    }
  }
  return perm;
}

/**
 * How many days of `tier` were dealt before `dateKey`, counting from
 * the rotation epoch and skipping seasonal days (seasonal days deal
 * from their own windows and never consume a rotation slot).
 */
function tierDayIndex(dateKey: string, tier: Tier): number {
  let count = 0;
  let cursor = ROTATION_EPOCH;
  while (cursor < dateKey) {
    if (!isSeasonalDay(cursor) && tierForDate(cursor) === tier) count++;
    cursor = addDays(cursor, 1);
  }
  return count;
}

export interface Dealt {
  set: WordSet;
  /** The tier the round plays at (a seasonal set plays as its own tier). */
  tier: Tier;
  seasonal: boolean;
}

/**
 * The set dealt for a date key. Deterministic: the same date always
 * deals the same set, for every player, with no server.
 */
export function dealForDate(dateKey: string): Dealt {
  const seasonal = seasonalSetForDate(dateKey);
  if (seasonal) return { set: seasonal, tier: seasonal.tier, seasonal: true };
  const tier = tierForDate(dateKey);
  const pool = tierPool(tier);
  if (pool.length === 0) {
    // A tier with no sets in the active bank: fall back to any
    // non-seasonal set so the day still plays. Not reachable with
    // the v1 bank (every tier is stocked); a guard, not a path.
    const any = activeBank().filter((s) => s.category !== "seasonal").sort(byId);
    return { set: any[0], tier, seasonal: false };
  }
  const k = tierDayIndex(dateKey, tier);
  const cycle = Math.floor(k / pool.length);
  const set = cyclePermutation(tier, cycle)[k % pool.length];
  return { set, tier, seasonal: false };
}

/* ── The grid ─────────────────────────────────────────────────────── */

/** Grid edge length by tier: Easy 8, Standard 10, Hard 12. */
export function gridSize(tier: Tier): number {
  return tier === "easy" ? 8 : tier === "hard" ? 12 : 10;
}

type Dir = readonly [number, number];

/** Placement directions by tier (row step, col step). */
const PLACE_DIRS: Record<Tier, readonly Dir[]> = {
  easy: [
    [0, 1],
    [1, 0],
  ],
  standard: [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ],
  hard: [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
    [0, -1],
    [-1, 0],
    [-1, -1],
    [-1, 1],
  ],
};

/**
 * Selection axes by tier: a selection is a straight run along one of
 * these axes (either way along the axis — the run's letters or their
 * reverse can spell the word). Easy runs are rows and columns only;
 * Standard and Hard add the diagonals.
 */
const SELECT_AXES: Record<Tier, readonly Dir[]> = {
  easy: [
    [0, 1],
    [1, 0],
  ],
  standard: [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ],
  hard: [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ],
};

export interface Placement {
  /** Index into the round's word list. */
  word: number;
  /** Grid cell indices the word occupies, in spelling order. */
  cells: readonly number[];
}

export interface Grid {
  size: number;
  /** size*size letters, row-major, upper case. */
  letters: readonly string[];
  placements: readonly Placement[];
}

const FILLER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/**
 * Build the grid for a set at a tier. Deterministic from the seed
 * key: words are placed longest first at seeded positions and
 * directions, words may cross where letters agree, and the empty
 * cells are filled with seeded letters. If a full placement pass
 * fails, the next seeded attempt starts over; the bank is built so
 * an attempt succeeds quickly (the test suite proves every set
 * places across a year of deals).
 */
export function generateGrid(
  set: WordSet,
  tier: Tier,
  seedKey: string,
): Grid {
  const size = gridSize(tier);
  const words = set.words.map((w) => w.toUpperCase());
  const order = words
    .map((w, i) => ({ w, i }))
    .sort((a, b) => b.w.length - a.w.length || a.i - b.i);
  const dirs = PLACE_DIRS[tier];

  for (let attempt = 0; attempt < 500; attempt++) {
    const rng = mulberry32(hashString(`find-five:grid:${seedKey}:${attempt}`));
    const cells: (string | null)[] = Array(size * size).fill(null);
    const placements: Placement[] = [];
    let ok = true;
    for (const { w, i } of order) {
      let placed: Placement | null = null;
      for (let t = 0; t < 300 && !placed; t++) {
        const [dr, dc] = dirs[Math.floor(rng() * dirs.length)];
        const r0 = Math.floor(rng() * size);
        const c0 = Math.floor(rng() * size);
        const rEnd = r0 + dr * (w.length - 1);
        const cEnd = c0 + dc * (w.length - 1);
        if (rEnd < 0 || rEnd >= size || cEnd < 0 || cEnd >= size) continue;
        const idxs: number[] = [];
        let fits = true;
        for (let k = 0; k < w.length; k++) {
          const idx = (r0 + dr * k) * size + (c0 + dc * k);
          const cur = cells[idx];
          if (cur !== null && cur !== w[k]) {
            fits = false;
            break;
          }
          idxs.push(idx);
        }
        if (!fits) continue;
        idxs.forEach((idx, k) => {
          cells[idx] = w[k];
        });
        placed = { word: i, cells: idxs };
      }
      if (!placed) {
        ok = false;
        break;
      }
      placements.push(placed);
    }
    if (!ok) continue;
    const letters = cells.map(
      (c) => c ?? FILLER[Math.floor(rng() * FILLER.length)],
    );
    placements.sort((a, b) => a.word - b.word);
    return { size, letters, placements };
  }
  // Unreachable for the shipped bank (proven by the test suite); a
  // loud failure beats a silently broken board.
  throw new Error(`find-five: could not place set ${set.id} at ${tier}`);
}

/**
 * The cells of the straight run from cell `a` to cell `b` on a grid
 * of edge `size`, or null when the two cells do not form a straight
 * run along an axis the tier allows.
 */
export function runCells(
  size: number,
  tier: Tier,
  a: number,
  b: number,
): number[] | null {
  if (a === b) return null;
  const r1 = Math.floor(a / size);
  const c1 = a % size;
  const r2 = Math.floor(b / size);
  const c2 = b % size;
  const dr = Math.sign(r2 - r1);
  const dc = Math.sign(c2 - c1);
  const steps = Math.max(Math.abs(r2 - r1), Math.abs(c2 - c1));
  if (r1 + dr * steps !== r2 || c1 + dc * steps !== c2) return null;
  const axisOk = SELECT_AXES[tier].some(
    ([ar, ac]) =>
      (ar === dr && ac === dc) || (ar === -dr && ac === -dc),
  );
  if (!axisOk) return null;
  const out: number[] = [];
  for (let k = 0; k <= steps; k++) out.push((r1 + dr * k) * size + (c1 + dc * k));
  return out;
}

/* ── The round state machine ──────────────────────────────────────── */

export type RoundStatus = "finding" | "naming" | "done";

export interface FoundWord {
  /** Index into the round's word list. */
  word: number;
  /** The grid cells that spelled it, in selection order. */
  cells: readonly number[];
  /** True when the escape hatch revealed it instead of a find. */
  revealed: boolean;
}

export interface RoundState {
  dateKey: string;
  setId: string;
  /** The hidden theme. Internal until the round is done; the UI must
   *  never render it before then. */
  theme: string;
  tier: Tier;
  seasonal: boolean;
  /** The five words, upper case, in bank order. */
  words: readonly string[];
  /** The four naming options (theme + decoys) in their seeded order. */
  options: readonly string[];
  size: number;
  /** The grid letters, row-major. */
  letters: readonly string[];
  placements: readonly Placement[];
  /** Word indices in the order the blank rows are displayed. */
  blankOrder: readonly number[];
  /** Words found so far (by selection or by the reveal hatch). */
  found: readonly FoundWord[];
  /** Theme options already picked wrong this round. */
  wrongPicks: readonly string[];
  /** Total theme picks made (wrong plus the final right one). */
  themeTries: number;
  status: RoundStatus;
}

/** Start the round for a date key. Deterministic for the date. */
export function startRound(dateKey: string): RoundState {
  const { set, tier, seasonal } = dealForDate(dateKey);
  const grid = generateGrid(set, tier, `${dateKey}:${set.id}`);
  const rng = mulberry32(hashString(`find-five:setup:${dateKey}:${set.id}`));
  return {
    dateKey,
    setId: set.id,
    theme: set.theme,
    tier,
    seasonal,
    words: set.words.map((w) => w.toUpperCase()),
    options: shuffled(rng, [set.theme, ...set.decoys]),
    size: grid.size,
    letters: grid.letters,
    placements: grid.placements,
    blankOrder: shuffled(rng, [0, 1, 2, 3, 4]),
    found: [],
    wrongPicks: [],
    themeTries: 0,
    status: "finding",
  };
}

function withFound(state: RoundState, found: FoundWord[]): RoundState {
  const status: RoundStatus = found.length >= 5 ? "naming" : "finding";
  return { ...state, found, status };
}

/**
 * Try a selection: the straight run from cell `a` to cell `b`. When
 * the run's letters (or their reverse) spell a word not yet found,
 * that word locks in with the run's cells. Anything else (not a
 * straight run for this tier, no match, already found, round past
 * the finding stage) returns the state unchanged.
 */
export function applySelection(
  state: RoundState,
  a: number,
  b: number,
): RoundState {
  if (state.status !== "finding") return state;
  const run = runCells(state.size, state.tier, a, b);
  if (!run) return state;
  const text = run.map((i) => state.letters[i]).join("");
  const reversed = [...text].reverse().join("");
  for (let w = 0; w < state.words.length; w++) {
    if (state.found.some((f) => f.word === w)) continue;
    if (text === state.words[w] || reversed === state.words[w]) {
      return withFound(state, [
        ...state.found,
        { word: w, cells: run, revealed: false },
      ]);
    }
  }
  return state;
}

/**
 * The escape hatch: reveal one remaining word. The first unfound
 * word (in bank order) is highlighted on its placed cells and counts
 * as found, marked revealed. A no-op once every word is in.
 */
export function revealOneWord(state: RoundState): RoundState {
  if (state.status !== "finding") return state;
  for (let w = 0; w < state.words.length; w++) {
    if (state.found.some((f) => f.word === w)) continue;
    const placement = state.placements.find((p) => p.word === w);
    if (!placement) return state;
    return withFound(state, [
      ...state.found,
      { word: w, cells: placement.cells, revealed: true },
    ]);
  }
  return state;
}

/**
 * Name the theme. Only open once all five words are found. A wrong
 * pick is marked and counted, and the player picks again; the right
 * pick completes the puzzle. The share line records whether the
 * theme was named on the first try or in N tries.
 */
export function guessTheme(state: RoundState, pick: string): RoundState {
  if (state.status !== "naming") return state;
  if (!state.options.includes(pick)) return state;
  if (state.wrongPicks.includes(pick)) return state;
  const themeTries = state.themeTries + 1;
  if (pick === state.theme) {
    return { ...state, themeTries, status: "done" };
  }
  return { ...state, themeTries, wrongPicks: [...state.wrongPicks, pick] };
}
