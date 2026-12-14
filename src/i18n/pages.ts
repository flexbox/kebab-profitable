import type { L } from "@/game/types";

/**
 * Text of the pages around the game: the cards and the leaderboard. The
 * article "Post or code?" keeps its words in src/ui/StudyPage.tsx, next to
 * the numbers they quote.
 */
export const PAGES = {
  nav: {
    play: { fr: "Jouer", en: "Play" },
    cards: { fr: "Les cartes", en: "The cards" },
    board: { fr: "Classement", en: "Leaderboard" },
    study: { fr: "Poster ou coder ?", en: "Post or code?" },
    label: { fr: "Pages du jeu", en: "Game pages" },
    /** The link to the same page in the other language, in that language. */
    other: { fr: "English", en: "Français" },
  },

  cards: {
    /** Search result title: about 55 characters. */
    title: {
      fr: "Les cartes : fondateurs et invités · Kebab Profitable",
      en: "The cards: founders and guests · Kebab Profitable",
    },
    /** About 155 characters. */
    description: {
      fr: "Les fondateurs jouables de Kebab Profitable, leur atout et leur défaut, et le conseil que chaque invité te laisse pour la vraie vie, à appliquer cette semaine.",
      en: "The playable founders of Kebab Profitable, their perk and their flaw, and the advice each guest leaves you for real life, to use this week.",
    },
    heading: { fr: "Les cartes", en: "The cards" },
    intro: {
      fr: "Dans Kebab Profitable, tu joues un membre des Indie Hackers Lille. Chaque fondateur a un atout, un défaut et une idée fétiche. En partie, tu croises aussi des indie hackers que tu suis sans doute : chacun laisse un conseil à appliquer dans la vraie vie.",
      en: "In Kebab Profitable you play a member of Indie Hackers Lille. Each founder has a perk, a flaw and a signature idea. During a run you also meet indie hackers you probably follow: each one leaves a piece of advice to use in real life.",
    },
    founders: { fr: "Les fondateurs jouables", en: "The playable founders" },
    foundersIntro: {
      fr: "De vrais membres du meetup. Les chiffres sont ceux que le jeu applique.",
      en: "Real members of the meetup. The numbers are the ones the game applies.",
    },
    guests: { fr: "Les invités", en: "The guests" },
    guestsIntro: {
      fr: "Ils apparaissent sur une carte en pleine partie. Le conseil vient de ce pour quoi ils sont connus, dans les mots du jeu : ce ne sont pas des citations.",
      en: "They turn up on a card mid-run. The advice comes from what they are known for, in the game's words: these are not quotes.",
    },
    cta: {
      fr: "Choisis ton fondateur et tente la partie du jour.",
      en: "Pick your founder and try today's run.",
    },
  },

  board: {
    title: {
      fr: "Classement de la semaine · Kebab Profitable",
      en: "This week's leaderboard · Kebab Profitable",
    },
    description: {
      fr: "Qui est devenu kebab profitable le plus vite cette semaine ? Les meilleures parties du jeu de gestion de l'indie hacker, rejouées et vérifiées par le serveur.",
      en: "Who got kebab profitable fastest this week? The best runs of the indie hacker management game, replayed and checked by the server.",
    },
    heading: { fr: "Classement", en: "Leaderboard" },
    intro: {
      fr: "Les parties gagnées, classées au nombre de jours pour atteindre 270 € de MRR, puis au cash en banque ce jour-là. Le serveur rejoue chaque partie avant de la classer : aucun score n'est inventé.",
      en: "Winning runs, ranked by the days it took to reach €270 of MRR, then by the cash in the bank that day. The server replays every run before it ranks it: no score is made up.",
    },
    weekNote: {
      fr: "Le classement de la semaine repart à zéro chaque lundi, heure de Paris. Tout le monde joue la même partie chaque jour.",
      en: "The weekly board starts again every Monday, Paris time. Everyone plays the same run each day.",
    },
    cta: {
      fr: "Ta place est libre. Joue la partie du jour.",
      en: "There is room for you. Play today's run.",
    },
  },
} satisfies Record<string, Record<string, L>>;
