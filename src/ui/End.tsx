"use client";

import { useEffect, useRef, useState } from "react";
import { character, mrrOf } from "@/game";
import { shuffle, stream } from "@/game/rng";
import type { GameState, L } from "@/game/types";
import { UI } from "@/i18n/strings";
import { submitScore, type Board, type BoardDay } from "@/lib/api";
import { seedFor } from "@/lib/seed";
import { KEBAB_LINK } from "@/lib/site";
import { postOnX, shareUrl, winPath } from "@/lib/share";
import { store } from "@/lib/storage";
import { track } from "@/lib/track";
import { dareResult, useDare } from "./dare";
import { FounderOffer } from "./founder";
import { useLang } from "./lang";
import { Leaderboard } from "./Leaderboard";
import { Portrait } from "./Portrait";

type Sent =
  | { status: "idle" }
  | { status: "sending" }
  | { status: "done"; rank: number; day: BoardDay; days: number; path: string; board: Board; pseudo: string }
  | { status: "error"; error: keyof typeof UI.errors };

export function End({
  state,
  attempts,
  onRetry,
  onHome,
}: {
  state: GameState;
  attempts: number;
  onRetry: () => void;
  onHome: () => void;
}) {
  const { t, euro, lang } = useLang();
  const outcome = state.outcome!;
  const won = outcome.result === "won";
  const who = character(state.character);
  const first = who.name.split(" ")[0];
  const [pseudo, setPseudo] = useState(() => store.pseudo());
  const [sent, setSent] = useState<Sent>({ status: "idle" });
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const canSubmit = won && sent.status !== "done";
  // A lost run cannot enter the board, but the player can see who is on it this week.
  const [today] = useState(() => seedFor(new Date()));
  // A dared run, on the challenger's day: who was faster.
  const offered = useDare();
  const dare = offered?.seed === state.seed ? offered : null;
  const versus = dare && dareResult(dare, won, outcome.day);
  const gap = dare ? Math.abs(dare.days - outcome.day) : 0;
  useEffect(() => {
    if (versus) track("Dare finished", { result: versus, founder: state.character });
  }, [versus, state.character]);

  // A modal dialog: the page behind is inert, focus moves inside, and it
  // goes back to the page when the dialog closes.
  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
    return () => el?.close();
  }, []);

  const title = won ? UI.wonTitle : outcome.reason === "cdi" ? UI.lostCdiTitle : UI.lostCashTitle;
  const sub = won
    ? UI.wonSub(outcome.day, first)
    : outcome.reason === "cdi"
      ? UI.lostCdiSub(outcome.day)
      : UI.lostCashSub(outcome.day);

  const stats: [L, number][] = [
    [UI.stats.kebabs, state.stats.kebabs],
    [UI.stats.pates, state.stats.pates],
    [UI.stats.welshs, state.stats.welshs],
    [UI.stats.posts, state.stats.posts],
    [UI.stats.launches, state.stats.launches],
    [UI.stats.pivots, state.stats.pivots],
    [UI.stats.freelance, state.stats.freelance],
    [UI.stats.aperos, state.stats.aperos],
    [UI.stats.lostDays, state.stats.lostDays],
  ];

  async function send(event: React.FormEvent) {
    event.preventDefault();
    const name = pseudo.trim();
    if (name.length < 2) {
      setSent({ status: "error", error: "pseudo" });
      input.current?.focus();
      return;
    }
    setSent({ status: "sending" });
    store.setPseudo(name);
    const result = await submitScore(state, name, attempts);
    if (result.ok) {
      setSent({
        status: "done",
        rank: result.rank,
        day: result.day,
        days: result.days,
        path: winPath(lang, state.seed, result.key, result.days),
        board: result.board,
        pseudo: name,
      });
    }
    else setSent({ status: "error", error: result.error });
  }

  // The post carries the rank once the score is on this week's board, and
  // the challenger's name when a dare was won, so the dare goes on.
  const shareText = !won
    ? UI.shareLost(outcome.day, first)
    : dare && versus === "beat"
      ? UI.shareBeat(dare.pseudo, gap, outcome.day, first)
      : sent.status === "done" && sent.day === "thisWeek"
        ? UI.shareRanked(sent.rank, outcome.day, first)
        : UI.shareWon(outcome.day, first);
  // A saved win is shared with its own address, and so its own picture: for
  // whoever opens it, a dare.
  const sharePath = sent.status === "done" ? sent.path : "";
  // Chef asks for the post another way each run: one deck per day and outcome.
  const calls = won ? UI.shareCalls.won : UI.shareCalls.lost;
  const shareCall = shuffle(calls, stream(state.seed, "share", outcome.result))[
    attempts % calls.length
  ];

  return (
    <dialog
      ref={dialog}
      className={won ? "card end end-won" : "card end end-lost"}
      aria-labelledby="end-title"
      onCancel={(event) => {
        // Escape leaves the finished run, like the last button does.
        event.preventDefault();
        onHome();
      }}
    >
      <>
        <div className="end-head">
          <Portrait who={state.character} className="portrait portrait-lg" />
          <div>
            <h1 id="end-title">{t(title)}</h1>
            <p>{t(sub)}</p>
            {!won && <p className="muted">{t(UI.bestMrr(euro(mrrOf(state))))}</p>}
            {dare && versus && (
              <p className={versus === "beat" ? "dare-verdict dare-beat" : "dare-verdict"}>
                {t(
                  versus === "beat"
                    ? UI.dareVerdict.beat(dare.pseudo, gap)
                    : versus === "tie"
                      ? UI.dareVerdict.tie(dare.pseudo, dare.days)
                      : versus === "behind"
                        ? UI.dareVerdict.behind(dare.pseudo, gap)
                        : UI.dareVerdict.lost(dare.pseudo, dare.days),
                )}
              </p>
            )}
          </div>
        </div>

        <dl className="end-stats">
          {stats
            .filter(([, value]) => value > 0)
            .map(([label, value]) => (
              <div key={label.en}>
                <dt>{t(label)}</dt>
                <dd>{value}</dd>
              </div>
            ))}
        </dl>

        {/* Right under the numbers, won or lost: the author's kebab. */}
        {KEBAB_LINK && (
          <aside className="invite end-kebab">
            <p>{t(won ? UI.kebabOffer : UI.kebabOfferLost)}</p>
            <a
              className="btn btn-small btn-kebab"
              href={`${KEBAB_LINK}?locale=${lang}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t(UI.kebabBuy)}
              <span className="sr-only"> {t(UI.newTab)}</span>
            </a>
          </aside>
        )}

        {/* Chef asks for the post as soon as the run ends: a win is when the
            player most wants to brag. Before the score is saved the post
            carries the days and the game's address; once it is saved, the
            rank and the win's own address, a dare for whoever opens it. */}
        <aside className="chef end-share">
          <Portrait who="chef" className="portrait portrait-md" />
          <p>
            <strong>Chef</strong> {t(shareCall)}
          </p>
          <ShareButtons
            text={t(shareText)}
            path={sharePath}
            outcome={outcome.result}
            primary={won && !canSubmit}
          />
        </aside>

        {won && sent.status !== "done" && (
          <form className="submit" onSubmit={send}>
            <label htmlFor="pseudo">{t(UI.yourPseudo)}</label>
            <p id="pseudo-hint" className="field-hint">
              {t(UI.pseudoHint)}
            </p>
            {/* The error sits right above the field it is about, where the eye already is. */}
            {sent.status === "error" && (
              <p id="pseudo-error" className="error" role="alert">
                {t(UI.errors[sent.error])}
              </p>
            )}
            <div className="submit-row">
              <input
                id="pseudo"
                ref={input}
                aria-invalid={sent.status === "error" && sent.error === "pseudo"}
                aria-describedby={
                  sent.status === "error" ? "pseudo-hint pseudo-error" : "pseudo-hint"
                }
                value={pseudo}
                onChange={(e) => setPseudo(e.target.value)}
                maxLength={16}
                autoComplete="nickname"
                spellCheck={false}
              />
              <button type="submit" className="btn btn-primary" disabled={sent.status === "sending"}>
                {t(sent.status === "sending" ? UI.submitting : UI.submit)}
              </button>
            </div>
          </form>
        )}

        {sent.status === "done" && (
          <>
            <p className="success">{t(UI.submitted(sent.rank, sent.day))}</p>
            <Leaderboard
              seed={state.seed}
              board={sent.board}
              day={sent.day}
              highlight={sent.pseudo}
            />
          </>
        )}

        {/* A lost run cannot enter the board, but sees who made it this week. */}
        {!won && (
          <section className="end-board" aria-labelledby="end-board-title">
            <h2 id="end-board-title">{t(UI.leaderboard)}</h2>
            <Leaderboard seed={today} />
          </section>
        )}


        {/* A win is when people most want to be in the game: the card they would get. */}
        {won && <FounderOffer name={sent.status === "done" ? sent.pseudo : pseudo} />}

        <div className="end-actions">
          {/* One filled button: playing again after a lost run. */}
          <button type="button" className={won ? "btn" : "btn btn-primary"} onClick={onRetry}>
            {t(UI.retry)}
          </button>
          <button type="button" className="btn" onClick={onHome}>
            {t(UI.home)}
          </button>
        </div>

      </>
    </dialog>
  );
}

/**
 * The post on X, and beside it the way to send the same words to one person:
 * the device's own share sheet (WhatsApp, Messages, LinkedIn…) where there is
 * one, else the words and the link copied, to paste anywhere.
 */
function ShareButtons({
  text,
  path,
  outcome,
  primary,
}: {
  text: string;
  path: string;
  outcome: string;
  /** After a saved win, the post is the one filled button. */
  primary: boolean;
}) {
  const { t } = useLang();
  const [sheet, setSheet] = useState(false);
  const [copied, setCopied] = useState(false);
  // Known only in the browser, after hydration.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSheet(typeof navigator.share === "function");
  }, []);

  async function send() {
    const url = shareUrl(path, "link");
    track("Shared", { channel: sheet ? "sheet" : "copy", outcome });
    if (sheet) {
      try {
        await navigator.share({ text, url });
      } catch {
        // Closed without sharing: nothing to do.
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${url}`);
      setCopied(true);
    } catch {
      // No clipboard either: the X button is still there.
    }
  }

  return (
    <div className="share-buttons">
      <a
        className={primary ? "btn btn-primary" : "btn"}
        href={postOnX(text, path)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => track("Shared", { channel: "x", outcome })}
      >
        {t(UI.share)}
        <span className="sr-only"> {t(UI.newTab)}</span>
      </a>
      <button type="button" className="btn" onClick={send}>
        {t(sheet ? UI.shareSend : UI.shareCopy)}
      </button>
      <p className="share-copied" role="status">
        {copied ? t(UI.shareCopied) : ""}
      </p>
    </div>
  );
}
