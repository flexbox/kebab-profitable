import { readFileSync } from "node:fs";
import path from "node:path";
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { FOUNDER_SEATS, FOUNDER_SOLD, seatsLeft } from "./site";

describe("founder seats", () => {
  it("never shows more seats than there are, nor fewer than none", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 1000 }), (sold) => {
        const { left, total } = seatsLeft(sold);
        expect(total).toBe(FOUNDER_SEATS);
        expect(left).toBeGreaterThanOrEqual(0);
        expect(left).toBeLessThanOrEqual(total);
        expect(left).toBe(Math.max(0, total - sold));
      }),
    );
  });

  it("shows the cards sold so far: seven of ten left after three", () => {
    expect(seatsLeft(FOUNDER_SOLD)).toEqual({ left: FOUNDER_SEATS - FOUNDER_SOLD, total: FOUNDER_SEATS });
    expect(seatsLeft(3)).toEqual({ left: 7, total: 10 });
  });

  it("stops Stripe at the number of seats the game shows", () => {
    const script = readFileSync(path.join(process.cwd(), "scripts/stripe-link.mjs"), "utf8");
    expect(script).toMatch(new RegExp(`seats: ${FOUNDER_SEATS},`));
  });
});
