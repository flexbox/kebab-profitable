import Link from "next/link";
import type { Lang } from "@/game/types";
import { tr } from "@/i18n/format";
import { PAGES } from "@/i18n/pages";
import { PATHS, type Page } from "@/lib/site";
import { Brand, Footer } from "./Chrome";
import { LangProvider } from "./lang";

/**
 * A page around the game (the cards, the leaderboard), rendered on the server
 * in the language of its address. The bar links back to the game and to the
 * same page in the other language.
 */
export function SitePage({
  lang,
  page,
  children,
}: {
  lang: Lang;
  page: Page;
  children: React.ReactNode;
}) {
  const other: Lang = lang === "fr" ? "en" : "fr";
  return (
    <LangProvider lang={lang}>
      <div className="page site-page">
        <header className="bar">
          <Link href={PATHS.home[lang]} className="brand-link">
            <Brand />
          </Link>
          <div className="bar-right">
            <a href={PATHS[page][other]} hrefLang={other} lang={other} className="btn btn-small">
              {PAGES.nav.other[lang]}
            </a>
            <Link href={PATHS.home[lang]} className="btn btn-small btn-primary">
              {tr(PAGES.nav.play, lang)}
            </Link>
          </div>
        </header>
        <main className="site-main">{children}</main>
        <Footer />
      </div>
    </LangProvider>
  );
}

/** The way back to the game, at the end of a page. */
export function PlayCta({ lang, text }: { lang: Lang; text: string }) {
  return (
    <section className="card site-cta">
      <p>{text}</p>
      <Link href={PATHS.home[lang]} className="btn btn-primary">
        {tr(PAGES.nav.play, lang)}
      </Link>
    </section>
  );
}
