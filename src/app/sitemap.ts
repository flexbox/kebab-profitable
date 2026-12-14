import type { MetadataRoute } from "next";
import { PATHS, SITE_URL } from "@/lib/site";

/**
 * The game and the pages around it, each in French and in English, each with
 * its twin. Share links are left out, as they are noindex.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const often = { home: "daily", cards: "weekly", board: "daily", study: "monthly" } as const;
  return Object.entries(PATHS).flatMap(([page, paths]) => {
    const languages = { fr: `${SITE_URL}${paths.fr}`, en: `${SITE_URL}${paths.en}` };
    return Object.values(languages).map((url) => ({
      url,
      changeFrequency: often[page as keyof typeof often],
      priority: page === "home" ? 1 : 0.6,
      alternates: { languages: { ...languages, "x-default": languages.fr } },
    }));
  });
}
