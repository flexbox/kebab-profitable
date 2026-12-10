import { cacheLife } from "next/cache";
import { founderSeats } from "@/server/founder";

/** Asked of Stripe at most every few minutes, whoever is looking. */
async function seats() {
  "use cache";
  cacheLife("minutes");
  return founderSeats();
}

/** GET /api/founder-seats: how many founder cards are still for sale. */
export async function GET() {
  const found = await seats();
  return Response.json(found ?? { offline: true });
}
