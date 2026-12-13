import { CHARACTERS, GUESTS, idea } from "@/game";
import type { GuestId, Lang } from "@/game/types";
import { tr } from "@/i18n/format";
import { PAGES } from "@/i18n/pages";
import { UI } from "@/i18n/strings";
import { PATHS } from "@/lib/site";
import { JsonLd, pageGraph } from "./JsonLd";
import { Guest, Handle, Portrait } from "./Portrait";
import { PlayCta, SitePage } from "./SitePage";

/**
 * Every card of the game on one page: the founders one can play, then the
 * guests met on the way, each with their advice for real life. The words are
 * the game's own, from src/game/data, so the page cannot drift from it.
 */
export function CardsPage({ lang }: { lang: Lang }) {
  const t = (text: Parameters<typeof tr>[0]) => tr(text, lang);
  const guests = Object.keys(GUESTS) as GuestId[];
  return (
    <SitePage lang={lang} page="cards">
      <JsonLd data={pageGraph(lang, PATHS.cards[lang], t(PAGES.cards.heading))} />
      <h1 className="screen-title">{t(PAGES.cards.heading)}</h1>
      <p className="pitch site-intro">{t(PAGES.cards.intro)}</p>

      <section className="site-section" aria-labelledby="founders">
        <h2 id="founders">{t(PAGES.cards.founders)}</h2>
        <p className="muted">{t(PAGES.cards.foundersIntro)}</p>
        <ul className="roster">
          {CHARACTERS.map((c) => (
            <li key={c.id} className="card who">
              <div className="who-head">
                <Portrait who={c.id} className="portrait portrait-lg" />
                <div>
                  <h3>{c.name}</h3>
                  {c.handle && <Handle handle={c.handle} />}
                  <p className="muted">{t(c.role)}</p>
                </div>
              </div>
              <dl className="traits">
                <div className="trait trait-good">
                  <dt>
                    <span className="trait-kind">{t(UI.perk)}</span> {t(c.perk.name)}
                  </dt>
                  <dd>{t(c.perk.desc)}</dd>
                </div>
                <div className="trait trait-bad">
                  <dt>
                    <span className="trait-kind">{t(UI.flaw)}</span> {t(c.flaw.name)}
                  </dt>
                  <dd>{t(c.flaw.desc)}</dd>
                </div>
                <div className="trait">
                  <dt>
                    <span className="trait-kind">{t(UI.signature)}</span>{" "}
                    {t(idea(c.signatureIdea).name)}
                  </dt>
                  <dd>{t(idea(c.signatureIdea).pitch)}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
      </section>

      <section className="site-section" aria-labelledby="guests">
        <h2 id="guests">{t(PAGES.cards.guests)}</h2>
        <p className="muted">{t(PAGES.cards.guestsIntro)}</p>
        <ul className="roster">
          {guests.map((id) => {
            const { lesson, link } = GUESTS[id];
            return (
              <li key={id} className="card who">
                <Guest id={id} />
                <div className="lesson">
                  <p>
                    <strong>{t(UI.inRealLife)}</strong> {t(lesson)}
                  </p>
                  {link && (
                    // The guest's own product, through a referral link: marked as such.
                    <p className="lesson-link">
                      <a href={link.url} target="_blank" rel="sponsored noopener">
                        {t(link.label)}
                        <span className="sr-only"> {t(UI.newTab)}</span>
                      </a>
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <PlayCta lang={lang} text={t(PAGES.cards.cta)} />
    </SitePage>
  );
}
