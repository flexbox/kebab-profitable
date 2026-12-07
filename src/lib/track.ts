import { track as send } from "@vercel/analytics";

/**
 * The steps of a first run, counted so we can see where new players stop:
 * a run started, an idea picked, a first launch, a first customer, the end.
 * Nothing that names the player is sent.
 */
export type Step =
  | "Run started"
  | "Idea picked"
  | "MVP shipped"
  | "First customer"
  | "Run ended"
  | "Tips hidden"
  /** A share button pressed: which channel, and what the run was. */
  | "Shared"
  /** A visit from a shared link: which channel it was sent on, and whether it was a dare. */
  | "Arrived from share"
  /** A dare's title screen shown to someone other than the challenger. */
  | "Dare opened"
  /** A dared run ended: beat, tie, behind or lost. */
  | "Dare finished"
  /** A guest's link under their advice, a referral that helps the game pay. */
  | "Guest link opened";

export function track(step: Step, props?: Record<string, string | number | boolean>) {
  try {
    send(step, props);
  } catch {
    // Analytics never stops the game.
  }
}
