import { PAGES } from "@/i18n/pages";
import { BoardPage } from "@/ui/BoardPage";
import { pageMetadata } from "@/ui/Document";

export const metadata = pageMetadata("fr", "board", PAGES.board.title.fr, PAGES.board.description.fr);

export default function Page() {
  return <BoardPage lang="fr" />;
}
