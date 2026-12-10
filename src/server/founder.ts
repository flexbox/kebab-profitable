import { FOUNDER_LINK, FOUNDER_SEATS } from "@/lib/site";

export interface Seats {
  left: number;
  total: number;
}

/** Seats left, from the cards sold and whether the link still sells. */
export function seatsLeft(sold: number, selling: boolean, total = FOUNDER_SEATS): Seats {
  const left = selling ? Math.max(0, Math.min(total, total - Math.floor(sold))) : 0;
  return { left, total };
}

async function stripe<T>(path: string, query: Record<string, string>): Promise<T> {
  const res = await fetch(`https://api.stripe.com/v1/${path}?${new URLSearchParams(query)}`, {
    headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}` },
  });
  if (!res.ok) throw new Error(`Stripe ${path}: ${res.status}`);
  return res.json() as Promise<T>;
}

interface Link {
  id: string;
  url: string;
  active: boolean;
}

interface Session {
  payment_status: "paid" | "unpaid" | "no_payment_required";
}

/**
 * The founder cards sold, counted from Stripe: the checkout sessions paid on
 * the founder link, those from before it had a limit included. Null when the
 * game sells no card, or Stripe cannot say: then the game shows no count
 * rather than a made-up one.
 */
export async function founderSeats(): Promise<Seats | null> {
  if (!FOUNDER_LINK || !process.env.STRIPE_SECRET_KEY) return null;
  try {
    const links = await stripe<{ data: Link[] }>("payment_links", { limit: "100" });
    // The link in the game, live or test, whether or not it still sells.
    const link = links.data.find((l) => l.url === FOUNDER_LINK);
    if (!link) return null;
    const sessions = await stripe<{ data: Session[] }>("checkout/sessions", {
      payment_link: link.id,
      status: "complete",
      limit: "100",
    });
    const sold = sessions.data.filter((s) => s.payment_status !== "unpaid").length;
    return seatsLeft(sold, link.active);
  } catch {
    return null;
  }
}
