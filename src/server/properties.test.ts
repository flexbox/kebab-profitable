/*
 * Property tests for bugs fixed in the leaderboard and the saved run, one per
 * fix, each naming its commit and checked to fail with the bug put back.
 */
import fc from "fast-check";
import { afterEach, describe, expect, it } from "vitest";
import type { GameState } from "@/game/types";
import { seedFor, weekOf } from "@/lib/seed";
import { store } from "@/lib/storage";
import { pseudoKey } from "./pseudo";
import { bestScore } from "./redis";
import { byRank, type ScoreEntry } from "./scores";
import { openSeeds } from "./submit";

const entry: fc.Arbitrary<ScoreEntry> = fc.record({
  seed: fc.constant("2026-12-10"),
  pseudo: fc.constant("someone"),
  character: fc.constant("karl" as const),
  days: fc.integer({ min: 1, max: 240 }),
  cash: fc.integer({ min: 0, max: 100_000 }),
  attempts: fc.integer({ min: 1, max: 999 }),
  at: fc.integer({ min: 1_700_000_000_000, max: 1_900_000_000_000 }),
});

/** Any moment from 2026 to 2035, to the minute: DST changes included. */
const moment = fc
  .integer({ min: Date.parse("2026-01-01T00:00:00Z") / 60_000, max: Date.parse("2035-12-31T00:00:00Z") / 60_000 })
  .map((m) => new Date(m * 60_000));

/** The last Sunday of March and of October, 01:00 UTC: when Paris changes its clocks. */
const CLOCK_CHANGES = Array.from({ length: 10 }, (_, i) => 2026 + i).flatMap((year) =>
  [2, 9].map((month) => {
    const last = new Date(Date.UTC(year, month + 1, 0, 1));
    return last.getTime() - last.getUTCDay() * 86_400_000;
  }),
);

/** Any moment, or one within two days of a clock change, where a day is 23 or 25 hours. */
const tricky = fc.oneof(
  moment,
  fc
    .tuple(fc.constantFrom(...CLOCK_CHANGES), fc.integer({ min: -48 * 60, max: 48 * 60 }))
    .map(([change, minutes]) => new Date(change + minutes * 60_000)),
);

/** The calendar day before a seed. */
function dayBefore(seed: string): string {
  return new Date(Date.parse(`${seed}T12:00:00Z`) - 86_400_000).toISOString().slice(0, 10);
}

describe("properties of the leaderboard", () => {
  // 298804c: ties on days are broken by cash, then by the earlier score, and
  // attempts (reported by the browser) no longer count.
  it("ranks by fewer days, then more cash, then the earlier score, and nothing else", () => {
    fc.assert(
      fc.property(entry, entry, (a, b) => {
        const order = Math.sign(byRank(a, b));
        expect(Math.sign(byRank(b, a))).toBe(-order || 0);
        const expected =
          a.days !== b.days
            ? Math.sign(a.days - b.days)
            : a.cash !== b.cash
              ? Math.sign(b.cash - a.cash)
              : Math.sign(a.at - b.at);
        expect(order).toBe(expected);
        expect(byRank({ ...a, attempts: b.attempts + 7 }, b)).toBe(byRank(a, b));
      }),
      { numRuns: 1000 },
    );
  });

  it("sorts the hosted all-time board the way it ranks", () => {
    fc.assert(
      fc.property(entry, entry, (a, b) => {
        // The hosted board keeps one number per player; equal numbers fall back on the time.
        if (a.days === b.days && a.cash === b.cash) return;
        expect(Math.sign(bestScore(a) - bestScore(b))).toBe(Math.sign(byRank(a, b)));
        expect(Number.isSafeInteger(bestScore(a))).toBe(true);
      }),
      { numRuns: 1000 },
    );
  });

  // 298804c: the player's own row is theirs whatever the spelling it was saved under.
  it("knows a player by name whatever the case, the accents or the spaces", () => {
    const name = fc.stringMatching(/^[A-Za-z0-9]{2,12}$/);
    fc.assert(
      fc.property(name, (n) => {
        const key = pseudoKey(n);
        expect(pseudoKey(n.toUpperCase())).toBe(key);
        expect(pseudoKey(n.toLowerCase())).toBe(key);
        expect(pseudoKey(` ${n.split("").join(" ")} `)).toBe(key);
        expect(pseudoKey(n.replace(/e/g, "é").replace(/a/g, "à"))).toBe(key);
      }),
      { numRuns: 500 },
    );
  });

  // 151edf2: the board keeps each player's best run from Monday to Sunday,
  // and Sunday's run finished after midnight goes to last week's board.
  it("puts every day in one week, Monday to Sunday", () => {
    const seed = tricky.map(seedFor);
    fc.assert(
      fc.property(seed, (day) => {
        const week = weekOf(day);
        expect(week).toHaveLength(7);
        expect(week).toContain(day);
        expect(new Date(`${week[0]}T12:00:00Z`).getUTCDay()).toBe(1);
        for (let i = 1; i < 7; i++) expect(dayBefore(week[i])).toBe(week[i - 1]);
        for (const other of week) expect(weekOf(other)).toEqual(week);
      }),
      { numRuns: 500 },
    );
  });

  it("takes scores from today and yesterday, Paris time, whatever the clocks do", () => {
    fc.assert(
      fc.property(tricky, (now) => {
        const [today, yesterday] = openSeeds(now);
        expect(today).toBe(seedFor(now));
        expect(yesterday).toBe(dayBefore(today));
      }),
      { numRuns: 2000 },
    );
  });
});

// ---------------------------------------------------------------------------

describe("properties of the saved run", () => {
  const saved = new Map<string, string>();
  const g = globalThis as { window?: unknown };
  g.window = {
    localStorage: {
      getItem: (k: string) => saved.get(k) ?? null,
      setItem: (k: string, v: string) => void saved.set(k, v),
      removeItem: (k: string) => void saved.delete(k),
    },
  };
  afterEach(() => saved.clear());

  // edca890, 3b82471, 921c3ad: a run saved under older rules cannot be
  // replayed on submit, so it is dropped instead of failing there.
  it("only resumes a run saved under today's rules, and never chokes on what it finds", () => {
    const junk = fc.oneof(
      fc.string(),
      fc.json(),
      fc
        .record({ v: fc.oneof(fc.integer(), fc.string()), history: fc.anything() })
        .map((o) => JSON.stringify(o)),
    );
    fc.assert(
      fc.property(junk, (raw) => {
        saved.set("kp.run", raw);
        const run: GameState | null = store.run();
        if (run !== null) {
          expect(run.v).toBe(4);
          expect(Array.isArray(run.history)).toBe(true);
        }
      }),
      { numRuns: 500 },
    );
  });
});
