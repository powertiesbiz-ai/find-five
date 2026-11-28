/**
 * share.ts — the plain-text result a player can share. Shareability is
 * the point of the daily-game format: same puzzle for everyone, how
 * clean the finish was, a streak, and the door back to the game.
 */
import { shortDate } from "./dates";
import { tierWord, type Tier } from "./game";

// The plain find-five.vercel.app subdomain was already taken by
// another Vercel team, so the game's canonical address is the
// powerties-prefixed variant (same situation as The Common Thread).
export const APP_URL = "https://powerties-find-five.vercel.app";

export function buildShareText(args: {
  dateKey: string;
  themeTries: number;
  streak: number;
  tier: Tier;
}): string {
  const { dateKey, themeTries, streak, tier } = args;
  const result =
    themeTries <= 1
      ? "found all 5, theme first try"
      : `found all 5, theme in ${themeTries} tries`;
  return [
    `Find Five · ${shortDate(dateKey)} (${tierWord(tier)}) — ${result} · Streak: ${streak}`,
    `Play today's game: ${APP_URL}`,
  ].join("\n");
}
