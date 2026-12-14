/**
 * The numbers behind the article "Post or code?": the expert player against
 * copies of itself with one habit changed, plus the two other scripted
 * players for scale. Writes src/content/experiments.json, which the article
 * reads, so every figure on the page comes from the rules engine.
 *
 *   bun run experiments         400 seeds per founder (2,400 runs a line)
 */
import { writeFileSync } from "node:fs";
import { CHARACTER_IDS } from "../data/characters";
import { createRun, mrrOf, step } from "../engine";
import { rand } from "../rng";
import type { GameState, Move } from "../types";
import { BOTS } from "./bots";

const SEEDS = Number(process.argv[2] ?? 400);
const MAX_DAYS = 240;
/** The day the article looks at mid-run: about three quarters of a good run. */
const CHECK_DAY = 30;

type Bot = (s: GameState) => Move;

/** The expert, but each post becomes a coding slot with this chance. */
const postsLess = (share: number): Bot => (s) => {
  const m = BOTS.expert(s);
  const swap = m.t === "act" && m.id === "poster" &&
    rand(s.seed, "experiment", s.history.length) < share;
  return swap ? { t: "act", id: "coder" } : m;
};

/** The expert, but once the product is out it posts instead of coding. */
const neverCodesAfterLaunch: Bot = (s) => {
  const m = BOTS.expert(s);
  return m.t === "act" && m.id === "coder" && s.project?.launched ? { t: "act", id: "poster" } : m;
};

/** The expert, but it never drops an idea: it keeps posting about it. */
const neverPivots: Bot = (s) => {
  const m = BOTS.expert(s);
  return m.t === "act" && m.id === "pivoter" ? { t: "act", id: "poster" } : m;
};

const median = (v: number[]) =>
  v.length ? v.slice().sort((a, b) => a - b)[Math.floor(v.length / 2)] : null;
const pct = (n: number, of: number) => Math.round((100 * n) / of);

function measure(bot: Bot) {
  let wins = 0, broke = 0, n = 0, posts = 0, codes = 0;
  const winDays: number[] = [], audience: number[] = [], mrr: number[] = [];
  for (const who of CHARACTER_IDS) {
    for (let i = 0; i < SEEDS; i++) {
      const s = createRun(`sim-${i}`, who);
      let seen = false;
      while (!s.outcome && s.day <= MAX_DAYS) {
        const m = bot(s);
        if (m.t === "act" && m.id === "poster") posts++;
        if (m.t === "act" && m.id === "coder") codes++;
        step(s, m);
        if (!seen && s.day >= CHECK_DAY) {
          seen = true;
          audience.push(s.audience);
          mrr.push(Math.round(mrrOf(s)));
        }
      }
      // A run that ends before the check day is measured where it stopped.
      if (!seen) { audience.push(s.audience); mrr.push(Math.round(mrrOf(s))); }
      n++;
      if (s.outcome?.result === "won") { wins++; winDays.push(s.outcome.day); }
      else if (s.outcome?.reason === "cash") broke++;
    }
  }
  return {
    runs: n,
    win: pct(wins, n),
    broke: pct(broke, n),
    medianWinDay: median(winDays),
    audienceDay30: median(audience),
    mrrDay30: median(mrr),
    postShare: pct(posts, posts + codes),
  };
}

const t0 = Date.now();
const lines = {
  expert: measure(BOTS.expert),
  posts75: measure(postsLess(0.25)),
  posts50: measure(postsLess(0.5)),
  posts25: measure(postsLess(0.75)),
  neverPosts: measure(postsLess(1)),
  neverCodesAfterLaunch: measure(neverCodesAfterLaunch),
  neverPivots: measure(neverPivots),
  newcomer: measure(BOTS.newcomer),
  random: measure(BOTS.random),
};
const out = {
  measured: new Date().toISOString().slice(0, 10),
  founders: CHARACTER_IDS.length,
  seedsPerFounder: SEEDS,
  maxDays: MAX_DAYS,
  checkDay: CHECK_DAY,
  lines,
};
writeFileSync("src/content/experiments.json", JSON.stringify(out, null, 2) + "\n");
for (const [k, v] of Object.entries(lines)) console.log(k.padEnd(22), JSON.stringify(v));
console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s`);
