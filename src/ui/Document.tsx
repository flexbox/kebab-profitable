import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Inter } from "next/font/google";
import type { Lang } from "@/game/types";
import {
  alternates,
  MEETUP_URL,
  NAVY,
  SITE_DESCRIPTION,
  SITE_DESCRIPTION_EN,
  SITE_NAME,
  SITE_TITLE,
  SITE_TITLE_EN,
  SITE_URL,
  type Page,
} from "@/lib/site";
import "@/app/globals.css";

/**
 * The page around every page. There are two root layouts, one per language
 * (src/app/(fr) and src/app/(en)), so that `<html lang>` is right before any
 * script runs. Both are this one.
 */

// One readable typeface for the whole interface.
const sans = Inter({
  variable: "--font-sans",
  subsets: ["latin", "latin-ext"],
});

/**
 * The link preview: public/opengraph-image.png, drawn by art/export.mjs. It is
 * named in the metadata rather than placed in src/app, as each language has
 * its own root layout and a picture there would reach neither.
 */
function picture(lang: Lang) {
  return {
    url: "/opengraph-image.png",
    width: 1200,
    height: 630,
    alt:
      lang === "fr"
        ? "Kebab Profitable, le jeu des Indie Hackers Lille : le titre, Chef, et six fondateurs en pixels, le poing levé."
        : "Kebab Profitable, the Indie Hackers Lille game: the title, Chef, and six pixel founders, fists raised.",
  };
}

/** What every page says about the site, unless the page says otherwise. */
export function rootMetadata(lang: Lang): Metadata {
  const title = lang === "fr" ? SITE_TITLE : SITE_TITLE_EN;
  const description = lang === "fr" ? SITE_DESCRIPTION : SITE_DESCRIPTION_EN;
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    applicationName: SITE_NAME,
    authors: [{ name: "Indie Hackers Lille", url: MEETUP_URL }],
    category: "game",
    openGraph: {
      title,
      description,
      siteName: SITE_NAME,
      url: lang === "fr" ? "/" : "/en",
      type: "website",
      locale: lang === "fr" ? "fr_FR" : "en_GB",
      alternateLocale: lang === "fr" ? "en_GB" : "fr_FR",
      images: [picture(lang)],
    },
    // X shows the og:image large. No twitter:image here: share links name their own picture.
    twitter: { card: "summary_large_image" },
  };
}

/**
 * A page of its own (the cards, the leaderboard): its title and description,
 * in search results and link previews, and its twin in the other language.
 * The link preview is spelled out again, as a page's openGraph replaces the
 * layout's whole.
 */
export function pageMetadata(lang: Lang, page: Page, title: string, description: string): Metadata {
  const links = alternates(page, lang);
  return {
    title: { absolute: title },
    description,
    alternates: links,
    openGraph: { ...rootMetadata(lang).openGraph, title, description, url: links.canonical },
    twitter: { card: "summary_large_image", title, description },
  };
}

export const rootViewport: Viewport = {
  themeColor: NAVY,
  width: "device-width",
  initialScale: 1,
};

export function Document({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return (
    <html lang={lang} className={sans.variable}>
      <body>
        {children}
        {/* Page views, counted by Vercel without cookies. */}
        <Analytics />
      </body>
    </html>
  );
}
