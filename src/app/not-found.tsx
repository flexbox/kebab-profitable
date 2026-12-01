import type { Metadata } from "next";
import { Lost } from "@/ui/Lost";

// Any address the game does not have. Next.js answers it with a 404 and keeps it out of search.
export const metadata: Metadata = {
  title: "404 · Kebab Profitable",
};

export default function NotFound() {
  return <Lost />;
}
