import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";
import { Document } from "@/ui/Document";
import { Lost } from "@/ui/Lost";

// Any address the game does not have. Next.js answers it with a 404 and keeps
// it out of search. It is global because each language has its own root layout.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "404 · Kebab Profitable",
};

export default function GlobalNotFound() {
  return (
    <Document lang="fr">
      <Lost />
    </Document>
  );
}
