import { readFileSync } from "node:fs";
import path from "node:path";
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { FOUNDER_SEATS } from "@/lib/site";
import { seatsLeft } from "./founder";

describe("founder seats", () => {
  it("never shows more seats than there are, nor fewer than none", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 1000 }), fc.boolean(), (sold, selling) => {
        const { left, total } = seatsLeft(sold, selling);
        expect(total).toBe(FOUNDER_SEATS);
        expect(left).toBeGreaterThanOrEqual(0);
        expect(left).toBeLessThanOrEqual(total);
        expect(left).toBe(selling ? Math.max(0, total - sold) : 0);
      }),
    );
  });

  it("counts Patrick's card: nine of ten left after the first sale", () => {
    expect(seatsLeft(1, true)).toEqual({ left: 9, total: 10 });
  });

  it("stops Stripe at the number of seats the game shows", () => {
    const script = readFileSync(path.join(process.cwd(), "scripts/stripe-link.mjs"), "utf8");
    expect(script).toMatch(new RegExp(`seats: ${FOUNDER_SEATS},`));
  });
});
