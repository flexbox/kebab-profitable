"use client";

import Link from "next/link";
import { UI } from "@/i18n/strings";
import { Brand, Footer } from "./Chrome";
import { LangProvider, useLang } from "./lang";

/** The page that is not there: your building at night, a light going, and the way back. */
export function Lost() {
  return (
    <LangProvider>
      <LostPage />
    </LangProvider>
  );
}

function LostPage() {
  const { t } = useLang();
  return (
    <div className="page lost-page">
      <header className="bar">
        <Link href="/" className="brand-link">
          <Brand />
        </Link>
      </header>

      <main className="lost-main">
        {/* A plain image on purpose: pixel art must not be resampled or re-encoded. */}
        <picture className="lost-picture">
          <source srcSet="/art/lost_still.png" media="(prefers-reduced-motion: reduce)" />
          <img src="/art/lost.gif" width={140} height={144} alt={t(UI.lostPicture)} className="pixel" />
        </picture>

        <section className="lost-text">
          <p className="lost-code">404</p>
          <h1 className="lost-title">{t(UI.lostTitle)}</h1>
          <p className="pitch">{t(UI.lostBody)}</p>
          <div className="hero-actions">
            <Link href="/" className="btn btn-primary">
              {t(UI.backToGame)}
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
