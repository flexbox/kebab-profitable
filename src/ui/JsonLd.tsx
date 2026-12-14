import type { Lang } from "@/game/types";
import {
  MEETUP_URL,
  PATHS,
  SITE_DESCRIPTION,
  SITE_DESCRIPTION_EN,
  SITE_NAME,
  SITE_URL,
} from "@/lib/site";

const meetup = `${SITE_URL}/#indie-hackers-lille`;
const website = `${SITE_URL}/#website`;
const game = `${SITE_URL}/#game`;

/** The site and its publisher, the same on every page. */
function site(lang: Lang) {
  return [
    {
      "@type": "Organization",
      "@id": meetup,
      name: "Indie Hackers Lille",
      url: MEETUP_URL,
    },
    {
      "@type": "WebSite",
      "@id": website,
      url: `${SITE_URL}/`,
      name: SITE_NAME,
      description: lang === "fr" ? SITE_DESCRIPTION : SITE_DESCRIPTION_EN,
      inLanguage: ["fr", "en"],
      publisher: { "@id": meetup },
    },
  ];
}

/** What a home page is, for search engines: a free browser game, by a meetup. */
export function gameGraph(lang: Lang) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      ...site(lang),
      {
        // Google reads a game as software: VideoGame alongside WebApplication.
        "@type": ["VideoGame", "WebApplication"],
        "@id": game,
        name: SITE_NAME,
        url: `${SITE_URL}${PATHS.home[lang]}`,
        description: lang === "fr" ? SITE_DESCRIPTION : SITE_DESCRIPTION_EN,
        image: `${SITE_URL}/opengraph-image.png`,
        inLanguage: ["fr", "en"],
        genre: ["Simulation", "Management", "Parody"],
        gamePlatform: "Web browser",
        playMode: "SinglePlayer",
        applicationCategory: "GameApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript.",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: 0, priceCurrency: "EUR" },
        license: "https://opensource.org/licenses/MIT",
        author: { "@id": meetup },
        publisher: { "@id": meetup },
        isPartOf: { "@id": website },
      },
    ],
  };
}

/** A page about the game: its name, and the trail back to the game. */
export function pageGraph(lang: Lang, path: string, name: string) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      ...site(lang),
      {
        "@type": "WebPage",
        "@id": `${SITE_URL}${path}`,
        url: `${SITE_URL}${path}`,
        name,
        inLanguage: lang,
        isPartOf: { "@id": website },
        about: { "@id": game },
        breadcrumb: {
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: SITE_NAME,
              item: `${SITE_URL}${PATHS.home[lang]}`,
            },
            { "@type": "ListItem", position: 2, name, item: `${SITE_URL}${path}` },
          ],
        },
      },
    ],
  };
}

export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

/** An article about the game, with its date: the page, plus the article on it. */
export function articleGraph(lang: Lang, path: string, headline: string, description: string, date: string) {
  const page = pageGraph(lang, path, headline);
  return {
    ...page,
    "@graph": [
      ...page["@graph"],
      {
        "@type": "Article",
        "@id": `${SITE_URL}${path}#article`,
        headline,
        description,
        inLanguage: lang,
        datePublished: date,
        dateModified: date,
        image: `${SITE_URL}/opengraph-image.png`,
        mainEntityOfPage: { "@id": `${SITE_URL}${path}` },
        about: { "@id": game },
        author: { "@id": meetup },
        publisher: { "@id": meetup },
      },
    ],
  };
}
