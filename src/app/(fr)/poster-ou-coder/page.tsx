import type { Metadata } from "next";
import { pageMetadata } from "@/ui/Document";
import { StudyPage, studyText } from "@/ui/StudyPage";

const text = studyText("fr");
const base = pageMetadata("fr", "study", text.title, text.description);

export const metadata: Metadata = {
  ...base,
  openGraph: { ...base.openGraph, type: "article", publishedTime: text.published },
};

export default function Page() {
  return <StudyPage lang="fr" />;
}
