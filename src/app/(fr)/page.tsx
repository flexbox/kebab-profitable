import type { Metadata } from "next";
import { alternates } from "@/lib/site";
import { Game } from "@/ui/Game";
import { gameGraph, JsonLd } from "@/ui/JsonLd";

// The game in French, and its twin in English at /en. Share links point here
// as the game, without competing with it.
export const metadata: Metadata = {
  alternates: alternates("home", "fr"),
};

export default function Home() {
  return (
    <>
      <JsonLd data={gameGraph("fr")} />
      <Game />
    </>
  );
}
