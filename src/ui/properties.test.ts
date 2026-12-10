/*
 * Property tests for bugs fixed in the interface, one per fix, each naming its
 * commit and checked to fail with the bug put back. See also
 * src/game/properties.test.ts for the rules.
 */
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { CHARACTER_IDS, slotsToday } from "@/game";
import { player, play } from "@/game/sim/fuzz";
import { UI } from "@/i18n/strings";
import { memberSeats } from "./bar-pixels";
import { cueOf } from "./cue";
import { dareDate } from "./dare";

/** A day's seed between 2026 and 2035. */
const seed = fc
  .date({ min: new Date("2026-01-01T00:00:00Z"), max: new Date("2035-12-31T00:00:00Z"), noInvalidDate: true })
  .map((d) => d.toISOString().slice(0, 10));

describe("properties of the interface", () => {
  // 69754a2: the night sound played whenever the day changed, so a pivot,
  // which drops the rest of the day, sounded like going to bed.
  it("plays the night sound only when the founder goes to bed", () => {
    let nights = 0;
    fc.assert(
      fc.property(player, (p) => {
        play(p, (prev, move, state) => {
          const cue = cueOf({ state, prev, n: 1 });
          if (cue === "night") {
            nights++;
            expect(move.t === "act" && move.id === "pivoter", "a pivot is not bedtime").toBe(false);
            expect(move.t, "picking an idea is not bedtime").not.toBe("idea");
          }
          // An evening's work, nothing else going on: that is bedtime.
          const quiet =
            move.t === "act" &&
            move.id !== "pivoter" &&
            prev.slot + 1 >= slotsToday(prev) &&
            state.day === prev.day + 1 &&
            state.phase === "slot" &&
            !state.pendingEvent &&
            !state.outcome &&
            state.history.length === prev.history.length + 1;
          if (quiet && (state.project?.customers ?? 0) === (prev.project?.customers ?? 0)) {
            expect(cue).toBe("night");
          }
        });
      }),
      { numRuns: 60 },
    );
    expect(nights, "no run went to bed").toBeGreaterThan(100);
  });

  // 6d77dca: Chef dated the dare "19 nov.", and the sentence's own full stop
  // made it "19 nov..".
  it("never writes two full stops into a dare's date", () => {
    fc.assert(
      fc.property(seed, fc.constantFrom("fr", "en") , (day, lang: "fr" | "en") => {
        const line = UI.dareCall("flexbox", 40, "Karl", dareDate(day, lang))[lang];
        expect(line).not.toMatch(/\.\./);
      }),
      { numRuns: 400 },
    );
  });

  // 80338c7: with a sixth founder on the roster, one of the five other
  // members had no seat at the apéro.
  it("keeps a seat at every venue for every member who is not the founder", () => {
    const others = CHARACTER_IDS.length - 1;
    for (const venue of ["charlatan", "triplex"] as const) {
      const seats = memberSeats(venue);
      for (let i = 0; i < others; i++) expect(seats, `${venue}: member ${i}`).toContain(i);
      expect(new Set(seats).size, `${venue}: a member seated twice`).toBe(seats.length);
    }
  });
});
