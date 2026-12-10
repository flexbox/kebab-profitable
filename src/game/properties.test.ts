/*
 * Property tests: one for each bug fixed in the rules, so that it cannot come
 * back on a seed, a founder or a line of play nobody thought to try. Each
 * names the commit that fixed it, and each was checked to fail with its bug
 * put back.
 *
 * fast-check draws the runs, played by the steered bot in sim/fuzz.ts. When a
 * run breaks a rule, fast-check shrinks it to the fewest moves that still
 * break it and prints what to replay.
 */
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { decodeMoves, encodeMoves } from "./codec";
import { ACTIONS } from "./data/actions";
import { APERO_CARDS } from "./data/apero";
import { EVENTS, eventCard } from "./data/events";
import { IDEAS } from "./data/ideas";
import { MEALS } from "./data/meals";
import { URGENT_CARDS } from "./data/urgent";
import { canDeal, eventChoices, outcomeTone, replay, slotsToday, step } from "./engine";
import { legalMoves, play, player } from "./sim/fuzz";
import type { EventDef, EventOutcome, GameState, Move } from "./types";

/** Plays from a copy, so the run itself goes on untouched. */
function tryMove(s: GameState, move: Move): GameState {
  const copy = structuredClone(s);
  step(copy, move);
  return copy;
}

/** Deals a card now, on a copy, as the night would: for trying it anywhere. */
function deal(s: GameState, id: string): GameState {
  const copy = structuredClone(s);
  copy.phase = "event";
  copy.pendingEvent = id;
  return copy;
}

const runs = { numRuns: 80 };

/** Every card the rules can deal. */
const ALL_CARDS: EventDef[] = [
  ...new Map([...EVENTS, ...URGENT_CARDS, ...APERO_CARDS].map((e) => [e.id, e])).values(),
];

function outcomesOf(card: EventDef): EventOutcome[] {
  return [...card.choices.flatMap((c) => c.outcomes), ...(card.urgent?.missed ?? [])];
}

/** Good news that brings a crowd: a promise of signups. A backfire promises nothing. */
const promisesSignups = (o: EventOutcome) =>
  !!o.effect.burst && !o.effect.reboot && outcomeTone(o) === "good";

/** Good news that cuts the MVP. A backfire can cost the day it saved. */
const promisesCut = (o: EventOutcome) =>
  !!o.effect.mvpCut && !o.effect.reboot && outcomeTone(o) === "good";

/** Guest cards with advice that promises signups, and cards that cut the MVP. */
const SIGNUPS = ALL_CARDS.filter((e) => e.kind === "cameo" && outcomesOf(e).some(promisesSignups));
const CUTS = ALL_CARDS.filter((e) => outcomesOf(e).some(promisesCut));

// ---------------------------------------------------------------------------

describe("properties of the rules", () => {
  // e0774b2: answering the CFE reply dealt the same card again, forever.
  it("never deals a chain of cards that leads back to itself", () => {
    for (const card of ALL_CARDS) {
      const path = new Set<string>();
      const walk = (id: string) => {
        expect(path.has(id), `${card.id} leads back to ${id}`).toBe(false);
        path.add(id);
        for (const o of outcomesOf(eventCard(id))) if (o.then) walk(o.then);
        path.delete(id);
      };
      walk(card.id);
    }
  });

  it("always moves the day on, whatever the player answers", () => {
    fc.assert(
      fc.property(player, (p) => {
        let since = 0;
        play(p, (prev, _move, next) => {
          since = next.day === prev.day ? since + 1 : 0;
          // A day is three or four slots, a meal, a report and a few cards.
          expect(since, `stuck on day ${next.day}`).toBeLessThan(60);
        });
      }),
      runs,
    );
  });

  // 4b5dafc: Uneed's "New crowd, new signups" could bring nobody at all.
  it("brings at least one signup when a guest's advice promises them", () => {
    expect(SIGNUPS.length).toBeGreaterThan(0);
    fc.assert(
      fc.property(player, (p) => {
        play(p, (_prev, _move, s) => {
          if (s.phase !== "slot" || !s.project?.launched) return;
          for (const card of SIGNUPS) {
            if (!canDeal(s, card.id)) continue;
            const dealt = deal(s, card.id);
            for (const c of eventChoices(dealt).filter((c) => c.enabled)) {
              const after = tryMove(dealt, { t: "choice", id: c.index });
              const picked = card.choices[c.index].outcomes.find(
                (o) => o.text.fr === after.eventResult?.text.fr,
              );
              if (!picked || !promisesSignups(picked) || !after.project) continue;
              expect(after.project.customers, `${card.id}: ${picked.text.en}`).toBeGreaterThan(
                s.project.customers,
              );
            }
          }
        });
      }),
      runs,
    );
  });

  // 4b5dafc: Levels and the boilerplate could turn up with the MVP already
  // built, and cut nothing; the boilerplate for 199 euros.
  it("only deals advice that cuts the MVP when there is work left to cut", () => {
    expect(CUTS.length).toBeGreaterThan(0);
    fc.assert(
      fc.property(player, (p) => {
        play(p, (_prev, _move, s) => {
          if (s.phase !== "slot" || !s.project) return;
          for (const card of CUTS) {
            if (!canDeal(s, card.id)) continue;
            const dealt = deal(s, card.id);
            for (const c of eventChoices(dealt).filter((c) => c.enabled)) {
              const after = tryMove(dealt, { t: "choice", id: c.index });
              const picked = card.choices[c.index].outcomes.find(
                (o) => o.text.fr === after.eventResult?.text.fr,
              );
              if (!picked || !promisesCut(picked)) continue;
              // A day of work at least comes off.
              expect(s.project.mvpSize - after.project!.mvpSize, card.id).toBeGreaterThanOrEqual(1);
            }
          }
        });
      }),
      runs,
    );
  });

  // 2ca2597: an urgent card, clock running, landed on top of the evening.
  it("lets nothing urgent reach the founder at the apéro", () => {
    let evenings = 0;
    fc.assert(
      fc.property(player, (p) => {
        play(p, (_prev, _move, s) => {
          if (s.phase !== "slot" || !legalMoves(s).some((m) => m.t === "act" && m.id === "apero")) {
            return;
          }
          evenings++;
          const after = tryMove(s, { t: "act", id: "apero" });
          if (after.pendingEvent) {
            expect(eventCard(after.pendingEvent).urgent, after.pendingEvent).toBeUndefined();
          }
        });
      }),
      runs,
    );
    expect(evenings, "no run reached an apéro").toBeGreaterThan(20);
  });

  // 18b1e4d, 079181f: the night's guest and the words after outreach are drawn
  // from the seed, so the server's replay must land on the very same run.
  it("replays any run to the same state from its moves", () => {
    fc.assert(
      fc.property(player, (p) => {
        const played = play(p);
        expect(replay(p.seed, p.who, played.history)).toEqual(played);
        expect(decodeMoves(encodeMoves(played.history))).toEqual(played.history);
      }),
      { numRuns: 40 },
    );
  });

  // Found by the property above: rating the URSSAF bot 4 or 5 out of 5 made a
  // move the leaderboard could not read, so a win with it was refused.
  it("encodes every move the rules can ask for, on every card", () => {
    const widest = Math.max(...ALL_CARDS.map((e) => e.choices.length));
    const move: fc.Arbitrary<Move> = fc.oneof(
      fc.constantFrom(...ACTIONS).map((a): Move => ({ t: "act", id: a.id })),
      fc.constantFrom(...MEALS).map((m): Move => ({ t: "meal", id: m.id })),
      fc.constantFrom(...IDEAS).map((i): Move => ({ t: "idea", id: i.id })),
      fc.integer({ min: 0, max: widest - 1 }).map((id): Move => ({ t: "choice", id })),
      fc.constantFrom<Move>({ t: "miss" }, { t: "ok" }, { t: "share" }),
    );
    fc.assert(
      fc.property(fc.array(move, { maxLength: 200 }), (moves) => {
        expect(decodeMoves(encodeMoves(moves))).toEqual(moves);
      }),
      { numRuns: 300 },
    );
  });

  // 69754a2 (src/ui/cue.ts) leans on this: a day ends on its last slot, or
  // early when a pivot or a lost slot eats the rest of it.
  it("ends a day only once its slots are played, or something eats them", () => {
    fc.assert(
      fc.property(player, (p) => {
        play(p, (prev, move, next) => {
          if (move.t !== "act" || next.day === prev.day) return;
          const lastSlot = prev.slot + 1 >= slotsToday(prev);
          expect(lastSlot || move.id === "pivoter" || next.skipSlots > 0 || prev.skipSlots > 0).toBe(
            true,
          );
        });
      }),
      runs,
    );
  });
});
