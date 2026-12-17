/*! Open Historia — a venture's price tiers, and what a release does © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "App and other businesses should have several tiers instead of just %: so a tier 1 (named whatever) £0, tier 2
// (premium) 5, a track of users between and maybe option to add other tiers" and "if you release a version of an App, it
// should see a boost in subs, perhaps good PR" (HazePURPLEx, 2026-12-17).
//
//   tiers    [{ name, price, share }], cheapest first. `share`: the percent of its audience on it; the cheapest takes
//            whoever is on no other. `subscription` and `paying` (ventures.js tradeOf) are worked out from them, so
//            every sum made of those two still holds: the price its payers pay on average, and how many pay.
//   release  a fix, an update or a big version, and how it goes down: worked out from its own id and date, so the time
//            skip can be told beforehand what the game will file.
//
// Pure, and imports nothing of ventures.js (which imports this).

export const TIERS_MOST = 6;
export const PAYING_USUAL = 5;
export const FREE_TIER = "Free";
export const PAID_TIER = "Premium";
export const PAID_USUAL = 5;

const list = (value) => (Array.isArray(value) ? value : []);
const oneLine = (value, most = 40) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const fold = (value) => oneLine(value).toLowerCase();
const cents = (value) => Math.round((Number(value) || 0) * 100) / 100;
const part = (value) => Math.round(Math.min(100, Math.max(0, Number(value) || 0)) * 10000) / 10000;
const said = (value) => String(value ?? "").trim() !== "" && Number.isFinite(Number(value));

// The share of its audience a tier draws in the end, by quality, by what it asks over the cheapest, by what is being said
// of it (`buzz`), and less for each tier above the first paid one.
const TIER_STEP = 0.4;
const drawOf = (over, rank, { quality = 50, buzz = 0 } = {}) => part(
  PAYING_USUAL * (Math.max(0, quality) / 50) * Math.min(2, Math.max(0.25, Math.sqrt(PAID_USUAL / Math.max(0.5, over)))) * TIER_STEP ** rank * Math.max(0.5, 1 + buzz / 2),
);
export const drawsOf = (tiers, how = {}) => tiers.map((tier, index) => (index === 0 ? 0 : drawOf(tier.price - tiers[0].price, index - 1, how)));

export const normalizeTiers = (raw, how = {}) => {
  const seen = new Set();
  const rows = [];
  for (const entry of list(raw)) {
    const name = oneLine(entry?.name);
    if (!name || seen.has(fold(name))) continue;
    seen.add(fold(name));
    rows.push({ name, price: cents(Math.max(0, Number(entry.price) || 0)), share: said(entry.share) ? part(entry.share) : null });
  }
  const tiers = rows.map((row, index) => ({ row, index })).sort((a, b) => a.row.price - b.row.price || a.index - b.index).slice(0, TIERS_MOST).map(({ row }) => row);
  if (!tiers.length) return [];
  const draws = drawsOf(tiers, how);
  let left = 100;
  for (let at = tiers.length - 1; at > 0; at -= 1) {
    tiers[at] = { ...tiers[at], share: part(Math.min(left, tiers[at].share ?? draws[at])) };
    left -= tiers[at].share;
  }
  tiers[0] = { ...tiers[0], share: part(left) };
  return tiers;
};
// From before there were tiers: a subscription some of them pay is a free tier and a paid one; one they all pay, that alone.
export const tiersFromSubscription = (subscription, paying) => {
  if (!(subscription > 0)) return [];
  return normalizeTiers(paying >= 100 ? [{ name: "Subscription", price: subscription }] : [{ name: FREE_TIER, price: 0 }, { name: PAID_TIER, price: subscription, share: paying > 0 ? paying : PAYING_USUAL }]);
};
export const USUAL_TIERS = Object.freeze([Object.freeze({ name: FREE_TIER, price: 0 }), Object.freeze({ name: PAID_TIER, price: PAID_USUAL })]);

// What its payers pay on average a month, and the percent who pay: { subscription, paying }.
export const paidOf = (tiers) => {
  const paid = tiers.filter((tier) => tier.price > 0);
  const paying = paid.reduce((sum, tier) => sum + tier.share, 0);
  return { paying: part(paying), subscription: paying > 0 ? cents(paid.reduce((sum, tier) => sum + tier.price * tier.share, 0) / paying) : paid[0]?.price || 0 };
};
// What `customers` of them pay in all over `months`.
export const tierTakings = (tiers, customers, months) => Math.max(0, customers) * months * tiers.reduce((sum, tier) => sum + (tier.price * tier.share) / 100, 0);
// How many are on each, whole people who add up to the audience.
export const tierUsers = (tiers, audience) => {
  let left = Math.max(0, Math.round(audience));
  const rows = tiers.map((tier, index) => {
    if (index === 0) return { ...tier, users: 0 };
    const users = Math.min(left, Math.round((audience * tier.share) / 100));
    left -= users;
    return { ...tier, users };
  });
  if (rows.length) rows[0].users = left;
  return rows;
};

// A subscription price or a paying share set by itself ("subscription: 6", "paying: 20"), on one with tiers: the price
// goes to its first paid tier, the share is dealt among the paid ones as it was.
export const withPaid = (tiers, { subscription, paying } = {}) => {
  let next = tiers.map((tier) => ({ ...tier }));
  if (subscription !== undefined) {
    if (!(subscription > 0)) return [];
    const at = next.findIndex((tier) => tier.price > 0);
    if (at < 0) next = next.length ? [...next, { name: PAID_TIER, price: subscription }] : tiersFromSubscription(subscription, paying);
    else next[at].price = subscription;
  }
  if (paying !== undefined && next.length) {
    const wanted = part(paying);
    if (next[0].price > 0 && wanted < 100) next = [{ name: FREE_TIER, price: 0 }, ...next];
    if (next[0].price === 0 && wanted >= 100) next = next.slice(1);
    const paid = next.filter((tier) => tier.price > 0);
    const had = paid.reduce((sum, tier) => sum + (tier.share || 0), 0);
    next = next.map((tier) => (tier.price > 0 ? { ...tier, share: had > 0 ? ((tier.share || 0) / had) * wanted : wanted / paid.length } : tier));
  }
  return normalizeTiers(next);
};

// "Free 0, Premium 5, Pro 12 (2%)": the whole set, in one field. One kept by name keeps its people; null where none reads.
export const readTiers = (text, { tiers = [], ...how } = {}) => {
  const rows = String(text ?? "").split(/[;/]|,(?=\s*\p{L})/u).map((entry) => {
    const share = entry.match(/\(?\s*([\d.]+)\s*%\s*\)?/);
    const rest = entry.replace(share?.[0] ?? "", " ");
    // (The price is the sum with a currency on it, or after the colon, or the last number: "Tier 2: £5" is no tier called
    // "Tier" at 2.)
    const plain = rest.replace(/,(?=\d{3}\b)/g, "");
    const price = plain.match(/(?<=[£$€]\s*)\d+(?:\.\d+)?/) || plain.match(/(?<=[:=]\s*)\d+(?:\.\d+)?/) || [...plain.matchAll(/\d+(?:\.\d+)?/g)].at(-1);
    const name = oneLine(plain.slice(0, price ? price.index : undefined).replace(/[£$€:=()\s-]+$/u, ""));
    if (!name || (!price && fold(name) !== "free")) return null;
    const kept = tiers.find((tier) => fold(tier.name) === fold(name));
    return { name: kept?.name || name, price: price ? Number(price[0]) : 0, ...(share ? { share: Number(share[1]) } : kept ? { share: kept.share } : {}) };
  }).filter(Boolean);
  return rows.length ? normalizeTiers(rows, how) : null;
};

// A period's moves: those who joined start on the cheapest, those who left went from every tier alike, and each tier
// then goes a part of the way to what it draws. { tiers, up, down, rows: [{ name, users, change }] }.
const SETTLES_A_MONTH = 0.35;
export const moveTiers = (tiers, { was = 0, now = 0, days = 0, quality = 50, buzz = 0 } = {}) => {
  if (!tiers.length) return { tiers, up: 0, down: 0, rows: [] };
  const before = tierUsers(tiers, was);
  const months = Math.max(0, days) / 30;
  const pace = 1 - (1 - SETTLES_A_MONTH) ** months;
  const thin = now > was && now > 0 ? was / now : 1;
  const draws = drawsOf(tiers, { quality, buzz });
  const shares = tiers.map((tier, index) => (index === 0 ? null : tier.share * thin + (draws[index] - tier.share * thin) * pace));
  const next = normalizeTiers(tiers.map((tier, index) => ({ ...tier, share: shares[index] })));
  const after = tierUsers(next, now);
  const stayed = was > 0 ? Math.min(1, now / was) : 1;
  let up = 0;
  let down = 0;
  after.forEach((tier, index) => {
    if (index === 0) return;
    const moved = tier.users - Math.round(before[index].users * stayed);
    if (moved > 0) up += moved; else down -= moved;
  });
  return { tiers: next, up, down, rows: after.map((tier, index) => ({ name: tier.name, users: tier.users, change: tier.users - before[index].users })) };
};

// --- Releases --------------------------------------------------------------------------------------------
export const RELEASE_SIZES = Object.freeze(["fix", "update", "big"]);
const SIZE_LABELS = {
  online: { fix: "Fix", update: "Update", big: "Big version" },
  place: { fix: "Special", update: "New menu or line", big: "Refit" },
  client: { fix: "Small extra", update: "New service", big: "Relaunch" },
};
export const sizeLabels = (type) => SIZE_LABELS[type] || SIZE_LABELS.online;
export const sizeOf = (value) => {
  const word = fold(value);
  if (RELEASE_SIZES.includes(word)) return word;
  if (/^(small|patch|bug ?fix|hotfix|minor|special)$/.test(word)) return "fix";
  if (/^(major|big version|large|refit|relaunch|new version)$/.test(word)) return "big";
  return "update";
};
// How long each takes to make, for the day offered where none is given.
export const SIZE_DAYS = Object.freeze({ fix: 3, update: 14, big: 45 });
export const VERDICTS = Object.freeze({ flop: "badly received", fine: "went down fine", good: "well received", hit: "a hit" });
const BURST = { fix: 0.005, update: 0.03, big: 0.1 };
const FINDS = { fix: 0.1, update: 0.5, big: 1.5 };
const BUZZ = { fix: 0.1, update: 0.5, big: 1 };
const LIFT = { flop: -0.5, fine: 0.4, good: 1, hit: 2 };
const chance = (text) => {
  let hash = 2166136261;
  for (const letter of String(text)) hash = Math.imul(hash ^ letter.codePointAt(0), 16777619);
  return ((hash ^ (hash >>> 15)) >>> 0) / 4294967296;
};
// What a release does to one of this quality and size: { verdict, users, quality, buzz }. `seed`: what its kind finds a
// month by itself. A fix never goes badly; a poor product's big version may.
export const releaseEffect = (release, { quality = 50, audience = 0, seed = 0 } = {}) => {
  const size = sizeOf(release?.size);
  const score = (Math.min(100, Math.max(0, quality)) / 100) * 0.7 + chance(`${release?.id}|${release?.date}`) * 0.6;
  const verdict = score < 0.35 && size !== "fix" ? "flop" : score < 0.7 ? "fine" : score < 1 ? "good" : "hit";
  const lift = LIFT[verdict];
  return {
    verdict,
    users: Math.round((audience * BURST[size] + seed * FINDS[size]) * lift),
    quality: verdict === "flop" ? -2 : size === "big" ? 3 : 1,
    buzz: Math.round(BUZZ[size] * lift * 100) / 100,
  };
};
// What is being said of it fades by half in three weeks, and never passes these.
export const BUZZ_MOST = 2;
const BUZZ_HALF_DAYS = 21;
export const buzzAfter = (buzz, days) => {
  const left = (Number(buzz) || 0) * 0.5 ** (Math.max(0, days) / BUZZ_HALF_DAYS);
  return Math.abs(left) < 0.05 ? 0 : Math.round(Math.min(BUZZ_MOST, Math.max(-1, left)) * 100) / 100;
};
export const buzzGrowth = (buzz) => Math.max(0.5, 1 + (Number(buzz) || 0) / 2);
export const buzzWord = (buzz) => (buzz >= 1 ? "Everyone is talking about it" : buzz >= 0.3 ? "Good press" : buzz <= -0.2 ? "Bad press" : "");
