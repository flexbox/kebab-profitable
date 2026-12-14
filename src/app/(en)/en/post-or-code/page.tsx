import type { Metadata } from "next";
import { pageMetadata } from "@/ui/Document";
import { StudyPage, studyText } from "@/ui/StudyPage";

const text = studyText("en");
const base = pageMetadata("en", "study", text.title, text.description);

export const metadata: Metadata = {
  ...base,
  openGraph: { ...base.openGraph, type: "article", publishedTime: text.published },
};

export default function Page() {
  return <StudyPage lang="en" />;
}
