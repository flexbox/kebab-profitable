import { Document, rootMetadata, rootViewport } from "@/ui/Document";

// The English pages, under /en.
export const metadata = rootMetadata("en");
export const viewport = rootViewport;

export default function EnglishLayout({ children }: { children: React.ReactNode }) {
  return <Document lang="en">{children}</Document>;
}
