import data from "@/content/experiments.json";
import type { Lang } from "@/game/types";
import { euro, typo } from "@/i18n/format";
import { PATHS } from "@/lib/site";
import { articleGraph, JsonLd } from "./JsonLd";
import { PlayCta, SitePage } from "./SitePage";

/**
 * The article "Post or code?": what the rules engine says about building in
 * public, measured by src/game/sim/experiments.ts. Every number comes from
 * src/content/experiments.json. The prose describes the shape of those
 * numbers (where the drop is steepest, which habit costs most): after
 * `bun run experiments`, read it again against the new file.
 */

const REPO = "https://github.com/flexbox/kebab-profitable";
const L = data.lines;
type Line = (typeof L)[keyof typeof L];

const count = (n: number, lang: Lang) => n.toLocaleString(lang === "fr" ? "fr-FR" : "en-GB").replace(/ /g, " ");
const percent = (v: number, lang: Lang) => typo(lang === "fr" ? `${v} %` : `${v}%`, lang);
const totalRuns = Object.values(L).reduce((sum, l) => sum + l.runs, 0);

function measuredOn(lang: Lang) {
  const date = new Date(`${data.measured}T12:00:00Z`);
  return date.toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** The page's words, in each language, around the measured numbers. */
function copy(lang: Lang) {
  const n = (v: number) => count(v, lang);
  const runs = n(totalRuns);
  const perLine = n(L.expert.runs);
  const lostByHalf = L.expert.win - L.posts50.win;
  const lostByQuarter = L.posts50.win - L.posts25.win;
  const noCode = L.expert.win - L.neverCodesAfterLaunch.win;
  const noPost = L.expert.win - L.neverPosts.win;
  const noPivot = L.expert.win - L.neverPivots.win;
  const rows: [string, Line][] =
    lang === "fr"
      ? [
          ["Tous ses posts", L.expert],
          ["3 posts sur 4", L.posts75],
          ["1 post sur 2", L.posts50],
          ["1 post sur 4", L.posts25],
          ["Aucun post", L.neverPosts],
        ]
      : [
          ["Every post", L.expert],
          ["3 posts in 4", L.posts75],
          ["1 post in 2", L.posts50],
          ["1 post in 4", L.posts25],
          ["No posts", L.neverPosts],
        ];

  if (lang === "fr") {
    return {
      title: `Poster ou coder ? Ce que montrent ${runs} parties simulées`,
      description: `Dans Kebab Profitable, le même joueur devient rentable dans ${L.expert.win} parties sur 100 quand il poste, et ${L.neverPosts.win} quand il code à la place. L'expérience et ses limites.`,
      heading: "Poster ou coder ?",
      lede: `Dans Kebab Profitable, le même joueur devient kebab profitable dans **${L.expert.win} parties sur 100** quand il parle de ce qu'il construit, et dans **${L.neverPosts.win} sur 100** quand il passe ce temps à coder. Voici l'expérience, mesurée sur ${runs} parties simulées, et ce qu'elle ne prouve pas.`,
      date: `Mesuré le ${measuredOn(lang)}, avec les règles du jeu en ligne.`,
      sections: [
        {
          h: "L'expérience",
          p: [
            "Le jeu a un moteur de règles et trois joueurs scriptés qui servent à régler l'équilibre. Le plus fort, l'expert, connaît les règles : il lance tôt, construit une audience et abandonne les idées qui ne prennent pas.",
            `L'expert joue chacun des ${data.founders} fondateurs sur ${data.seedsPerFounder} parties, soit ${perLine} parties par ligne. Puis il rejoue les mêmes ${perLine} parties avec une seule habitude changée. Une partie est gagnée quand le MRR atteint ${euro(270, lang)} avant que le compte soit vide. Elle s'arrête au plus tard au jour ${data.maxDays}.`,
          ],
        },
        {
          h: "Moins il poste, moins il gagne",
          p: [
            "Ici, chaque post de l'expert devient un créneau de code, avec une probabilité fixe. Rien d'autre ne change.",
          ],
          table: true,
          after: [
            `La baisse n'est pas régulière. Garder un post sur deux coûte ${lostByHalf} points. Passer d'un post sur deux à un sur quatre en coûte **${lostByQuarter} de plus**. En dessous d'un créneau sur deux passé à parler du produit, les chances s'effondrent.`,
          ],
        },
        {
          h: `Ce que les posts changent au jour ${data.checkDay}`,
          p: [
            `Au jour ${data.checkDay}, l'expert a ${n(L.expert.audienceDay30)} abonnés et ${euro(L.expert.mrrDay30, lang)} de MRR. Sans poster, il a ${n(L.neverPosts.audienceDay30)} abonnés et ${euro(L.neverPosts.mrrDay30, lang)} de MRR. Coder rend le produit meilleur, mais trop peu de gens le voient pour payer le loyer de ${euro(600, lang)} à temps : ${L.neverPosts.broke} % des parties sans post finissent à court d'argent.`,
          ],
        },
        {
          h: "Et dans l'autre sens ?",
          p: [
            `Si l'expert poste au lieu de coder une fois le produit lancé, il gagne encore **${L.neverCodesAfterLaunch.win} parties sur 100**. Arrêter de coder après le lancement coûte ${noCode} points. Arrêter de poster en coûte ${noPost}. Dans le jeu, un MVP et quelques mises à jour suffisent : ce qui manque le plus souvent, ce sont des gens qui connaissent le produit.`,
          ],
        },
        {
          h: "Et le pivot ?",
          p: [
            `Un expert qui ne lâche jamais une idée, et poste à la place, gagne ${L.neverPivots.win} parties sur 100, soit ${noPivot} points de moins. Poster sur une idée qui ne prend pas aide quand même, mais changer d'idée aide davantage.`,
          ],
        },
        {
          h: "Et un joueur qui débute ?",
          p: [
            `Le joueur scripté « débutant » imite une première partie : il code surtout avant le lancement, poste dans ${L.newcomer.postShare} % de ses créneaux de code ou de post, et s'accroche à un produit tiède. Il gagne ${L.newcomer.win} parties sur 100. Un joueur qui appuie au hasard en gagne ${L.random.win}.`,
          ],
        },
        {
          h: "Ce que ça ne prouve pas",
          p: [
            "Ces chiffres mesurent les règles du jeu, pas le monde réel. Ces règles viennent de ce que les membres d'Indie Hackers Lille ont vécu, et le jeu est réglé pour enseigner cette leçon : il serait étrange qu'il la contredise. La simulation ajoute l'ordre de grandeur, et l'endroit où ça casse.",
            `Les règles sont publiques. Les chiffres de cette page viennent de \`src/content/experiments.json\`, produit par \`bun run experiments\` dans [le dépôt open source](${REPO}). Change une valeur de \`src/game/balance.ts\` et relance pour voir ce qu'elle change.`,
          ],
        },
      ],
      table: {
        caption: `Parties gagnées par l'expert, sur ${perLine} parties par ligne`,
        habit: "Ce qu'il garde",
        share: "Créneaux postés",
        shareNote: "parmi les créneaux de code ou de post",
        win: "Parties gagnées",
        day: "Jour médian",
        dayNote: "de la victoire",
        rows,
      },
      cta: `Fais mieux que l'expert : il gagne en ${L.expert.medianWinDay} jours, en médiane.`,
    };
  }
  return {
    title: `Post or code? What ${runs} simulated runs show`,
    description: `In Kebab Profitable, the same player gets profitable in ${L.expert.win} runs in 100 when it posts, and ${L.neverPosts.win} when it codes instead. The experiment and its limits.`,
    heading: "Post or code?",
    lede: `In Kebab Profitable, the same player gets kebab profitable in **${L.expert.win} runs in 100** when it talks about what it builds, and in **${L.neverPosts.win} in 100** when it spends that time coding. Here is the experiment, measured on ${runs} simulated runs, and what it does not prove.`,
    date: `Measured on ${measuredOn(lang)}, with the rules of the live game.`,
    sections: [
      {
        h: "The experiment",
        p: [
          "The game has a rules engine and three scripted players used to tune the balance. The strongest, the expert, knows the rules: it launches early, builds an audience and drops ideas that don't take.",
          `The expert plays each of the ${data.founders} founders over ${data.seedsPerFounder} runs: ${perLine} runs a line. Then it plays the same ${perLine} runs again with one habit changed. A run is won when MRR reaches ${euro(270, lang)} before the bank account is empty. It stops at day ${data.maxDays} at the latest.`,
        ],
      },
      {
        h: "The less it posts, the less it wins",
        p: [
          "Here each of the expert's posts becomes a coding slot, with a fixed chance. Nothing else changes.",
        ],
        table: true,
        after: [
          `The drop is uneven. Keeping one post in two costs ${lostByHalf} points. Going from one post in two to one in four costs **${lostByQuarter} more**. Below one slot in two spent talking about the product, the odds collapse.`,
        ],
      },
      {
        h: `What posting changes by day ${data.checkDay}`,
        p: [
          `On day ${data.checkDay}, the expert has ${n(L.expert.audienceDay30)} followers and ${euro(L.expert.mrrDay30, lang)} of MRR. Without posting, it has ${n(L.neverPosts.audienceDay30)} followers and ${euro(L.neverPosts.mrrDay30, lang)} of MRR. Coding makes the product better, but too few people see it to cover the ${euro(600, lang)} rent in time: ${L.neverPosts.broke}% of the runs without posts end out of cash.`,
        ],
      },
      {
        h: "And the other way round?",
        p: [
          `If the expert posts instead of coding once the product is out, it still wins **${L.neverCodesAfterLaunch.win} runs in 100**. Stopping coding after launch costs ${noCode} points. Stopping posting costs ${noPost}. In the game, an MVP and a few updates are enough: what is missing most often is people who know the product exists.`,
        ],
      },
      {
        h: "And pivoting?",
        p: [
          `An expert that never drops an idea, and posts instead, wins ${L.neverPivots.win} runs in 100: ${noPivot} points fewer. Posting about an idea that doesn't take still helps, but changing ideas helps more.`,
        ],
      },
      {
        h: "And a first-time player?",
        p: [
          `The scripted "newcomer" plays like a first run: it mostly codes before launch, posts in ${L.newcomer.postShare}% of its coding or posting slots, and clings to a lukewarm product. It wins ${L.newcomer.win} runs in 100. A player pressing buttons at random wins ${L.random.win}.`,
        ],
      },
      {
        h: "What this does not prove",
        p: [
          "These numbers measure the rules of the game, not the real world. The rules come from what members of Indie Hackers Lille went through, and the game is tuned to teach this lesson: it would be odd if it disagreed. What the simulation adds is the size of the effect, and where it breaks.",
          `The rules are public. The numbers on this page come from \`src/content/experiments.json\`, written by \`bun run experiments\` in [the open source repository](${REPO}). Change a value in \`src/game/balance.ts\` and run it again to see what it does.`,
        ],
      },
    ],
    table: {
      caption: `Runs won by the expert, out of ${perLine} runs a line`,
      habit: "What it keeps",
      share: "Slots spent posting",
      shareNote: "of its coding or posting slots",
      win: "Runs won",
      day: "Median day",
      dayNote: "of the win",
      rows,
    },
    cta: `Beat the expert: it wins in ${L.expert.medianWinDay} days, at the median.`,
  };
}

/** The words of the page, for its metadata. */
export function studyText(lang: Lang) {
  const c = copy(lang);
  return { title: typo(c.title, lang), description: typo(c.description, lang), published: data.measured };
}

/** **bold**, `code` and [links](url) in the copy, and nothing else. */
function Rich({ text, lang }: { text: string; lang: Lang }) {
  const parts = typo(text, lang).split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/);
  return parts.map((part, i) => {
    if (part.startsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("`")) return <code key={i}>{part.slice(1, -1)}</code>;
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) return <a key={i} href={link[2]} target="_blank" rel="noreferrer">{link[1]}</a>;
    return part;
  });
}

function Results({ lang, table }: { lang: Lang; table: ReturnType<typeof copy>["table"] }) {
  const t = (s: string) => typo(s, lang);
  return (
    <div className="card table-wrap">
      <table className="table study-table">
        <caption>{t(table.caption)}</caption>
        <thead>
          <tr>
            <th scope="col">{t(table.habit)}</th>
            <th scope="col" className="num">
              {t(table.share)}
              <span className="study-note">{t(table.shareNote)}</span>
            </th>
            <th scope="col">{t(table.win)}</th>
            <th scope="col" className="num">
              {t(table.day)}
              <span className="study-note">{t(table.dayNote)}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {table.rows.map(([label, line]) => (
            <tr key={label}>
              <th scope="row">{t(label)}</th>
              <td className="num">{percent(line.postShare, lang)}</td>
              <td>
                <span className="study-bar">
                  <span className="study-bar-track" aria-hidden>
                    <span className="study-bar-fill" style={{ inlineSize: `${line.win}%` }} />
                  </span>
                  <span className="study-bar-value">{percent(line.win, lang)}</span>
                </span>
              </td>
              <td className="num">{line.medianWinDay ?? "–"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function StudyPage({ lang }: { lang: Lang }) {
  const c = copy(lang);
  const path = PATHS.study[lang];
  return (
    <SitePage lang={lang} page="study">
      <JsonLd
        data={articleGraph(lang, path, typo(c.heading, lang), typo(c.description, lang), data.measured)}
      />
      <article className="site-main study">
        <header className="site-section">
          <h1 className="screen-title">{typo(c.heading, lang)}</h1>
          <p className="pitch site-intro">
            <Rich text={c.lede} lang={lang} />
          </p>
          <p className="muted">
            <time dateTime={data.measured}>{typo(c.date, lang)}</time>
          </p>
        </header>
        {c.sections.map((s) => (
          <section key={s.h} className="site-section study-section">
            <h2>{typo(s.h, lang)}</h2>
            {s.p.map((p) => (
              <p key={p}>
                <Rich text={p} lang={lang} />
              </p>
            ))}
            {s.table && <Results lang={lang} table={c.table} />}
            {s.after?.map((p) => (
              <p key={p}>
                <Rich text={p} lang={lang} />
              </p>
            ))}
          </section>
        ))}
      </article>
      <PlayCta lang={lang} text={typo(c.cta, lang)} />
    </SitePage>
  );
}
