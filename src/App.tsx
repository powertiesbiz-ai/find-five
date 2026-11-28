import { useEffect, useMemo, useRef, useState } from "react";
import { longDate, todayKey } from "./lib/dates";
import {
  applySelection,
  guessTheme,
  revealOneWord,
  runCells,
  startRound,
  tierHeadline,
  type RoundState,
} from "./lib/game";
import {
  formatCountdown,
  recordPlay,
  roundAvailability,
  streakForDisplay,
  type StreakState,
} from "./lib/streak";
import {
  loadRound,
  loadStreakState,
  saveRound,
  saveStreakState,
} from "./lib/storage";
import { buildShareText } from "./lib/share";

const HUB_URL = "https://powerties-apps.vercel.app";
const NEWSLETTER_URL = "https://powerties-newsletter.beehiiv.com/subscribe";

function roundFor(key: string): RoundState {
  return loadRound(key) ?? startRound(key);
}

export default function App() {
  const [streak, setStreak] = useState<StreakState>(() => loadStreakState());
  const [roundKey, setRoundKey] = useState<string>(() => todayKey());
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [round, setRound] = useState<RoundState>(() => roundFor(todayKey()));
  const [note, setNote] = useState<string | null>(null);
  const [shareNote, setShareNote] = useState<string | null>(null);
  // Selection: an anchor cell (first tap or drag start) and the cell
  // the drag is currently over. A tap sets the anchor; a second tap
  // tries the run. A drag tries the run on release.
  const [anchor, setAnchor] = useState<number | null>(null);
  const [dragCell, setDragCell] = useState<number | null>(null);
  const dragging = useRef(false);

  const displayStreak = streakForDisplay(streak, roundKey);
  const availability = roundAvailability(streak, roundKey, nowMs);
  const blocked = availability === "locked";
  const unlockAt = streak.nextUnlockAt;
  const finding = round.status === "finding";
  const finished = round.status === "done";

  // Clock: keeps the countdown live and notices the unlock moment
  // and the calendar rollover without a manual refresh.
  useEffect(() => {
    const tick = () => setNowMs(Date.now());
    const id = window.setInterval(tick, 500);
    const onVisible = () => {
      if (document.visibilityState === "visible") tick();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  // Day rollover: once the calendar has moved on AND the next round
  // is unlocked, swap it in.
  useEffect(() => {
    const t = todayKey();
    if (t === roundKey) return;
    if (roundAvailability(streak, t, nowMs) === "locked") return;
    setRoundKey(t);
    setRound(roundFor(t));
    setNote(null);
    setShareNote(null);
    setAnchor(null);
    setDragCell(null);
  }, [nowMs, roundKey, streak]);

  // Record the day the moment the theme is named (the round always
  // completes then). Guarded by playedDate, so it lands once.
  useEffect(() => {
    if (round.status !== "done") return;
    if (streak.playedDate === round.dateKey) return;
    const updated = recordPlay(
      streak,
      round.dateKey,
      { found: true, themeTries: round.themeTries },
      Date.now(),
    );
    setStreak(updated);
    saveStreakState(updated);
  }, [round, streak]);

  // A pointer released outside the board still ends the drag.
  useEffect(() => {
    const up = () => {
      dragging.current = false;
    };
    window.addEventListener("pointerup", up);
    return () => window.removeEventListener("pointerup", up);
  }, []);

  function commit(next: RoundState, previous: RoundState) {
    setRound(next);
    saveRound(next);
    if (next.found.length > previous.found.length) {
      const added = next.found[next.found.length - 1];
      const word = next.words[added.word];
      setNote(
        added.revealed
          ? `Revealed: ${word}. It counts as found.`
          : next.status === "naming"
            ? `Found: ${word}. That is all five. Now name the theme.`
            : `Found: ${word}. ${next.found.length} of 5.`,
      );
    }
  }

  function attempt(a: number, b: number) {
    const run = runCells(round.size, round.tier, a, b);
    const next = applySelection(round, a, b);
    setAnchor(null);
    setDragCell(null);
    if (next !== round) {
      commit(next, round);
    } else if (run) {
      setNote("That run does not spell one of the five words.");
    } else {
      setNote("Words run in straight lines. Try a row, a column, or a diagonal.");
    }
  }

  function onCellDown(idx: number) {
    if (!finding || blocked) return;
    if (anchor !== null && anchor !== idx) {
      attempt(anchor, idx);
      return;
    }
    setAnchor(idx);
    setDragCell(idx);
    dragging.current = true;
  }

  function onCellEnter(idx: number) {
    if (!dragging.current || anchor === null) return;
    setDragCell(idx);
  }

  function onBoardUp() {
    if (!dragging.current) return;
    dragging.current = false;
    if (anchor !== null && dragCell !== null && dragCell !== anchor) {
      attempt(anchor, dragCell);
    }
  }

  function onReveal() {
    const next = revealOneWord(round);
    if (next === round) return;
    commit(next, round);
  }

  function onGuess(pick: string) {
    const next = guessTheme(round, pick);
    if (next === round) return;
    setRound(next);
    saveRound(next);
    if (next.status === "naming") {
      setNote(`Not "${pick}". It is marked. Pick again.`);
    } else {
      setNote(null);
    }
  }

  async function share() {
    const text = buildShareText({
      dateKey: roundKey,
      themeTries: round.themeTries,
      streak: streakForDisplay(streak, roundKey),
      tier: round.tier,
    });
    try {
      if (navigator.share) {
        await navigator.share({ text });
        setShareNote(null);
        return;
      }
      throw new Error("no share sheet");
    } catch {
      try {
        await navigator.clipboard.writeText(text);
        setShareNote("Result copied. Paste it anywhere.");
      } catch {
        setShareNote(text);
      }
    }
  }

  const countdown =
    unlockAt != null && nowMs < unlockAt ? (
      <p className="ff-countdown" role="timer">
        Next puzzle in {formatCountdown(unlockAt - nowMs)}
      </p>
    ) : null;

  // Keith's rule for every game: exploring the other apps is a
  // button at the END of the game (the results screen and the locked
  // come-back panel are the end states), never a link at the top or
  // in the middle of play.
  const exploreButton = (
    <div className="ff-banner-actions ff-explore">
      <a className="ff-btn ff-btn-explore" href={HUB_URL}>
        Explore the other PowerTies apps
      </a>
    </div>
  );

  const door = (
    <p className="ff-door">
      Want one short read with your word game? The Daily Dose of Power is
      a short morning email for business owners.{" "}
      <a className="ff-hub-link" href={NEWSLETTER_URL}>
        Subscribe free
      </a>
    </p>
  );

  // Cell marks: found words lock in red; hatch-revealed words sit in
  // crimson so the player can see which ones they earned.
  const cellMarks = useMemo(() => {
    const marks = new Map<number, boolean>();
    for (const f of round.found) {
      for (const c of f.cells) marks.set(c, f.revealed);
    }
    return marks;
  }, [round]);

  const preview = useMemo(() => {
    if (anchor === null) return new Set<number>();
    if (dragCell === null || dragCell === anchor) return new Set([anchor]);
    const run = runCells(round.size, round.tier, anchor, dragCell);
    return new Set(run ?? [anchor, dragCell]);
  }, [anchor, dragCell, round]);

  const resultLine = finished
    ? round.themeTries <= 1
      ? `Found all 5 · Theme first try · Streak: ${displayStreak} · Best: ${streak.bestStreak}`
      : `Found all 5 · Theme in ${round.themeTries} tries · Streak: ${displayStreak} · Best: ${streak.bestStreak}`
    : null;

  const cellFont = round.size === 8 ? 20 : round.size === 10 ? 17 : 14;

  return (
    <main className="ff-shell">
      <header className="ff-header">
        <p className="ff-eyebrow">PowerTies · Daily Word Game</p>
        <h1 className="ff-title">Find Five</h1>
        <p className="ff-date">{longDate(roundKey)}</p>
        {!blocked && (
          <p className="ff-tier">{tierHeadline(round.tier, round.seasonal)}</p>
        )}
        <div className="ff-stats" aria-label="Your streaks">
          <span className="ff-stat">
            Streak <strong>{displayStreak}</strong>
          </span>
          <span className="ff-stat">
            Best <strong>{streak.bestStreak}</strong>
          </span>
        </div>
      </header>

      {blocked ? (
        <section className="ff-banner ff-banner-win ff-locked" role="status">
          <h2>One puzzle a day.</h2>
          <p>
            You finished today's board, and the lesson gets a day to settle
            before the next one. The next puzzle unlocks when the countdown
            ends.
          </p>
          {countdown}
          {exploreButton}
        </section>
      ) : (
        <>
          <p className="ff-intro">
            Five words from one theme are hiding in this grid. No clues,
            just the lengths below. Drag across a word, or tap its first
            and last letters, to lock it in. Find all five, then name the
            theme.
          </p>

          {finished && (
            <section className="ff-banner ff-banner-win ff-locked" role="status">
              <h2>You named it.</h2>
              <p>
                The theme was: <strong>{round.theme}</strong>
              </p>
              {resultLine ? <p>{resultLine}</p> : null}
              {countdown}
              <div className="ff-banner-actions">
                <button
                  type="button"
                  className="ff-btn ff-btn-primary"
                  onClick={share}
                >
                  Share your result
                </button>
              </div>
              {shareNote ? <p className="ff-note">{shareNote}</p> : null}
              {door}
              {exploreButton}
            </section>
          )}

          <section
            className="ff-board"
            aria-label="Letter grid"
            style={{
              gridTemplateColumns: `repeat(${round.size}, 1fr)`,
            }}
            onPointerUp={onBoardUp}
          >
            {round.letters.map((letter, idx) => {
              const mark = cellMarks.get(idx);
              const inPreview = preview.has(idx) && mark === undefined;
              return (
                <button
                  key={idx}
                  type="button"
                  className={[
                    "ff-cell",
                    mark !== undefined
                      ? mark
                        ? "ff-cell-revealed"
                        : "ff-cell-found"
                      : "",
                    inPreview ? "ff-cell-preview" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  style={{ fontSize: cellFont }}
                  aria-label={`Letter ${letter}`}
                  onPointerDown={() => onCellDown(idx)}
                  onPointerEnter={() => onCellEnter(idx)}
                >
                  {letter}
                </button>
              );
            })}
          </section>

          <section className="ff-blanks" aria-label="The five words">
            {round.blankOrder.map((w) => {
              const found = round.found.find((f) => f.word === w);
              const word = round.words[w];
              return (
                <div
                  key={w}
                  className={[
                    "ff-blank",
                    found ? "ff-blank-found" : "ff-blank-open",
                  ].join(" ")}
                >
                  {found ? (
                    <span className="ff-blank-word">{word}</span>
                  ) : (
                    <span className="ff-blank-slots">
                      {"_".repeat(word.length)}
                    </span>
                  )}
                  {found?.revealed ? (
                    <span className="ff-blank-tag">revealed</span>
                  ) : null}
                  {!found ? (
                    <span className="ff-blank-tag">{word.length} letters</span>
                  ) : null}
                </div>
              );
            })}
          </section>

          {finding && (
            <>
              <p className="ff-progress" role="status">
                {round.found.length} of 5 words found
              </p>
              {note ? (
                <p className="ff-note ff-note-center">{note}</p>
              ) : null}
              <div className="ff-actions">
                <button
                  type="button"
                  className="ff-btn ff-btn-quiet"
                  onClick={onReveal}
                >
                  Stuck? Reveal one word
                </button>
              </div>
            </>
          )}

          {round.status === "naming" && (
            <section className="ff-options" aria-label="Theme options">
              <p className="ff-options-label">
                All five found. What theme ties them together?
              </p>
              {note ? (
                <p className="ff-note ff-note-center">{note}</p>
              ) : null}
              <div className="ff-options-grid">
                {round.options.map((option) => {
                  const wrong = round.wrongPicks.includes(option);
                  return (
                    <button
                      key={option}
                      type="button"
                      className={[
                        "ff-option",
                        wrong ? "ff-option-wrong" : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      disabled={wrong}
                      onClick={() => onGuess(option)}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {finished && (
            <section className="ff-options" aria-label="The theme options">
              <p className="ff-options-label">The four calls were:</p>
              <div className="ff-options-grid">
                {round.options.map((option) => {
                  const isTheme = option === round.theme;
                  const wrong = round.wrongPicks.includes(option);
                  return (
                    <div
                      key={option}
                      className={[
                        "ff-option ff-option-static",
                        isTheme ? "ff-option-right" : "",
                        wrong ? "ff-option-wrong" : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                    >
                      {option}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </>
      )}

      <footer className="ff-footer">
        <p>
          No losing here. Find the five, name the theme, and the day
          counts. One scored round a day, and a fresh board lands every
          morning.
        </p>
        <p className="ff-footer-brand">
          Find Five is a free daily word game from PowerTies Consulting
          Group.
        </p>
      </footer>
    </main>
  );
}
