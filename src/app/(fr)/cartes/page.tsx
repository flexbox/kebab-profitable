import { PAGES } from "@/i18n/pages";
import { CardsPage } from "@/ui/CardsPage";
import { pageMetadata } from "@/ui/Document";

export const metadata = pageMetadata("fr", "cards", PAGES.cards.title.fr, PAGES.cards.description.fr);

export default function Page() {
  return <CardsPage lang="fr" />;
}
