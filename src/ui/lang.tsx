"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { L, Lang } from "@/game/types";
import { euro, gameDate, tr } from "@/i18n/format";
import { store } from "@/lib/storage";

interface LangValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  /** Translates a bilingual text. */
  t: (text: L) => string;
  euro: (amount: number) => string;
  date: (day: number) => string;
}

const LangContext = createContext<LangValue | null>(null);

/**
 * Search engines render the page with an English browser. Switching them to
 * English would make / a copy of /en: they keep the French they were served.
 */
const isCrawler = () => /bot|crawl|spider|slurp|lighthouse/i.test(navigator.userAgent);

/**
 * `lang` is the page's own language, when its address has one (/en, /cartes):
 * the page keeps it. Without it (/, share links, 404), the page is served in
 * French and then follows the stored or the browser's language.
 */
export function LangProvider({ lang: fixed, children }: { lang?: Lang; children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(fixed ?? "fr");

  // The first render matches the server; the stored or browser language is
  // applied right after mount.
  useEffect(() => {
    if (fixed) return;
    const saved = store.lang();
    if (!saved && isCrawler()) return;
    const detected: Lang = navigator.language.toLowerCase().startsWith("fr") ? "fr" : "en";
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLangState(saved ?? detected);
  }, [fixed]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    store.setLang(next);
    setLangState(next);
  }, []);

  const value = useMemo<LangValue>(
    () => ({
      lang,
      setLang,
      t: (text) => tr(text, lang),
      euro: (amount) => euro(amount, lang),
      date: (day) => gameDate(day, lang),
    }),
    [lang, setLang],
  );

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang(): LangValue {
  const value = useContext(LangContext);
  if (!value) throw new Error("useLang must be used inside LangProvider");
  return value;
}
