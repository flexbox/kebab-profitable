import type { Metadata } from "next";
import { alternates } from "@/lib/site";
import { Game } from "@/ui/Game";
import { gameGraph, JsonLd } from "@/ui/JsonLd";

// The game in English: served in English, so search engines find it in English.
export const metadata: Metadata = {
  alternates: alternates("home", "en"),
};

export default function HomeEn() {
  return (
    <>
      <JsonLd data={gameGraph("en")} />
      <Game lang="en" />
    </>
  );
}
