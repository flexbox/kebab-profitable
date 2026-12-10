/*
 * A player for fast-check to steer, shared by the property tests. It mostly
 * follows one of the scripted bots, so runs get as far as a launch and paying
 * customers, and strays from it where fast-check says.
 */
import fc from "fast-check";
import { CHARACTER_IDS } from "../data/characters";
import { eventCard } from "../data/events";
import { MEALS } from "../data/meals";
import { createRun, eventChoices, legalActions, step } from "../engine";
import type { CharacterId, GameState, Move } from "../types";
import { BOTS, type BotName } from "./bots";

/** Every move the rules accept right now. */
export function legalMoves(s: GameState): Move[] {
  switch (s.phase) {
    case "idea":
      return s.offer.map((id) => ({ t: "idea", id }));
    case "meal":
      return MEALS.filter((m) => s.cash >= m.price).map((m) => ({ t: "meal", id: m.id }));
    case "event": {
      const moves: Move[] = eventChoices(s)
        .filter((c) => c.enabled)
        .map((c) => ({ t: "choice", id: c.index }));
      if (eventCard(s.pendingEvent!).urgent) moves.push({ t: "miss" });
      return moves;
    }
    case "report":
      return s.report && !s.report.shared ? [{ t: "ok" }, { t: "share" }] : [{ t: "ok" }];
    case "slot":
      return legalActions(s)
        .filter((a) => a.enabled)
        .map((a) => ({ t: "act", id: a.id }));
    default:
      return [];
  }
}

export interface Player {
  seed: string;
  who: CharacterId;
  bot: BotName;
  /** One in how many moves leaves the bot's script for a move fast-check picks. */
  stray: number;
  picks: number[];
}

export const player: fc.Arbitrary<Player> = fc.record({
  seed: fc.stringMatching(/^[a-z0-9-]{1,12}$/),
  who: fc.constantFrom<CharacterId>(...CHARACTER_IDS),
  bot: fc.constantFrom<BotName>("expert", "newcomer", "random"),
  stray: fc.integer({ min: 2, max: 12 }),
  picks: fc.array(fc.nat(), { minLength: 1, maxLength: 300 }),
});

/**
 * Plays the run, calling `look` after every move with the state before it,
 * the move and the state after. Stops at the end of the run, or after day 90.
 */
export function play(
  p: Player,
  look?: (prev: GameState, move: Move, next: GameState) => void,
): GameState {
  const s = createRun(p.seed, p.who);
  for (let i = 0; !s.outcome && s.day <= 90; i++) {
    const moves = legalMoves(s);
    if (moves.length === 0) throw new Error(`No legal move in phase ${s.phase}`);
    const n = p.picks[i % p.picks.length];
    const move = n % p.stray === 0 ? moves[Math.floor(n / p.stray) % moves.length] : BOTS[p.bot](s);
    const prev = look ? structuredClone(s) : s;
    step(s, move);
    look?.(prev, move, s);
  }
  return s;
}
