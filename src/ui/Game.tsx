"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { apply, createRun } from "@/game";
import type { CharacterId, GameState, Lang, Move } from "@/game/types";
import { pseudoKey } from "@/lib/pseudo";
import { seedFor } from "@/lib/seed";
import { isChannel } from "@/lib/share";
import { setMuted as setSoundMuted, sfx } from "@/lib/sound";
import { store } from "@/lib/storage";
import { track } from "@/lib/track";
import { cueOf } from "./cue";
import { DareProvider, type Dare } from "./dare";
import { Intro } from "./Intro";
import { LangProvider } from "./lang";
import { Play } from "./Play";
import { Select } from "./Select";
import { Title } from "./Title";

type View = "title" | "intro" | "select" | "play";

/** The current state and the one before it, so the screen can show what changed. */
export interface Turn {
  state: GameState;
  prev: GameState | null;
  n: number;
}

interface Boot {
  seed: string;
  saved: GameState | null;
  attempts: number;
  best: number | null;
}

function playSounds(turn: Turn) {
  const cue = cueOf(turn);
  if (cue) sfx[cue]();
}

const customers = (s: GameState | null) => s?.project?.customers ?? 0;

/**
 * The steps of the first-run funnel this move went through, if any. `seen`
 * holds what this run has already sent: after a pivot the customers start
 * again from zero, but the first one only comes once.
 */
function trackSteps({ state, prev }: Turn, seen: Set<string>) {
  if (!prev) return;
  const props = { founder: state.character, day: state.day };
  if (!prev.project && state.project && state.stats.pivots === 0) track("Idea picked", props);
  if (!prev.project?.launched && state.project?.launched && state.stats.launches === 1) {
    track("MVP shipped", props);
  }
  if (customers(prev) === 0 && customers(state) > 0 && !seen.has("customer")) {
    seen.add("customer");
    track("First customer", props);
  }
  if (!prev.outcome && state.outcome) {
    track("Run ended", { ...props, result: state.outcome.result });
  }
}

/**
 * A visit from a shared link: count the channel it was sent on, then tidy
 * the address so a reload or a copied link does not count it again.
 */
function arrivedFromShare(dared: boolean) {
  const url = new URL(window.location.href);
  const channel = url.searchParams.get("s");
  if (!isChannel(channel)) return;
  track("Arrived from share", { channel, dare: dared });
  url.searchParams.delete("s");
  window.history.replaceState(null, "", url);
}

function GameInner({ dare: offered }: { dare: Dare | null }) {
  const [boot, setBoot] = useState<Boot | null>(null);
  // The dare this page carries, once we know the visitor is not its challenger.
  const [dare, setDare] = useState<Dare | null>(null);
  // Whether the next run is the dare's day rather than today's.
  const [dared, setDared] = useState(false);
  const [view, setView] = useState<View>("title");
  const [turn, setTurn] = useState<Turn | null>(null);
  const [muted, setMuted] = useState(false);
  // Chef's first-run tips, decided when a run starts.
  const [tips, setTips] = useState(false);
  const tracked = useRef(new Set<string>());

  // Browser-only state (the date in Lille, the saved run) is read after hydration.
  useEffect(() => {
    const seed = seedFor(new Date());
    const isMuted = store.muted();
    setSoundMuted(isMuted);
    // Someone opening the link of their own win sees the game, not a dare.
    const own = !!offered && pseudoKey(store.pseudo()) === offered.key;
    const active = offered && !own ? offered : null;
    arrivedFromShare(!!active);
    if (active) track("Dare opened", { founder: active.character, days: active.days });
    /* eslint-disable react-hooks/set-state-in-effect */
    setDare(active);
    setMuted(isMuted);
    setBoot({
      seed,
      saved: store.run(),
      attempts: store.attempts(seed),
      best: store.best(seed),
    });
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [offered]);

  useEffect(() => {
    if (!turn) return;
    store.setRun(turn.state);
    if (turn.state.outcome?.result === "won") {
      store.setBest(turn.state.seed, turn.state.outcome.day);
    }
    playSounds(turn);
    trackSteps(turn, tracked.current);
    // A first customer: the tips have done their job. This run keeps them,
    // to mark the moment; the next one plays without.
    if (customers(turn.state) > 0) store.setTipsOff();
  }, [turn]);

  const play = useCallback((move: Move) => {
    setTurn((current) => {
      if (!current) return current;
      try {
        return { state: apply(current.state, move), prev: current.state, n: current.n + 1 };
      } catch {
        return current; // an illegal move is ignored
      }
    });
  }, []);

  const start = useCallback(
    (who: CharacterId) => {
      if (!boot) return;
      // A dare plays the challenger's day: the same ideas and the same luck.
      const seed = dared && dare ? dare.seed : seedFor(new Date());
      const attempts = store.addAttempt(seed);
      const coached = store.tips();
      setBoot({ seed, saved: null, attempts, best: store.best(seed) });
      setTips(coached);
      tracked.current = new Set();
      setTurn({ state: createRun(seed, who), prev: null, n: 0 });
      track("Run started", { founder: who, attempt: attempts, coached, dared: seed === dare?.seed });
      setView("play");
      sfx.pick();
    },
    [boot, dare, dared],
  );

  const resume = useCallback(() => {
    if (!boot?.saved) return;
    setTips(store.tips());
    tracked.current = new Set();
    setTurn({ state: boot.saved, prev: null, n: 0 });
    setView("play");
  }, [boot]);

  const toTitle = useCallback(() => {
    const seed = seedFor(new Date());
    const saved = store.run();
    setBoot({
      seed,
      saved: saved && !saved.outcome ? saved : null,
      attempts: store.attempts(seed),
      best: store.best(seed),
    });
    setTurn(null);
    setView("title");
  }, []);

  const quit = useCallback(() => {
    store.setRun(null);
    toTitle();
  }, [toTitle]);

  const toggleMute = useCallback(() => {
    setMuted((value) => {
      const next = !value;
      store.setMuted(next);
      setSoundMuted(next);
      return next;
    });
  }, []);

  const hideTips = useCallback(() => {
    store.setTipsOff();
    setTips(false);
    track("Tips hidden");
  }, []);

  const chrome = { muted, toggleMute };

  const playFrom = (asDare: boolean) => {
    setDared(asDare);
    setView("intro");
  };

  if (view === "play" && turn) {
    return (
      <DareProvider value={dare}>
        <Play
          turn={turn}
          play={play}
          onQuit={quit}
          onRetry={() => setView("select")}
          onHome={toTitle}
          attempts={store.attempts(turn.state.seed)}
          tips={tips}
          onHideTips={hideTips}
          {...chrome}
        />
      </DareProvider>
    );
  }
  // A new run opens on the intro; trying again after a run goes straight to the roster.
  if (view === "intro") {
    return <Intro onDone={() => setView("select")} {...chrome} />;
  }
  if (view === "select") {
    return <Select onPick={start} onBack={() => setView("title")} newcomer={store.tips()} {...chrome} />;
  }
  return (
    <Title
      seed={boot?.seed ?? null}
      attempts={boot?.attempts ?? 0}
      best={boot?.best ?? null}
      canResume={!!boot?.saved && !boot.saved.outcome}
      dare={dare}
      onPlay={() => playFrom(false)}
      onDare={() => playFrom(true)}
      onResume={resume}
      {...chrome}
    />
  );
}

/**
 * The game. On a shared win's page it carries that win, as a dare. `lang` is
 * set on a page whose address has a language (/en).
 */
export function Game({ dare = null, lang }: { dare?: Dare | null; lang?: Lang }) {
  return (
    <LangProvider lang={lang}>
      <GameInner dare={dare} />
    </LangProvider>
  );
}
