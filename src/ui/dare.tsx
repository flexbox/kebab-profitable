"use client";

import { createContext, useContext } from "react";
import type { CharacterId } from "@/game/types";
import { seedFor } from "@/lib/seed";

/**
 * A dare: someone opened the link of a saved win. They play that win's day,
 * the same luck, and the end of their run says who was faster. Everything in
 * it comes from the board, read by the server, never from the link.
 */
export interface Dare {
  seed: string;
  /** The challenger's name key, to tell them apart from the one dared. */
  key: string;
  pseudo: string;
  character: CharacterId;
  days: number;
}

const DareContext = createContext<Dare | null>(null);

export const DareProvider = DareContext.Provider;

/** The dare this page carries, if any. */
export function useDare(): Dare | null {
  return useContext(DareContext);
}

/** How a dared run ended, against the challenger's days. */
export type DareResult = "beat" | "tie" | "behind" | "lost";

export function dareResult(dare: Dare, won: boolean, days: number): DareResult {
  if (!won) return "lost";
  return days < dare.days ? "beat" : days === dare.days ? "tie" : "behind";
}

/** The dare's day, as Chef says it: "19 novembre" or "19 November". */
export function dareDate(seed: string, lang: string): string {
  return new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-GB", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(`${seed}T12:00:00Z`));
}

/** Whether the board still takes scores for that day: today or yesterday, Paris time. */
export function dareRanked(seed: string, now: Date): boolean {
  return [now, new Date(now.getTime() - 86_400_000)].some((d) => seedFor(d) === seed);
}
