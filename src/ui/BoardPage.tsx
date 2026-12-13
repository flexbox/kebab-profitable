import { connection } from "next/server";
import { Suspense } from "react";
import type { Lang } from "@/game/types";
import { tr } from "@/i18n/format";
import { PAGES } from "@/i18n/pages";
import { UI } from "@/i18n/strings";
import { seedFor } from "@/lib/seed";
import { PATHS } from "@/lib/site";
import { scoreStore } from "@/server/store";
import { board } from "@/server/submit";
import { JsonLd, pageGraph } from "./JsonLd";
import { Rows } from "./Leaderboard";
import { PlayCta, SitePage } from "./SitePage";

/**
 * This week's board and the all-time one, read on the server at each request
 * so the rows are in the HTML: search engines see the same names as players.
 */
async function Boards({ lang }: { lang: Lang }) {
  await connection();
  const store = scoreStore();
  if (!store) return <p className="muted">{tr(UI.errors.offline, lang)}</p>;
  const { week, allTime } = await board(store, seedFor(new Date()));
  return (
    <div className="site-boards">
      <section className="card" aria-labelledby="week">
        <h2 id="week">{tr(UI.thisWeek, lang)}</h2>
        <Rows rows={week} tab="week" me={null} />
      </section>
      <section className="card" aria-labelledby="all-time">
        <h2 id="all-time">{tr(UI.allTime, lang)}</h2>
        <Rows rows={allTime} tab="allTime" me={null} />
      </section>
    </div>
  );
}

export function BoardPage({ lang }: { lang: Lang }) {
  const t = (text: Parameters<typeof tr>[0]) => tr(text, lang);
  return (
    <SitePage lang={lang} page="board">
      <JsonLd data={pageGraph(lang, PATHS.board[lang], t(PAGES.board.heading))} />
      <h1 className="screen-title">{t(PAGES.board.heading)}</h1>
      <p className="pitch site-intro">{t(PAGES.board.intro)}</p>
      <p className="muted">{t(PAGES.board.weekNote)}</p>
      <Suspense fallback={<p className="muted">{t(UI.loadingScores)}</p>}>
        <Boards lang={lang} />
      </Suspense>
      <PlayCta lang={lang} text={t(PAGES.board.cta)} />
    </SitePage>
  );
}
