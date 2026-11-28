# Find Five

A free daily word search from PowerTies. Five single words from one
hidden theme are scattered in a letter grid. There are no clues:
five blank rows under the board show only each word's length. Find
all five words, then name the theme from four choices. Same board
for everyone each day, a two-minute round, a streak to protect, and
a shareable result. Part of the PowerTies Apps hub, listed in the
Games part as a free app.

- **Live:** https://powerties-find-five.vercel.app
- **Stack:** Vite 5 + React 18 + TypeScript, plain CSS. No backend.
- **How it works:** the day's set is dealt in the browser from the
  calendar date (seeded PRNG), so every player gets the same set on
  the same day with no server, and the grid is generated from the
  same seed. Seasonal (holiday) sets take priority inside their
  windows; otherwise the day's tier comes from a block schedule
  (20-day blocks, about 30% Easy / 45% Standard / 25% Hard, never
  three Hard days in a row) and the set is dealt from that tier's
  pool in a seeded no-repeat rotation: no set repeats until its
  whole tier pool has been dealt. Grids by tier: Easy 8x8 (words run
  right and down), Standard 10x10 (diagonals too), Hard 12x12 (all
  eight directions, including reversed). Streaks live in the
  player's own browser (localStorage) — there is no player database,
  by design.
- **Play:** no sign-in. The hub card opens it free, signed in or out
  (the MLOT free-app precedent).

## The word bank and the yearly freshness rule

Every set lives in ONE data file, `src/lib/bank.ts`, and carries a
`season` (the bank year it belongs to). The game deals only the
active season's sets (`ACTIVE_SEASON` at the top of the file).
Players with good memories will remember repeated sets, so the bank
is replaced yearly with a DATA-ONLY swap:

1. Write the new year's sets (same shape: theme, five single words,
   three decoys, tier, category, tags) with `season` set to the new
   year. Every word is ONE token, letters only, 3 to 10 letters —
   word searches need single words — and a word must fit its tier's
   grid (Easy 8 letters or fewer, Standard 10 or fewer).
2. Re-check the no-shared-theme rule across both word games: no
   ordinary Find Five theme may duplicate a theme in The Common
   Thread's current bank (holidays are the one exception). Refresh
   the snapshot in `tests/fixtures/common-thread-themes.json` and
   run the tests; the suite pins the rule.
3. Replace the old sets in `bank.ts` with the new ones (or keep both
   years in the file; only the active season is dealt).
4. Set `ACTIVE_SEASON` to the new year.
5. Run `npm test` (bank integrity and grid placement are pinned by
   tests) and ship.

No code changes are needed. The full procedure, with the v1 bank
printed set by set, is in the review document
`Find-Five-Word-Bank.docx/.pdf`.

## Develop

```bash
npm install
npm run dev     # local dev server
npm test        # dealing/grid/streak/share/bank tests against src/lib
npm run build   # tsc + vite build
```
