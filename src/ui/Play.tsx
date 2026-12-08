"use client";

import {
  createContext,
  use,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import {
  ACTIONS,
  B,
  MEALS,
  aperoVenue,
  character,
  churnRate,
  dateOf,
  daysToApero,
  efficiencyNow,
  eventCard,
  shownChoices,
  guest,
  idea,
  isLive,
  legalActions,
  mrrOf,
  potentialOf,
  slotsToday,
} from "@/game";
import type { ActionId, GameState, L, Move } from "@/game/types";
import { monthName } from "@/i18n/format";
import { UI } from "@/i18n/strings";
import { postOnX } from "@/lib/share";
import { sfx } from "@/lib/sound";
import { track } from "@/lib/track";
import { Brand, Controls, GiveUp, type ChromeProps } from "./Chrome";
import { roadmap, suggestAction, suggestIdea } from "./coach";
import { cueOf } from "./cue";
import { End } from "./End";
import type { Turn } from "./Game";
import { useLang } from "./lang";
import { Guest, Portrait } from "./Portrait";
import { Room } from "./Room";

// ---------------------------------------------------------------------------
// Gauges
// ---------------------------------------------------------------------------

function Delta({ value, format }: { value: number; format?: (n: number) => string }) {
  if (!value) return null;
  const text = (value > 0 ? "+" : "−") + (format ? format(Math.abs(value)) : Math.abs(value));
  return <span className={value > 0 ? "delta delta-up" : "delta delta-down"}>{text}</span>;
}

function Gauge({
  label,
  value,
  delta,
  tone,
  turn,
}: {
  label: string;
  value: number;
  delta: number;
  tone: "faim" | "energie" | "moral";
  turn: number;
}) {
  const { t } = useLang();
  const level = value <= 0 ? "empty" : value < 25 ? "low" : "ok";
  return (
    <div className={`gauge gauge-${tone} gauge-${level}`}>
      <div className="gauge-head">
        <span className="gauge-label">
          {label}
          {level !== "ok" && (
            <span className="tag-low">{t(level === "empty" ? UI.empty : UI.low)}</span>
          )}
        </span>
        <span className="gauge-value">
          {Math.round(value)}
          <Delta key={turn} value={Math.round(delta)} />
        </span>
      </div>
      <div
        className="meter"
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(value)}
      >
        <div className="meter-fill" style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
      </div>
    </div>
  );
}

/** Rolls the shown number from where it was to where it is now. */
function useCountTo(target: number, ms = 700) {
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = from.current;
    if (start === target) return;
    const dur = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : ms;
    const t0 = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const k = dur ? Math.min(1, (now - t0) / dur) : 1;
      const eased = 1 - Math.pow(1 - k, 3);
      const v = start + (target - start) * eased;
      from.current = v;
      setShown(v);
      if (k < 1) raf = requestAnimationFrame(step);
      else from.current = target;
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return Math.round(shown);
}

function Stat({
  label,
  value,
  delta,
  turn,
  format,
  warn,
  kind,
}: {
  label: string;
  value: number;
  delta: number;
  turn: number;
  format?: (n: number) => string;
  warn?: boolean;
  /** Recurring revenue is shown as the green number. */
  kind?: "mrr";
}) {
  const { t } = useLang();
  const classes = ["stat", warn && "stat-warn", kind && `stat-${kind}`].filter(Boolean);
  const shown = useCountTo(value);
  const moved = Math.round(delta) !== 0;
  return (
    <div className={classes.join(" ")}>
      <span className="stat-label">
        {label}
        {warn && <span className="tag-low">{t(UI.low)}</span>}
      </span>
      <span className="stat-value">
        <span key={moved ? `num-${turn}` : "num"} className={moved ? "stat-num stat-bounce" : "stat-num"}>
          {format ? format(shown) : shown}
        </span>
        <Delta key={`delta-${turn}`} value={Math.round(delta)} format={format} />
      </span>
    </div>
  );
}

function Gauges({ turn }: { turn: Turn }) {
  const { t, euro } = useLang();
  const s = turn.state;
  const p = turn.prev ?? s;
  const eff = Math.round(efficiencyNow(s) * 100);
  const why: L[] = [];
  if (s.faim <= 0) why.push(UI.effWhy.faim);
  if (s.energie < 50) why.push(UI.effWhy.energie);
  if (s.moral < 40) why.push(UI.effWhy.moral);
  if (s.slot === 1 && s.mealToday === "welsh") why.push(UI.effWhy.welsh);

  return (
    <section className="card gauges" aria-label="Gauges">
      <div className="gauge-row">
        <Gauge label={t(UI.faim)} value={s.faim} delta={s.faim - p.faim} tone="faim" turn={turn.n} />
        <Gauge
          label={t(UI.energie)}
          value={s.energie}
          delta={s.energie - p.energie}
          tone="energie"
          turn={turn.n}
        />
        <Gauge label={t(UI.moral)} value={s.moral} delta={s.moral - p.moral} tone="moral" turn={turn.n} />
      </div>
      <div className="stat-row">
        <Stat
          label={t(UI.cash)}
          value={Math.round(s.cash)}
          delta={s.cash - p.cash}
          turn={turn.n}
          format={(n) => euro(n)}
          warn={s.cash < 300}
        />
        <Stat
          label={t(UI.audience)}
          value={s.audience}
          delta={s.audience - p.audience}
          turn={turn.n}
        />
        <Stat
          label={t(UI.mrr)}
          value={Math.round(mrrOf(s))}
          delta={mrrOf(s) - mrrOf(p)}
          turn={turn.n}
          format={(n) => euro(n)}
          kind="mrr"
        />
      </div>
      {eff < 100 && (
        <p className="eff">
          {t(UI.efficiency(eff))} ({why.map((w) => t(w)).join(", ")})
        </p>
      )}
    </section>
  );
}

// ---------------------------------------------------------------------------
// Project
// ---------------------------------------------------------------------------

function Pips({ level }: { level: number }) {
  return (
    <span className="pips" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} className={i <= level ? `pip pip-on pip-${level}` : "pip"} />
      ))}
    </span>
  );
}

function ProjectCard({ state }: { state: GameState }) {
  const { t, euro } = useLang();
  const p = state.project;
  const mrr = mrrOf(state);
  const goal = Math.min(100, (mrr / B.kebabMrr) * 100);

  return (
    <section className="card project">
      <div className="goal">
        <div className="goal-head">
          <span>{t(UI.goal)}</span>
          <strong>
            {euro(mrr)} / {euro(B.kebabMrr)}
          </strong>
        </div>
        <div className="meter meter-goal" role="meter" aria-label={t(UI.goal)} aria-valuemin={0} aria-valuemax={B.kebabMrr} aria-valuenow={mrr}>
          <div className="meter-fill" style={{ width: `${goal}%` }} />
        </div>
      </div>

      {!p ? (
        <p className="muted">{t(UI.noProject)}</p>
      ) : (
        <>
          <h2 className="project-name">{t(idea(p.ideaId).name)}</h2>
          {!p.launched ? (
            <>
              <div className="goal-head">
                <span>{t(UI.mvp)}</span>
                <strong>
                  {p.built >= p.mvpSize
                    ? t(UI.readyToShip)
                    : `${Math.min(99, Math.floor((p.built / p.mvpSize) * 100))} %`}
                </strong>
              </div>
              <div
                className={`super${p.built >= p.mvpSize ? " super-max" : ""}`}
                role="meter"
                aria-label={t(UI.mvp)}
                aria-valuemin={0}
                aria-valuemax={p.mvpSize}
                aria-valuenow={Math.min(p.built, p.mvpSize)}
              >
                <div
                  className="super-fill"
                  style={{ width: `${Math.min(100, (p.built / p.mvpSize) * 100)}%` }}
                />
              </div>
            </>
          ) : (
            <>
              <div className="goal-head">
                <span>{t(UI.quality)}</span>
                <strong>{p.quality} / 100</strong>
              </div>
              <div
                className="super super-quality"
                role="meter"
                aria-label={t(UI.quality)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={p.quality}
              >
                <div className="super-fill" style={{ width: `${Math.min(100, p.quality)}%` }} />
              </div>
            </>
          )}
          <dl className="facts">
            <div>
              <dt>{t(UI.customers)}</dt>
              <dd>{p.customers}</dd>
            </div>
            <div>
              <dt>{t(UI.price)}</dt>
              <dd>
                {euro(p.price)}
                {t(UI.perMonth)}
              </dd>
            </div>
            <div>
              <dt>{t(UI.potential)}</dt>
              <dd>
                {p.potentialKnown ? (
                  <>
                    <Pips level={potentialOf(state.seed, p.ideaId)} />{" "}
                    {t(UI.potentials[potentialOf(state.seed, p.ideaId)])}
                  </>
                ) : (
                  "?"
                )}
              </dd>
            </div>
          </dl>
          {p.launched && !isLive(p) && <p className="note">{t(UI.awaiting)}</p>}
          {isLive(p) && (
            <p className="note">
              {t(UI.churn(Math.round(churnRate(state) * 100)))}
              {p.built >= B.updateMin && <> · {t(UI.updateReady)}</>}
            </p>
          )}
        </>
      )}
    </section>
  );
}

// ---------------------------------------------------------------------------
// Chef's first-run tips
// ---------------------------------------------------------------------------

/** Pointed at by Chef: an outline and a word, so colour is not the only sign. */
function PickBadge() {
  const { t } = useLang();
  return <span className="badge badge-pick">{t(UI.coach.pick)}</span>;
}

/**
 * The road to a first customer, on a first run. It opens one step in (you
 * have quit the day job), names the step you are on, and says Chef's tip for
 * it. It stays to mark the first customer, then the next run plays without.
 */
function Roadmap({ state, onHide }: { state: GameState; onHide: () => void }) {
  const { t } = useLang();
  const { steps, tip, reached } = roadmap(state);
  const now = steps.findIndex((x) => !x.done);
  const done = steps.filter((x) => x.done).length;
  return (
    <section className={reached ? "card roadmap roadmap-reached" : "card roadmap"}>
      <div className="roadmap-head">
        <h2>{t(reached ? UI.coach.reachedTitle : UI.coach.title)}</h2>
        <span className="roadmap-count">
          {done}/{steps.length}
        </span>
      </div>
      <ol className="roadmap-steps">
        {steps.map((step, i) => (
          <li
            key={i}
            className={step.done ? "step step-done" : i === now ? "step step-now" : "step"}
            aria-current={i === now ? "step" : undefined}
          >
            {t(step.label)}
            {step.progress !== undefined && step.progress > 0 && (
              <> · {Math.min(99, Math.floor(step.progress * 100))} %</>
            )}
          </li>
        ))}
      </ol>
      <p className="roadmap-tip">
        <strong>Chef</strong> {t(tip)}
      </p>
      <button type="button" className="btn btn-small roadmap-hide" onClick={onHide}>
        {t(UI.coach.hide)}
      </button>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Panels: what the player is asked right now
// ---------------------------------------------------------------------------

function IdeaPanel({
  state,
  play,
  tips,
}: {
  state: GameState;
  play: (m: Move) => void;
  tips: boolean;
}) {
  const { t, euro } = useLang();
  const who = character(state.character);
  const pick = tips ? suggestIdea(state) : null;
  return (
    <div className="panel-body">
      <h2 className="ask">{t(UI.askIdea)}</h2>
      <p className="muted">{t(UI.askIdeaSub)}</p>
      <div className="ideas">
        {state.offer.map((id, i) => {
          const def = idea(id);
          const price = Math.round(def.price * (who.mods.priceMult ?? 1));
          const slots = Math.ceil(def.mvp / (B.coderPoints * (who.mods.coderMult ?? 1)));
          const potential = potentialOf(state.seed, id);
          return (
            <button
              key={id}
              type="button"
              className={id === pick ? "choice idea choice-pick" : "choice idea"}
              onClick={() => play({ t: "idea", id })}
            >
              <span className="key">{i + 1}</span>
              <span className="choice-title">{t(def.name)}</span>
              {id === pick && <PickBadge />}
              {def.owner === state.character && <span className="badge badge-you">{t(UI.yours)}</span>}
              <span className="choice-desc">{t(def.pitch)}</span>
              <span className="idea-facts">
                <span>
                  {euro(price)}
                  {t(UI.perMonth)}
                </span>
                <span>{t(UI.ideaNeed(Math.ceil(B.kebabMrr / price)))}</span>
                <span>{t(UI.ideaMvp(slots))}</span>
              </span>
              <span className="idea-tags">
                {def.tags.map((tag) => (
                  <span key={tag} className="badge">
                    {t(UI.tags[tag])}
                  </span>
                ))}
                {who.mods.seesHidden && (
                  <span className="badge badge-math">
                    <Pips level={potential} /> {t(UI.potentials[potential])}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SlotPanel({
  state,
  play,
  onPreview,
  tips,
}: {
  state: GameState;
  play: (m: Move) => void;
  onPreview: (id: ActionId | null) => void;
  tips: boolean;
}) {
  const { t } = useLang();
  const options = legalActions(state);
  const pick = tips ? suggestAction(state) : null;
  return (
    <div className="panel-body">
      <h2 className="ask">{t(UI.askSlot[Math.min(3, state.slot)])}</h2>
      <div className="actions">
        {ACTIONS.map((def) => {
          const option = options.find((o) => o.id === def.id)!;
          return (
            <button
              key={def.id}
              type="button"
              className={`choice action action-${def.id}${def.id === pick ? " choice-pick" : ""}`}
              disabled={!option.enabled}
              onClick={() => {
                onPreview(null);
                play({ t: "act", id: def.id });
              }}
              onMouseEnter={() => option.enabled && onPreview(def.id)}
              onMouseLeave={() => onPreview(null)}
              onFocus={() => option.enabled && onPreview(def.id)}
              onBlur={() => onPreview(null)}
            >
              <span className="key">{def.key}</span>
              <span className="choice-title">{t(def.name)}</span>
              {def.id === pick && <PickBadge />}
              <span className="choice-desc">
                {!option.enabled && option.reason ? t(option.reason) : t(def.desc)}
              </span>
            </button>
          );
        })}
      </div>
      <p className="muted hint">{t(UI.keyHint)}</p>
    </div>
  );
}

function MealPanel({
  state,
  play,
  onFasting,
}: {
  state: GameState;
  play: (m: Move) => void;
  /** Pointing at "skip lunch": the room shows you not eating. */
  onFasting: (fasting: boolean) => void;
}) {
  const { t, euro } = useLang();
  return (
    <div className="panel-body">
      <h2 className="ask">{t(UI.askMeal)}</h2>
      <div className="meals">
        {MEALS.map((def, i) => (
          <button
            key={def.id}
            type="button"
            className={`choice meal meal-${def.id}`}
            disabled={state.cash < def.price}
            onClick={() => {
              onFasting(false);
              play({ t: "meal", id: def.id });
            }}
            onMouseEnter={() => onFasting(def.id === "skip")}
            onMouseLeave={() => onFasting(false)}
            onFocus={() => onFasting(def.id === "skip")}
            onBlur={() => onFasting(false)}
          >
            <span className="key">{i + 1}</span>
            <span className="choice-title">{t(def.name)}</span>
            <span className="price">{def.price === 0 ? "0 €" : euro(def.price)}</span>
            <span className="choice-desc">{t(def.desc)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** How long a card ignores input after it lands, in milliseconds. */
const ARMING = 600;

/** True while a question is asked over the game, like "Give up?": the clock waits. */
const Paused = createContext(false);

/**
 * The clock on an urgent card. It only runs while the page is in view: a
 * hidden tab, an open dialog or a sleeping laptop does not eat the time.
 */
function Countdown({ seconds, onExpire }: { seconds: number; onExpire: () => void }) {
  const { t } = useLang();
  const paused = use(Paused);
  const pausedRef = useRef(paused);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);
  const total = seconds * 1000;
  const [left, setLeft] = useState(total);

  useEffect(() => {
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const elapsed = Math.min(now - last, 250);
      last = now;
      if (!document.hidden && !pausedRef.current) setLeft((ms) => Math.max(0, ms - elapsed));
    }, 100);
    return () => window.clearInterval(id);
  }, []);

  const secs = Math.ceil(left / 1000);
  useEffect(() => {
    if (left <= 0) onExpire();
  }, [left, onExpire]);
  useEffect(() => {
    if (secs > 0 && secs <= 3) sfx.tick();
  }, [secs]);

  // The bar drains smoothly, or one step a second when motion is reduced.
  const style = { "--left": left / total, "--left-step": secs / seconds } as React.CSSProperties;
  return (
    <div className={secs <= 3 ? "clock clock-last" : "clock"} role="timer" aria-label={t(UI.timeLeft)}>
      <div className="clock-track" aria-hidden="true">
        <div className="clock-fill" style={style} />
      </div>
      <span className="clock-count">{t(UI.seconds(secs))}</span>
    </div>
  );
}

function EventPanel({
  state,
  play,
  armed,
}: {
  state: GameState;
  play: (m: Move) => void;
  /** False for a moment after the card lands, so no stray click answers it. */
  armed: boolean;
}) {
  const { t } = useLang();
  const ev = eventCard(state.pendingEvent!);
  const seesOdds = !!character(state.character).mods.seesHidden;
  const onExpire = useCallback(() => play({ t: "miss" }), [play]);
  return (
    <div className={`panel-body event event-${ev.kind}`}>
      <p className="event-kind">
        <span className={`badge badge-${ev.kind}`}>{t(UI.kinds[ev.kind])}</span>
      </p>
      {ev.who && <Guest id={ev.who} />}
      {ev.urgent && (
        <>
          <Countdown seconds={ev.urgent.seconds} onExpire={onExpire} />
          <p className="sr-only" role="alert">
            {t(UI.urgentAlert(ev.urgent.seconds))}
          </p>
        </>
      )}
      <h2 className="ask">{t(ev.title)}</h2>
      <p className="event-text">{t(ev.text)}</p>
      <div className="event-choices">
        {shownChoices(state).map((choice, place) => (
          <button
            key={choice.index}
            type="button"
            className="choice"
            disabled={!choice.enabled}
            onClick={() => armed && play({ t: "choice", id: choice.index })}
          >
            <span className="key">{place + 1}</span>
            <span className="choice-title">{t(choice.label)}</span>
            {seesOdds && choice.odds.length > 1 && (
              <span className="odds">
                {choice.odds.map((o, i) => (
                  <span key={i} className={`odd tone-${o.tone}`}>
                    <span className="sr-only">{t(UI.oddsTone[o.tone])}, </span>
                    {t(UI.odds(Math.round(o.p * 100)))}
                  </span>
                ))}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

function ResultPanel({
  state,
  onContinue,
  thankLink,
}: {
  state: GameState;
  onContinue: () => void;
  /** The link that thanks a guest on X: the keyboard follows it too. */
  thankLink: RefObject<HTMLAnchorElement | null>;
}) {
  const { t } = useLang();
  const result = state.eventResult!;
  const ev = eventCard(result.id);
  const who = ev.who ? guest(ev.who) : null;
  return (
    <div className={`panel-body event event-${ev.kind}`}>
      <p className="event-kind">
        <span className={`badge badge-${ev.kind}`}>{t(UI.kinds[ev.kind])}</span>
        {result.missed ? (
          <span className="badge tone-bad">{t(UI.tooLate)}</span>
        ) : (
          result.tone !== "neutral" && (
            <span className={`badge tone-${result.tone}`}>{t(UI.tones[result.tone])}</span>
          )
        )}
      </p>
      {ev.who && <Guest id={ev.who} />}
      <h2 className="ask">{t(ev.title)}</h2>
      <p className="event-text">{t(result.text)}</p>
      {/* A cameo ends on one thing to do outside the game: words only, so they
          keep the full width. The post that thanks the guest for it sits with
          the other button, where the month's report has its own. */}
      {who && (
        <aside className="lesson">
          <p>
            <strong>{t(UI.inRealLife)}</strong> {t(who.lesson)}
          </p>
          {who.link && (
            <p className="lesson-link">
              <a href={who.link.url} target="_blank" rel="noopener" onClick={() => track("Guest link opened", { who: ev.who! })}>
                {t(who.link.label)}
                <span className="sr-only"> {t(UI.newTab)}</span>
              </a>
            </p>
          )}
        </aside>
      )}
      <div className="panel-actions">
        <button type="button" className="btn btn-primary" onClick={onContinue} autoFocus>
          <span className="key">1</span>
          {t(UI.continue)}
        </button>
        {who && (
          <a
            ref={thankLink}
            className="btn"
            href={postOnX(t(UI.thankPost(who.handle, who.lesson)))}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="key">2</span>
            {t(UI.thank(who.handle))}
            <span className="sr-only"> {t(UI.newTab)}</span>
          </a>
        )}
      </div>
    </div>
  );
}

/** Where the real apéros of Indie Hackers Lille are announced. */
const LUMA = "https://luma.com/indiehackerslille";

function ReportPanel({
  state,
  play,
  reportLink,
}: {
  state: GameState;
  play: (m: Move) => void;
  /** The link that posts the report on X: the keyboard follows it too. */
  reportLink: RefObject<HTMLAnchorElement | null>;
}) {
  const { t, euro, lang } = useLang();
  const r = state.report!;
  const reportUrl = postOnX(
    t(UI.reportPost(monthName(r.month, lang), euro(r.mrr), euro(r.cashAfter))),
  );
  const line = (label: string, amount: number, sign: 1 | -1) => (
    <div className={sign > 0 ? "line line-in" : "line line-out"}>
      <dt>{label}</dt>
      <dd>
        {sign > 0 ? "+" : "−"}
        {euro(Math.abs(amount))}
      </dd>
    </div>
  );
  return (
    <div className="panel-body report">
      <h2 className="ask">{t(UI.reportTitle(monthName(r.month, lang)))}</h2>
      <dl className="ledger">
        {line(t(UI.revenue), r.revenue, 1)}
        {r.held > 0 && line(t(UI.held), r.held, -1)}
        {r.released > 0 && line(t(UI.released), r.released, 1)}
        {line(t(UI.urssaf), r.urssaf, -1)}
        {line(t(UI.rent), r.rent, -1)}
        <div className="line line-total">
          <dt>{t(UI.balance)}</dt>
          <dd>{euro(r.cashAfter)}</dd>
        </div>
      </dl>
      <p className="muted">
        {t(UI.reportSummary(r.newCustomers, r.churned, euro(r.mrr)))}
      </p>
      <div className="panel-actions">
        <button type="button" className="btn btn-primary" onClick={() => play({ t: "ok" })} autoFocus>
          <span className="key">1</span>
          {t(UI.nextMonth)}
        </button>
        {/* Posting the report lifts morale, the first time each month. */}
        <a
          ref={reportLink}
          className="btn"
          href={reportUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => {
            if (!r.shared) play({ t: "share" });
          }}
        >
          <span className="key">2</span>
          {t(UI.shareReport)}
          <span className="sr-only"> {t(UI.newTab)}</span>
        </a>
      </div>
      <p className={r.shared ? "report-share shared" : "report-share"} role="status">
        {t(r.shared ? UI.reportShared(B.shareMoral) : UI.shareReportHint(B.shareMoral))}
      </p>
    </div>
  );
}

/** How many lines of the journal are on show, right above the next question. */
const JOURNAL_LINES = 10;

/**
 * The last lines of the journal, right above the next question. The ones the
 * last move wrote are lit; the older ones are there for context.
 */
function JustNow({ turn }: { turn: Turn }) {
  const { t } = useLang();
  const { state, prev } = turn;
  // On a run just started or resumed, the last line counts as new.
  const written = Math.min(prev ? state.logCount - prev.logCount : 1, state.log.length);
  const fresh = state.log.slice(state.log.length - written);
  // With more news than room, keep what the move itself did and the latest ones.
  const lines =
    written > JOURNAL_LINES
      ? [fresh[0], ...fresh.slice(-(JOURNAL_LINES - 1))].map((entry) => ({ entry, isNew: true }))
      : state.log.slice(-JOURNAL_LINES).map((entry, i, shown) => ({
          entry,
          isNew: i >= shown.length - written,
        }));
  // Where the journal is a window of fixed height, a line that wraps leaves
  // less room: the oldest lines go, whole, so none is ever cut in two. With
  // more news than room, what the move itself did (the first line) stays.
  const list = useRef<HTMLUListElement>(null);
  const keepFirst = written > JOURNAL_LINES;
  useLayoutEffect(() => {
    const ul = list.current;
    if (!ul) return;
    const fit = () => {
      const items = Array.from(ul.children) as HTMLElement[];
      for (const li of items) li.hidden = false;
      const top = ul.getBoundingClientRect().top;
      const overflows = () => {
        const first = items.find((li) => !li.hidden);
        return !!first && first.getBoundingClientRect().top < top - 0.5;
      };
      // The newest line is never dropped.
      for (const li of items.slice(keepFirst ? 1 : 0, -1)) {
        if (!overflows()) break;
        li.hidden = true;
      }
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(ul);
    return () => watch.disconnect();
  });
  if (lines.length === 0) return null;
  return (
    <ul ref={list} aria-label={t(UI.justNow)}>
      {lines.map(({ entry, isNew }, i) => (
        <li key={i} className={`log log-${entry.tone} ${isNew ? "log-new" : "log-old"}`}>
          {t(entry.text)}
        </li>
      ))}
    </ul>
  );
}

// ---------------------------------------------------------------------------
// The play screen
// ---------------------------------------------------------------------------

export function Play({
  turn,
  play,
  onQuit,
  onRetry,
  onHome,
  attempts,
  tips,
  onHideTips,
  ...chrome
}: {
  turn: Turn;
  play: (move: Move) => void;
  onQuit: () => void;
  onRetry: () => void;
  onHome: () => void;
  attempts: number;
  /** A first run: Chef shows the way to a first customer. */
  tips: boolean;
  onHideTips: () => void;
} & ChromeProps) {
  const { t, lang } = useLang();
  const state = turn.state;
  const [preview, setPreview] = useState<ActionId | null>(null);
  const [fasting, setFasting] = useState(false);
  // The result of an event stays on screen until acknowledged. A card that
  // ends the run is not waited on: the ending opens at once, and what the card
  // did is the last line of the journal behind it.
  const [acked, setAcked] = useState(-1);
  const over = !!state.outcome;
  const showResult = !!state.eventResult && acked !== turn.n && !over;
  const ack = useCallback(() => setAcked(turn.n), [turn.n]);
  const reportLink = useRef<HTMLAnchorElement>(null);
  const thankLink = useRef<HTMLAnchorElement>(null);
  // "Give up?" is open: the keys and the clock belong to it, not to the card behind.
  const [asking, setAsking] = useState(false);

  // A shorter question than the last one shortens the page under a reader who
  // had scrolled down to the buttons: the new card would land above the
  // screen, an urgent one with its clock running. It is brought back into view.
  const panel = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = panel.current;
    if (!el || el.getBoundingClientRect().top >= 0) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ block: "start", behavior: still ? "auto" : "smooth" });
  }, [turn.n, showResult]);

  // A card can land under a finger already on its way to a button. Its
  // choices open a moment after it appears, so it is never answered unread.
  const [armedFor, setArmedFor] = useState(-1);
  useEffect(() => {
    if (state.phase !== "event") return;
    const id = window.setTimeout(() => setArmedFor(turn.n), ARMING);
    return () => window.clearTimeout(id);
  }, [state.phase, turn.n]);
  const armed = armedFor === turn.n;
  const urgent = state.phase === "event" && !!eventCard(state.pendingEvent!).urgent && !showResult;

  useEffect(() => {
    if (asking) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      const confirm = e.key === "Enter";
      // A digit held down answers one question, not the ones that follow it.
      const n = /^[1-9]$/.test(e.key) && !e.repeat ? Number(e.key) : 0;
      // The digit is a shortcut, not text: when it ends the run, the end screen
      // opens with the name field focused, and the digit must not land in it.
      if (n) e.preventDefault();
      // A single button is always 1, like the first of several.
      if (showResult) {
        // Enter on a link follows the link: it does not also close the card.
        if (confirm && target?.closest("a")) return;
        if (confirm || n === 1) ack();
        else if (n === 2) thankLink.current?.click();
        return;
      }
      if (state.outcome) return;
      if (state.phase === "report") {
        // Enter on a link follows the link: it does not also close the month.
        if (confirm && target?.closest("a")) return;
        if (confirm || n === 1) play({ t: "ok" });
        else if (n === 2) reportLink.current?.click();
        return;
      }
      if (!n) return;
      if (state.phase === "slot") {
        const def = ACTIONS.find((a) => a.key === e.key);
        if (def && legalActions(state).find((o) => o.id === def.id)?.enabled) {
          play({ t: "act", id: def.id });
        }
      } else if (state.phase === "meal") {
        const def = MEALS[n - 1];
        if (def && state.cash >= def.price) play({ t: "meal", id: def.id });
      } else if (state.phase === "idea") {
        const id = state.offer[n - 1];
        if (id) play({ t: "idea", id });
      } else if (state.phase === "event") {
        const choice = shownChoices(state)[n - 1];
        if (armed && choice?.enabled) play({ t: "choice", id: choice.index });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [state, showResult, ack, play, armed, asking]);

  const today = dateOf(state.day);
  const rentIn = today.daysInMonth - today.dayOfMonth;
  const aperoIn = daysToApero(state.day);
  const slots = slotsToday(state);
  const who = character(state.character);
  const latest = state.log[state.log.length - 1];
  // The move just played was the apéro, or the answer to the card it dealt:
  // the room shows the evening at the bar, from the move that went out.
  let sinceApero = 0;
  while (state.history[state.history.length - 1 - sinceApero]?.t === "choice") sinceApero++;
  const lastMove = state.history[state.history.length - 1 - sinceApero];
  const wentOut =
    !!turn.prev && !state.outcome && sinceApero < turn.n && lastMove?.t === "act" && lastMove.id === "apero";
  const roomLabel =
    lang === "fr"
      ? `Le studio de ${who.name.split(" ")[0]}, à Lille`
      : `${who.name.split(" ")[0]}'s studio flat in Lille`;

  return (
    <div className="page play">
      <header className="bar">
        <div className="bar-left">
          <Brand as="h1" />
        </div>
        <div className="bar-right">
          <span className="when">{t(UI.day(state.day))}</span>
          <span className={rentIn <= 3 ? "chip chip-warn" : "chip"}>{t(UI.rentIn(rentIn))}</span>
          <span className={aperoIn === 0 ? "chip chip-good" : "chip"}>{t(UI.aperoIn(aperoIn, aperoVenue(state.day)))}</span>
          <Controls {...chrome} />
          <GiveUp onConfirm={onQuit} onOpenChange={setAsking} />
        </div>
      </header>

      <Paused value={asking}>
        <main className="play-grid">
          {/* What just happened, announced once: the panel itself is not read out each turn. */}
          <p className="sr-only" role="status">
            {latest ? t(latest.text) : ""}
          </p>
          {/* On the left, what you do: Chef's word, what came of the last moves, then the question. */}
          <div className="col-ask">
            {state.chef && (
              <aside className="chef">
                <Portrait who="chef" className="portrait portrait-md" />
                <p>
                  <strong>Chef</strong> {t(state.chef)}
                </p>
              </aside>
            )}
            {/* Each urgent card makes its own entrance, even right after another one. */}
            <section
              key={urgent ? `urgent-${turn.n}` : "panel"}
              ref={panel}
              className={urgent ? "card panel panel-urgent" : "card panel"}
            >
              {/* The space is kept even when empty, so the question does not jump. */}
              {/* Always on show, even over the result of a card. */}
              <div className="just-now">
                <JustNow key={turn.n} turn={turn} />
              </div>
              {showResult ? (
                <ResultPanel state={state} onContinue={ack} thankLink={thankLink} />
              ) : state.phase === "idea" ? (
                <IdeaPanel state={state} play={play} tips={tips} />
              ) : state.phase === "meal" ? (
                <MealPanel state={state} play={play} onFasting={setFasting} />
              ) : state.phase === "event" ? (
                <EventPanel
                  key={turn.n}
                  state={state}
                  play={play}
                  armed={armed}
                />
              ) : state.phase === "report" ? (
                <ReportPanel state={state} play={play} reportLink={reportLink} />
              ) : state.phase === "slot" ? (
                <SlotPanel state={state} play={play} onPreview={setPreview} tips={tips} />
              ) : (
                // Nothing is asked once the run is over: the card keeps its height under the ending.
                <div className="panel-body" />
              )}
            </section>
          </div>

          {/* On the right, what you see: the room, then the numbers. */}
          <div className="col-side">
            <section className="scene">
              <ol className="slots" aria-label={t(UI.slotsLabel)}>
                {Array.from({ length: slots }, (_, i) => (
                  <li
                    key={i}
                    aria-current={i === state.slot ? "step" : undefined}
                    className={
                      i < state.slot ? "slot slot-done" : i === state.slot ? "slot slot-now" : "slot"
                    }
                  >
                    {t(UI.slots[i])}
                  </li>
                ))}
              </ol>
              <Room
                state={state}
                preview={preview}
                fasting={fasting && state.phase === "meal"}
                cheer={cueOf(turn) === "customer" ? turn.n : 0}
                apero={wentOut ? turn.n - sinceApero : 0}
                label={roomLabel}
              />
            </section>

            {/* The day of the apéro, the real one is one click away. */}
            {aperoIn === 0 && !over && (
              <aside className="invite">
                <p>{t(UI.aperoReal)}</p>
                <a className="btn btn-small" href={LUMA} target="_blank" rel="noopener noreferrer">
                  {t(UI.aperoJoin)}
                  <span className="sr-only"> {t(UI.newTab)}</span>
                </a>
              </aside>
            )}

            {tips && !over && <Roadmap state={state} onHide={onHideTips} />}
            <Gauges turn={turn} />
            <ProjectCard state={state} />
          </div>

        </main>
      </Paused>

      {over && <End state={state} attempts={attempts} onRetry={onRetry} onHome={onHome} />}
    </div>
  );
}
