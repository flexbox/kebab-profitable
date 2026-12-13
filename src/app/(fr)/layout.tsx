import { Document, rootMetadata, rootViewport } from "@/ui/Document";

// The French pages: the game at /, its cards, its leaderboard, and share links.
export const metadata = rootMetadata("fr");
export const viewport = rootViewport;

export default function FrenchLayout({ children }: { children: React.ReactNode }) {
  return <Document lang="fr">{children}</Document>;
}
