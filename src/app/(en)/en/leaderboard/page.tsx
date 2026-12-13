import { PAGES } from "@/i18n/pages";
import { BoardPage } from "@/ui/BoardPage";
import { pageMetadata } from "@/ui/Document";

export const metadata = pageMetadata("en", "board", PAGES.board.title.en, PAGES.board.description.en);

export default function Page() {
  return <BoardPage lang="en" />;
}
