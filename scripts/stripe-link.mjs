// Creates what the game sells, and prints the address of each Stripe Payment
// Link with the variable to put it in:
//
//   a kebab, €9, once                        NEXT_PUBLIC_KEBAB_LINK
//   a founder card of your own, €27, once    NEXT_PUBLIC_FOUNDER_LINK
//
//   bun stripe:link
//
// It reads STRIPE_SECRET_KEY from .env.local, unless one is already set in the
// shell. Run it again and it finds what it made the first time instead of
// making it twice. A test key makes test links; a live key makes the real ones.

const key = process.env.STRIPE_SECRET_KEY;
if (!key) {
  console.error("STRIPE_SECRET_KEY is missing. Run `vercel env pull` first.");
  process.exit(1);
}

const SITE = "https://kebab.weshipit.today";

/** A text field on the checkout page. Stripe allows three. */
const field = (key, label, max, optional) => ({
  key,
  type: "text",
  optional,
  label: { type: "custom", custom: label },
  text: { maximum_length: max },
});

const ITEMS = [
  {
    key: "kebab",
    env: "NEXT_PUBLIC_KEBAB_LINK",
    cents: 900, // a kebab at midi, as in src/game/balance.ts
    name: "Un kebab",
    description:
      "Un vrai kebab pour celui qui a fait Kebab Profitable. A real kebab for whoever made Kebab Profitable.",
    // The name on the leaderboard, for whoever wants to be thanked by it.
    fields: [field("pseudo", "Pseudo", 16, true)],
  },
  {
    key: "fondateur",
    env: "NEXT_PUBLIC_FOUNDER_LINK",
    cents: 2700, // three kebabs
    name: "Ta carte de fondateur",
    description:
      "Ton portrait en pixel art et ta carte jouable dans Kebab Profitable. Your pixel-art portrait and your playable card in Kebab Profitable.",
    // Enough to start drawing; the rest is asked by the form below.
    fields: [field("nom", "Nom sur la carte / Name on the card", 40, false), field("x", "Compte X", 30, true)],
    // Straight to the Notion form that asks for the photo, the perk and the
    // flaw, and files each answer in the founder-card database.
    redirect: "https://flexbox.notion.site/431f478bcb8c8178b24ad4a924873385",
    // Ten cards ever, Patrick's included: FOUNDER_SEATS in src/lib/site.ts.
    seats: 10,
  },
];

/** Stripe takes forms, with nested keys written a[b][c]. */
function form(value, prefix = "", out = new URLSearchParams()) {
  for (const [k, v] of Object.entries(value)) {
    const name = prefix ? `${prefix}[${k}]` : k;
    if (v !== null && typeof v === "object") form(v, name, out);
    else out.append(name, String(v));
  }
  return out;
}

async function stripe(method, path, body) {
  const query = method === "GET" && body ? `?${form(body)}` : "";
  const res = await fetch(`https://api.stripe.com/v1/${path}${query}`, {
    method,
    headers: { Authorization: `Bearer ${key}` },
    body: method === "POST" ? form(body) : undefined,
  });
  const json = await res.json();
  if (!res.ok) throw new Error(`${method} ${path}: ${json.error?.message ?? res.status}`);
  return json;
}

async function price(item) {
  const found = await stripe("GET", "prices", { lookup_keys: [item.key], active: true });
  if (found.data[0]) return found.data[0];
  const product = await stripe("POST", "products", {
    name: item.name,
    description: item.description,
  });
  return stripe("POST", "prices", {
    product: product.id,
    unit_amount: item.cents,
    currency: "eur",
    lookup_key: item.key,
  });
}

async function link(item, priceId, existing) {
  const found = existing.find((l) => l.metadata?.item === item.key);
  if (found) return found;
  return stripe("POST", "payment_links", {
    line_items: [{ price: priceId, quantity: 1 }],
    metadata: { item: item.key },
    // Back to the title, where Chef says thank you, unless the item has a
    // form to fill in first.
    after_completion: {
      type: "redirect",
      redirect: { url: item.redirect ?? `${SITE}/?merci=${item.key}` },
    },
    custom_fields: item.fields,
  });
}

/**
 * Stops the link selling once `seats` cards are sold, counting the sales made
 * before it had a limit. Stripe stops at its own count of completed sessions,
 * which may leave those out, so the limit is moved by the difference.
 */
async function limit(item, l) {
  const sessions = await stripe("GET", "checkout/sessions", {
    payment_link: l.id,
    status: "complete",
    limit: 100,
  });
  const sold = sessions.data.filter((s) => s.payment_status !== "unpaid").length;
  if (sold >= item.seats) {
    await stripe("POST", `payment_links/${l.id}`, { active: false });
    console.log(`      ${sold} sold: all ${item.seats} seats taken, the link no longer sells`);
    return;
  }
  const set = (n) =>
    stripe("POST", `payment_links/${l.id}`, { restrictions: { completed_sessions: { limit: n } } });
  let updated = await set(item.seats);
  const counted = updated.restrictions?.completed_sessions?.count ?? 0;
  if (counted !== sold) updated = await set(Math.max(1, item.seats - sold + counted));
  const { count, limit: max } = updated.restrictions.completed_sessions;
  console.log(`      ${sold} sold, ${item.seats - sold} left: Stripe stops at ${max} (counts ${count})`);
}

const existing = (await stripe("GET", "payment_links", { active: true, limit: 100 })).data;
for (const item of ITEMS) {
  const p = await price(item);
  const l = await link(item, p.id, existing);
  console.log(`${l.livemode ? "LIVE" : "TEST"}  ${item.env}=${l.url}`);
  if (item.seats) await limit(item, l);
}
