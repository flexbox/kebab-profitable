import { PAGES } from "@/i18n/pages";
import { CardsPage } from "@/ui/CardsPage";
import { pageMetadata } from "@/ui/Document";

export const metadata = pageMetadata("en", "cards", PAGES.cards.title.en, PAGES.cards.description.en);

export default function Page() {
  return <CardsPage lang="en" />;
}
