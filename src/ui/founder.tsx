"use client";

import { useEffect, useState } from "react";
import { UI } from "@/i18n/strings";
import { FOUNDER_LINK } from "@/lib/site";
import type { Seats } from "@/server/founder";
import { useLang } from "./lang";

/** Asked once per page load, whichever screen asks first. */
let asked: Promise<Seats | null> | null = null;

/** Founder cards still for sale, or null while unknown or when Stripe cannot say. */
export function useFounderSeats(): Seats | null {
  const [seats, setSeats] = useState<Seats | null>(null);
  useEffect(() => {
    if (!FOUNDER_LINK) return;
    asked ??= fetch("/api/founder-seats")
      .then((res) => res.json())
      .then((json) => (typeof json?.left === "number" ? (json as Seats) : null))
      .catch(() => null);
    let live = true;
    asked.then((found) => {
      if (live) setSeats(found);
    });
    return () => {
      live = false;
    };
  }, []);
  return seats;
}

/** "7 of 10 seats left", or that they are all taken. Nothing while unknown. */
export function SeatsLeft({ seats }: { seats: Seats | null }) {
  const { t } = useLang();
  if (!seats) return null;
  return (
    <p className={seats.left > 0 ? "seats" : "seats seats-gone"}>
      {t(seats.left > 0 ? UI.seatsLeft(seats.left, seats.total) : UI.seatsGone(seats.total))}
    </p>
  );
}

/** The button that sells a founder card, with what one gets for it. */
export function FounderBuy({ seats, primary }: { seats: Seats | null; primary?: boolean }) {
  const { t, lang } = useLang();
  if (!FOUNDER_LINK || seats?.left === 0) return null;
  return (
    <>
      <a
        className={primary ? "btn btn-primary" : "btn"}
        href={`${FOUNDER_LINK}?locale=${lang}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        {t(UI.customBuy)}
        <span className="sr-only"> {t(UI.newTab)}</span>
      </a>
      <p className="muted who-terms">{t(UI.customTerms)}</p>
    </>
  );
}

/**
 * After a win, when people most want to be in the game: the card they would
 * get, with their name on it once they have typed it, and the seats left.
 * Gone once the last seat is sold.
 */
export function FounderOffer({ name }: { name: string }) {
  const { t } = useLang();
  const seats = useFounderSeats();
  if (!FOUNDER_LINK || seats?.left === 0) return null;
  const handle = name.trim().replace(/\s+/g, "");
  return (
    <aside className="end-founder" aria-labelledby="end-founder-name">
      <div className="founder-mock">
        <div className="who-head">
          <div className="portrait portrait-md portrait-empty" aria-hidden="true">
            ?
          </div>
          <div>
            <h2 id="end-founder-name">{handle ? `@${handle}` : t(UI.customYou)}</h2>
            <p className="muted">{t(UI.customRole)}</p>
          </div>
        </div>
        <dl className="traits">
          <div className="trait trait-good">
            <dt>
              <span className="trait-kind">{t(UI.perk)}</span>
            </dt>
            <dd>{t(UI.customPerk)}</dd>
          </div>
          <div className="trait trait-bad">
            <dt>
              <span className="trait-kind">{t(UI.flaw)}</span>
            </dt>
            <dd>{t(UI.customFlaw)}</dd>
          </div>
        </dl>
      </div>
      <div className="founder-pitch">
        <p>{t(UI.founderOffer)}</p>
        <SeatsLeft seats={seats} />
        <FounderBuy seats={seats} />
      </div>
    </aside>
  );
}
