/*! Open Historia — the player's ventures © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "If the player wants to create say a mobile game or a online youtube channel" (HazePURPLEx, 2026-12-13): his
// creative and online ventures, each with the audience it has built, kept by the game so it is never made up twice.
//
// world.ventures: { settings: { manager }, ventures: [{ id, name, kind, platform, stage, audience, quality, momentum,
//   rate, costs, team, about, notes, started, earned, releases: [{ id, date, what, status: "planned" | "out", result }],
//   history: [{ date, audience, earned }], and how it makes money and runs (tradeOf) }] }
//
// The AI says what happens: the Advisor starts and edits them ([VENTURE] lines), and a time skip tells of what goes
// beyond the game's own sums ("venture" lines among its characterUpdates: a release that broke out, a scandal). The sums
// are the game's: each skip it grows every one out in the world by itself (growthOf), runs the ones handed to its
// manager (managed), and pays each one's money, from every way it makes it, to whoever owns it, less its costs and
// staff (settleVentures). Nothing fades for want of his work. Pure, and runs in bare node.
import { runsCompany } from "./nature/asked.js";
import { keptOf, mostOf } from "./rules/numbers.js";
import { keepLive } from "./keepLive.js";
import { parseAmount, scoreSaid, sumPer } from "./amounts.js";
import { helpsCompanies, techAtWork, withTechBoost } from "./techAtWork.js";
import { sellsMore } from "./moneyDoors.js";
import { readersFrom } from "./net/news.js";
import { putTo } from "./net/running.js";
import { statsAtWork } from "./yourStats.js";
import { withNamesFollowed } from "./companyNames.js";
import { toldOnce } from "./toldOnce.js";
import { isHisOrder } from "./hisActionLines.js";
import { aiDirectorsFor, aiRoutines } from "./ais.js";
import { lineBody, taggedLine, wordLine } from "./recordLine.js";
import { homeOf } from "./homeRise.js";
import { marketOf } from "./countryLife.js";
import { whereSaid } from "./regions/whereSaid.js";
import { addGameDays, diffGameDays, isGameDate, normalizeGameDate } from "./gameDates.js";
import { goodTimesOf, moreFor } from "./goodTimes.js";
import { occasionsOf } from "./household.js";
import { saidWhen } from "./saidDay.js";
import { KNOWN, crowdBy, growthBy, knownSaid, stayBy, supplyBy, takesBy, wageBy, workBy } from "./firmKnown.js";
import { PAYING_USUAL, USUAL_TIERS, VERDICTS, buzzAfter, buzzGrowth, buzzWord, moveTiers, normalizeTiers, paidOf, readTiers, releaseEffect, sizeLabels, sizeOf, tierTakings, tierUsers, tiersFromSubscription, withPaid } from "./ventureTiers.js";
import { doorSays } from "./doorsSay.js";
import { deskShares } from "./links/land.js";
import { powersCompanies } from "./net/power.js";
import { settledRows } from "./settledRows.js";

// Each kind: its audience as counted; what one of it brings a month in ads, streams and in-app money (its "ads" line,
// the usual for the kind); `seed`, the people a launched one of average quality finds a month with nobody behind it
// (growthOf); and `wage`, what one of its staff is paid a year in 2016 (staffOf). How else it makes money (a price to
// buy, a subscription, orders) is on every venture alike ("not just apps but other stuff too", HazePURPLEx, 2026-12-14).
const place = (kind) => ({ type: "place", unit: "regulars", rate: 0, perStaff: 0, reach: 0, churn: 0.05, ...kind });
const clients = (kind) => ({ type: "client", unit: "clients", rate: 0, seed: 0.6, churn: 0.02, ...kind });
export const VENTURE_KINDS = Object.freeze({
  youtube: { label: "YouTube channel", unit: "subscribers", rate: 0.02, seed: 100, wage: 25000, perStaff: 100000, reach: 50000000, churn: 0.02 },
  stream: { label: "Live stream", unit: "followers", rate: 0.02, seed: 50, wage: 25000, perStaff: 50000, reach: 5000000, churn: 0.03 },
  social: { label: "Social media account", unit: "followers", rate: 0.005, seed: 200, wage: 25000, perStaff: 250000, reach: 100000000, churn: 0.02 },
  podcast: { label: "Podcast", unit: "listeners", rate: 0.03, seed: 50, wage: 25000, perStaff: 50000, reach: 10000000, churn: 0.03 },
  music: { label: "Music", unit: "monthly listeners", rate: 0.005, seed: 300, wage: 25000, perStaff: 250000, reach: 50000000, churn: 0.02 },
  game: { label: "Mobile or video game", unit: "active players", rate: 0.05, seed: 300, wage: 35000, perStaff: 10000, reach: 30000000, churn: 0.05 },
  app: { label: "App", unit: "active users", rate: 0.04, seed: 200, wage: 35000, perStaff: 5000, reach: 30000000, churn: 0.05 },
  // Its readers, each of whom buys it once at its price to buy.
  book: { label: "Book", unit: "readers", rate: 0, seed: 100, wage: 25000, perStaff: 0, reach: 5000000, churn: 0 },
  newsletter: { label: "Newsletter or blog", unit: "subscribers", rate: 0.05, seed: 50, wage: 25000, perStaff: 20000, reach: 5000000, churn: 0.03 },
  shop: { label: "Online shop", unit: "customers a month", rate: 8, seed: 30, wage: 18000, perStaff: 2000, reach: 2000000, churn: 0.06 },
  // One that sells to its customers order by order (a delivery app, a café, a service): its money is its orders.
  business: { label: "Business", unit: "customers", rate: 0, seed: 20, wage: 16000, perStaff: 0, reach: 50000, churn: 0.05 },
  // PLACES ("does it feel very app based each business? how can i improve how money is made especially for other
  // businesses", HazePURPLEx, 2026-12-16): one café ran 38,000 regulars as an app runs users. Each of its locations
  // (`sites`) has room for `holds` of its customers, needs `siteStaff` and costs `siteRent` a month in rent and bills;
  // full, it grows by opening another at `siteCost`, up to `most`. `usual`: what each is paid by as it starts (tradeOf's
  // fields), filled in for a new one and what its customers expect to pay (priceOver).
  cafe: place({ label: "Café", also: ["coffee shop", "bakery", "tea room"], seed: 60, wage: 17000, holds: 800, siteStaff: 6, siteRent: 3500, siteCost: 60000, most: 2000, usual: { orders: 1.5, price: 6, unitCost: 2 } }),
  restaurant: place({ label: "Restaurant", also: ["takeaway", "diner"], seed: 120, wage: 20000, holds: 1700, siteStaff: 14, siteRent: 7000, siteCost: 180000, most: 1000, usual: { orders: 0.25, price: 35, unitCost: 11 } }),
  bar: place({ label: "Bar or pub", also: ["bar", "pub", "cocktail bar"], seed: 90, wage: 17000, holds: 1200, siteStaff: 9, siteRent: 5500, siteCost: 120000, most: 1000, usual: { orders: 0.5, price: 16, unitCost: 5 } }),
  nightclub: place({ label: "Nightclub", also: ["club", "music venue"], seed: 250, wage: 18000, holds: 4000, siteStaff: 30, siteRent: 18000, siteCost: 400000, most: 100, usual: { orders: 0.25, price: 28, unitCost: 6 } }),
  gym: place({ label: "Gym", also: ["fitness studio", "boxing gym", "health club"], unit: "members", seed: 100, wage: 20000, holds: 1500, siteStaff: 9, siteRent: 14000, siteCost: 250000, most: 1000, usual: { subscription: 30, paying: 100 } }),
  salon: place({ label: "Barber or salon", also: ["barber", "barbershop", "salon", "hairdresser", "nail bar", "tattoo studio"], seed: 40, wage: 18000, holds: 450, siteStaff: 3, siteRent: 1800, siteCost: 30000, most: 2000, usual: { orders: 0.25, price: 25, unitCost: 2 } }),
  hotel: place({ label: "Hotel", also: ["guest house", "hostel"], unit: "regular guests", seed: 60, wage: 18000, holds: 600, siteStaff: 18, siteRent: 18000, siteCost: 800000, most: 500, usual: { orders: 0.3, price: 95, unitCost: 12 } }),
  store: place({ label: "High-street shop", also: ["store", "boutique", "high street shop"], seed: 110, wage: 17000, holds: 1500, siteStaff: 5, siteRent: 5000, siteCost: 70000, most: 2000, usual: { orders: 0.2, price: 30, unitCost: 14 } }),
  // CLIENT WORK: paid a fee a month by each client (the materials' part of it not kept: `cut`), and able to take on only
  // what its people can handle: `perStaff` clients each, him counted as one of them (clientRoom). `desk`: what each of its
  // staff costs a month beside their wage. It grows by its name and by hiring.
  consultancy: clients({ label: "Consultancy", also: ["consulting firm", "advisory firm"], wage: 55000, perStaff: 1.2, desk: 400, reach: 400, usual: { subscription: 6000 } }),
  agency: clients({ label: "Creative or marketing agency", also: ["agency", "marketing agency", "creative agency", "talent agency", "pr firm", "recruitment agency"], wage: 32000, perStaff: 2, desk: 400, reach: 800, usual: { subscription: 3000 } }),
  studio: clients({ label: "Software studio", also: ["software house", "web agency", "it company"], wage: 45000, perStaff: 0.5, desk: 400, reach: 300, usual: { subscription: 15000 } }),
  practice: clients({ label: "Law or accountancy firm", also: ["law firm", "accountancy firm", "accountancy", "solicitors"], wage: 45000, perStaff: 6, desk: 500, reach: 5000, usual: { subscription: 1200 } }),
  security: clients({ label: "Security firm", also: ["security company", "private security"], wage: 24000, perStaff: 0.25, desk: 150, reach: 500, usual: { subscription: 12000 } }),
  construction: clients({ label: "Construction firm", also: ["construction company", "building firm", "builders"], wage: 32000, perStaff: 0.2, desk: 250, reach: 400, usual: { subscription: 36000, cut: 60 } }),
  trades: clients({ label: "Cleaning or trades company", also: ["cleaning company", "plumbing company", "electricians", "landscaping company"], wage: 18000, perStaff: 4.5, desk: 150, reach: 10000, seed: 3, usual: { subscription: 520 } }),
  other: { label: "Other", unit: "audience", rate: 0, seed: 0, wage: 25000, perStaff: 0, reach: 0, churn: 0 },
});
export const isPlace = (venture) => VENTURE_KINDS[venture?.kind]?.type === "place";
export const isClientWork = (venture) => VENTURE_KINDS[venture?.kind]?.type === "client";
// What a kind starts with where he or the Advisor has not said: how it is paid, its staff and their wage. {} for the rest.
export const usualOf = (kind) => {
  const entry = VENTURE_KINDS[kind];
  return entry?.usual ? { orders: 0, price: 0, unitCost: 0, subscription: 0, paying: entry.usual.subscription ? 100 : 0, cut: 100, sale: 0, staff: entry.siteStaff ?? Math.max(0, Math.ceil(1 / entry.perStaff) - 1), wage: entry.wage, ...entry.usual } : {};
};
// How far over what its customers expect it charges, 1 for no more than that: its kind's usual, a better one worth more of
// it, up to twice at quality 100. What it asks past that slows those it finds and loses more of those it has.
export const askedPrice = (venture) => (VENTURE_KINDS[venture?.kind]?.usual?.price ? Number(venture.price) || 0 : Number(venture?.subscription) || 0);
export const fairPrice = (venture) => {
  const usual = VENTURE_KINDS[venture?.kind]?.usual;
  return usual ? cents((usual.price || usual.subscription) * Math.min(2, Math.max(0.8, (Number(venture.quality) || 0) / 50))) : 0;
};
export const priceOver = (venture) => (VENTURE_KINDS[venture?.kind]?.usual ? Math.max(1, askedPrice(venture) / fairPrice(venture)) : 1);
// How many clients its people can handle, him among them: one at the least.
export const clientRoom = (venture) => (venture?.aiRun ? Infinity : Math.max(1, Math.floor(((Number(venture?.staff) || 0) + 1) * (VENTURE_KINDS[venture?.kind]?.perStaff || 0) * crowdBy(venture) * workBy(venture))));
// A place opens another by its manager when it is this full, this many days after the last, where it makes money, with no more
// than this much of what its payer holds; and the most at once, a part of those it has.
export const SITE_FULL = 0.85;
// (A month by the calendar, February's 28 days too: the books are done on fixed days of it, businessDays.js.)
export const SITE_EVERY_DAYS = 28;
export const SITE_FUNDS = 0.5;
export const SITE_PART = 0.25;
// The most its manager adds to a client firm's people in a month: a part of them, two at the least.
export const CLIENT_HIRES = 0.2;
export const VENTURE_STAGES = Object.freeze(["idea", "building", "launched", "growing", "big", "fading", "closed"]);
// The stages that earn: out in the world.
export const EARNING_STAGES = Object.freeze(["launched", "growing", "big", "fading"]);
export const MOMENTUMS = Object.freeze(["rising", "steady", "falling"]);
export const VENTURES_MOST = Object.freeze({ get ventures() { return keptOf("m-ventures"); }, releases: 40, history: 24, get openIn() { return keptOf("m-openin"); } });
// How a venture grows by itself every time skip ("Why do we have to work on stuff to even to work", HazePURPLEx,
// 2026-12-14): growthOf. Nothing fades for want of his work; one the story or he sets fading loses FADE_A_MONTH.
export const GROWTH = Object.freeze({
  // The part of its audience it adds a month at average quality, and the most that part can be however much helps it.
  rate: 0.05, cap: 0.25,
  momentum: { rising: 1.5, steady: 1, falling: 0.5 },
  promo: 2, release: 1.5,
  // His work: sessions a week on it (plans, routines, staff), each adding a quarter, to double at most.
  workEach: 0.25, workMost: 2,
});
export const FADE_A_MONTH = 0.05;
// Who it can reach where none is set (`market` 0): its kind's `reach`, about a country's worth ("no business has a
// ceiling unless you set one", review, 2026-12-16: Z-Bills could compound past the country's households).
// A place's is the room in its locations; a client firm's, what its people can handle. A limit the story set holds too.
// "The game sets a launch size from quality" ("do 1 now", HazePURPLEx, 2026-12-18, after Z-ed, quality 100, sold 214,000
// in the story and grew 820 in the game): what something out and earning, of 90 quality or more, draws at once, a
// quarter more for each point (about 86,000 at 90, 264,000 at 95, 808,000 at 100), never past everyone it can reach.
// Not for a place or client work. Once for each (`crowd`): at its launch, or, for one already out, the first time skip
// that finds it at that quality ("bring back the old auto-manage growth and the crowd at quality 90", 2026-12-21).
export const LAUNCH_CROWD_FROM = 90;
export const launchCrowd = (venture) => (Number(venture?.quality) >= LAUNCH_CROWD_FROM && !isPlace(venture) && !isClientWork(venture)
  ? Math.min(reachOf(venture) > 0 ? reachOf(venture) : Infinity, Math.round(1000 * 1.25 ** (Number(venture.quality) - 70))) : 0);
// How much of the usual trade the street of one he bought on the map has (streetTrade.js): 1 where nobody has said. Its room, and the people it needs for it, go by that.
export const streetOf = (venture) => (Number(venture?.street) > 0 ? Number(venture.street) : 1);
// How many a place's locations hold in all.
export const roomIn = (venture) => Math.round(Math.max(1, Number(venture?.sites) || 1) * (VENTURE_KINDS[venture?.kind]?.holds || 0) * streetOf(venture) * crowdBy(venture));
export const reachOf = (venture) => {
  const kind = VENTURE_KINDS[venture?.kind], crowd = crowdBy(venture);
  const room = isPlace(venture) ? roomIn(venture) : isClientWork(venture) ? Math.min(Math.round(kind.reach * crowd), clientRoom(venture)) : 0;
  // (The limit of one abroad, or of one he bought, is the game's own count; any other is the story's or his, and stands.)
  const market = venture?.market > 0 ? (venture.branchOf || venture.bought ? Math.round(venture.market * crowd) : venture.market) : 0;
  if (room) return market ? Math.min(room, market) : room;
  return market || Math.round((kind?.reach || 0) * crowd);
};
// The part of its audience that leaves a month ("Nobody ever leaves", review, 2026-12-16): its kind's `churn` at quality
// 50, a half of it at 100 and half as much again at 0; more as its price to join rises past PRICE_FREE (by the square
// root of how many times over, at most CHURN_PRICE_MOST times), and half as much again while its momentum falls.
export const CHURN_PRICE_MOST = 2;
export const churnOf = (venture) => {
  const base = VENTURE_KINDS[venture?.kind]?.churn || 0;
  if (!base) return 0;
  const quality = 1.5 - Math.min(100, Math.max(0, Number(venture.quality) || 0)) / 100;
  const cost = joinCostOf(venture);
  const price = cost > PRICE_FREE ? Math.min(CHURN_PRICE_MOST, Math.sqrt(cost / PRICE_FREE)) : 1;
  return base * quality * price * Math.min(3, priceOver(venture)) * (venture.momentum === "falling" ? 1.5 : 1) * stayBy(venture);
};
// How hard it is marketed ("Can we change the marketing to be a drop down and each one increases how much you can
// grow?", HazePURPLEx, 2026-12-16): each level multiplies its growth (`boost`), lifts the most its audience can grow
// by a month (`cap`, GROWTH.cap at most below heavy) and costs a part of its takings a week (`share`), never less than
// `floor` a week. Before levels any spend was the same doubling (standard), and an offer's name alone was a free one.
export const MARKETING_LEVELS = Object.freeze({
  none: { label: "None", boost: 1, cap: 0.25, share: 0, floor: 0 },
  light: { label: "Light", boost: 1.5, cap: 0.25, share: 0.05, floor: 100 },
  standard: { label: "Standard", boost: 2, cap: 0.25, share: 0.1, floor: 300 },
  heavy: { label: "Heavy", boost: 2.5, cap: 0.3, share: 0.2, floor: 1500 },
  national: { label: "National campaign", boost: 3, cap: 0.35, share: 0.35, floor: 5000 },
});
// A level by its exact key or name ("national campaign", "Heavy"); "" for none said.
export const marketingLevelOf = (value) => {
  const said = String(value ?? "").trim().toLowerCase().replace(/\s+/g, " ");
  if (!said) return "";
  if (MARKETING_LEVELS[said]) return said;
  if (["off", "no", "stopped", "ended", "-"].includes(said)) return "none";
  return Object.keys(MARKETING_LEVELS).find((key) => MARKETING_LEVELS[key].label.toLowerCase() === said) || "";
};
// Its level: as he chose (`marketing`); else its manager's choice for one run by its manager (`autoMarketing`,
// managed); else, from before levels, standard for one with a spend a week; else none.
export const marketingOf = (venture) => venture?.marketing || (venture?.auto && venture?.autoMarketing) || (venture?.promoSpend > 0 ? "standard" : "none");
// What its marketing costs a week at what it takes a week (`takings`).
export const marketingWeekly = (venture, takings = 0) => {
  // One from before levels, with its spend a week and none chosen: that spend, as it always paid.
  if (!venture?.marketing && venture?.promoSpend > 0) return cents(venture.promoSpend);
  const level = MARKETING_LEVELS[marketingOf(venture)];
  return level.share ? cents(Math.max(level.floor, level.share * Math.max(0, takings))) : 0;
};
// The share of its audience who pay a subscription where nobody has said.
export { PAYING_USUAL };
// The stages that grow by themselves.
export const GROWING_STAGES = Object.freeze(["launched", "growing", "big"]);
// Its staffing need ("what is the point of having staff?", HazePURPLEx, 2026-12-16): one that does not sell order by
// order needs one of its staff for each `perStaff` of its audience (its kind's; its COO's capacity stretches it), none
// below that. Short of them its growth falls with the share it has (never below STAFF_SHORT_GROWTH of itself) and its
// quality slips, up to QUALITY_SLIP_A_MONTH points a month with nobody; staff past the need are work on it (workOn).
export const STAFF_SHORT_GROWTH = 0.2;
// The quality a business loses for each month that finds its bills unpaid. (It was for each time skip; the books are done four times a
// month now, businessDays.js, and four times as fast as this was meant a café that was a week short of money had nobody left in it.)
export const UNPAID_QUALITY = 2;
// The most it can owe: so many months of what it costs to run. Nobody gives it more credit than that. (An empty club ran up £966,000.)
export const CREDIT_MONTHS = 3;
export const QUALITY_SLIP_A_MONTH = 3;
// One an AI of his runs (`aiRun`, withAiStaff) needs nobody, however big it grows, and is short of nobody: the AI does the
// work its staff would. Never a place people visit.
export const staffNeeded = (venture, boost = NO_BOOST) => {
  if (venture?.aiRun && !isPlace(venture)) return 0;
  const per = VENTURE_KINDS[venture?.kind]?.perStaff || 0, able = (boost?.capacity || 1) * workBy(venture);
  // A place's locations each need their own; a client firm's clients, all it has but what he does himself.
  if (isPlace(venture)) return GROWING_STAGES.includes(venture.stage) ? Math.ceil((Math.max(1, Number(venture.sites) || 1) * VENTURE_KINDS[venture.kind].siteStaff * streetOf(venture)) / able) : 0;
  if (isClientWork(venture)) return GROWING_STAGES.includes(venture.stage) ? Math.max(0, Math.ceil((Number(venture.audience) || 0) / (per * able * crowdBy(venture))) - 1) : 0;
  if (!per || venture?.orders > 0 || !GROWING_STAGES.includes(venture?.stage)) return 0;
  return Math.min(Math.floor(Math.max(0, Number(venture.audience) || 0) / (per * able)), staffItCanPay(venture));
};
// Never more of them than STAFF_PART of what it takes would pay ("not checked: apps and games … they lose money when they are big",
// business-rework/plan.md): one for every 5,000 users costs five times what 5,000 users bring, so every app, game and channel with a
// manager grew until it was bankrupt, at any size. A small one he runs by himself; one that earns gets its people as it earns them.
export const STAFF_PART = 0.5;
const staffItCanPay = (venture) => { const wage = wagePaid(venture) / 12; return wage > 0 ? Math.floor((businessTrade(venture, 30).revenue * STAFF_PART) / wage) : Infinity; };
// The share of its need its staff meet, 0 to 1 (1 where it needs nobody).
export const staffCover = (venture, boost = NO_BOOST) => {
  const need = staffNeeded(venture, boost);
  return need ? Math.min(1, (Number(venture.staff) || 0) / need) : 1;
};
// Orders a week one of its staff serves, and what he alone can where it keeps staff and has none.
export const ORDERS_PER_STAFF = 250;
export const SOLO_ORDERS = 50;
// Run by JAX (or whoever the scenario names: settings.manager): an update every this many days.
export const AUTO_UPDATE_DAYS = 14;

// How many of his companies may supply one.
const SUPPLIERS_MOST = 6;
const list = (value) => (Array.isArray(value) ? value : []);
const oneLine = (value, most = 200) => String(value ?? "").replace(/\s{2,}|[^\S ]/g, " ").trim().slice(0, most).trim();
const fold = (value) => oneLine(value, 120).toLowerCase();
const dateOf = (value) => { const said = oneLine(value, 20); return isGameDate(said) ? normalizeGameDate(said) : ""; };
const cents = (value) => Math.round((Number(value) || 0) * 100) / 100;
const whole = (value) => Math.max(0, Math.round(Number(value) || 0));
const slug = (value) => fold(value).replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 40);
const newId = (prefix) => `${prefix}-${globalThis.crypto?.randomUUID?.().slice(0, 8) || Math.random().toString(36).slice(2, 10)}`;

// A kind as the record names it: its key ("youtube") or its label ("YouTube channel"), exactly; nothing guessed from
// words (HazePURPLEx's rule: exact ids and names only). "" for anything else.
export const kindOf = (value) => {
  // (Its accents aside: "cafe" for "Café". A place or a client firm also by the other exact names listed for it, `also`.)
  const plain = (text) => String(text).normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const said = plain(fold(value));
  if (Object.hasOwn(VENTURE_KINDS, said)) return said;
  return Object.keys(VENTURE_KINDS).find((key) => plain(VENTURE_KINDS[key].label) === said || list(VENTURE_KINDS[key].also).includes(said)) || "";
};
const stageOf = (value) => (VENTURE_STAGES.includes(fold(value)) ? fold(value) : "");
const momentumOf = (value) => (MOMENTUMS.includes(fold(value)) ? fold(value) : "");
// ("+20", "£1.2 million", "3bn", and a count with its people after it: "30 staff".)
const numberOf = (value) => {
  const said = String(value ?? "").trim(), sign = /^[+-]/.test(said) ? said[0] : "", rest = sign ? said.slice(1) : said;
  const read = parseAmount(rest), found = Number.isFinite(read) ? read : parseAmount(rest.replace(/^([\d.,]+)\s+(?!thousand|million|billion)\p{L}{3,}$/iu, "$1"));
  return Number.isFinite(found) ? (sign === "-" ? -found : found) : null;
};

// (Cut at a word: "…every tier, readi" was read as the whole of it.)
const WHAT_MOST = 240;
const whatOf = (value) => {
  const said = oneLine(value, 600);
  return said.length > WHAT_MOST ? `${said.slice(0, WHAT_MOST - 1).replace(/\s+\S*$/, "")}…` : said;
};
const yes = (value) => value === true || /^(yes|true|on|y|private|test)$/i.test(String(value ?? "").trim());
const normalizeRelease = (raw) => {
  const what = whatOf(raw?.what ?? raw?.name);
  if (!what) return null;
  return { id: oneLine(raw.id, 60) || `rel-${slug(what)}`, date: dateOf(raw.date), what, status: raw.status === "out" ? "out" : "planned", result: oneLine(raw.result, 240),
    ...(raw.size ? { size: sizeOf(raw.size) } : {}),
    // A test build, a demo, a build sent to one person: nobody else gets it, so it brings nobody and launches nothing.
    ...(yes(raw.test) ? { test: true } : {}),
    // Shipped today, before any skip: what it does is worked out by the next one.
    ...(raw.due === true && raw.status === "out" ? { due: true } : {}),
    // What it did, once out (ventureTiers.js releaseEffect): people it brought, those who moved up a tier, how it went down.
    ...(raw.did && Object.hasOwn(VERDICTS, raw.did.verdict) ? { did: { verdict: raw.did.verdict, users: Math.round(Number(raw.did.users) || 0), up: Math.round(Number(raw.did.up) || 0) } } : {}) };
};
// --- Its launch ------------------------------------------------------------------------------------------
// Going public is his decision, kept on its own and apart from its releases ("WHY THE FUCK IS IT RELEASED THEN JAX",
// HazePURPLEx, 2026-12-17: the test build of Z-Booking went to one person on 18 February, any release of one still being
// built counted as its launch, and 415 strangers had it, with its launch on hold in writing). While it is being made:
//
//   launch   "" no day yet; a date, when the game puts it out; "hold", kept back until he says (`launchHold`: until what)
//
// Nothing else launches it: not a release, not a test build, not a time skip.
export const PRE_LAUNCH = Object.freeze(["idea", "building"]);
export const beforeLaunch = (venture) => PRE_LAUNCH.includes(venture?.stage);
const launchWord = (venture) => (VENTURE_KINDS[venture?.kind]?.type === "place" ? "Opening" : "Launch");
const isLaunch = (release) => ["launch", "opening"].includes(fold(release?.what)) && !yes(release?.test);
const launchOf = (raw, releases) => {
  if (!PRE_LAUNCH.includes(stageOf(raw.stage) || "idea")) return { releases };
  if (raw.launch !== undefined) {
    const launch = raw.launch === "hold" ? "hold" : dateOf(raw.launch);
    return { releases, launch, ...(launch === "hold" && oneLine(raw.launchHold, 160) ? { launchHold: oneLine(raw.launchHold, 160) } : {}) };
  }
  // A save from before: its launch was the planned release of that name.
  const planned = releases.find((rel) => rel.status === "planned" && isLaunch(rel));
  return { releases: planned ? releases.filter((rel) => rel !== planned) : releases, launch: planned?.date || "" };
};
// "now", a day, "hold" ("hold until she approves", "on hold: the licence"), or "none" for no day: { launch, hold } or null.
const launchSaid = (value, today) => {
  const said = oneLine(value, 200);
  if (!said) return null;
  if (/^(now|today|immediately|live|yes)\b/i.test(said) || (isGameDate(today) && dateOf(said) && diffGameDays(dateOf(said), today) >= 0)) return { launch: "now" };
  if (/^(none|no|not set|unset|cancel(led)?|off|-)$/i.test(said)) return { launch: "" };
  const held = said.match(/^(?:on |put on |keep on )?(?:hold|held|paused?|wait(?:ing)?)\b[\s:,;–—-]*(.*)$/i);
  if (held) return { launch: "hold", hold: held[1].replace(/^until\s+/i, "") };
  return saidWhen(said, today) ? { launch: saidWhen(said, today) } : null;
};
// Out in the world from today, with its launch as a release whose effect the next skip works out.
const goneLive = (venture, date, releaseId = newId("rel")) => {
  const { launch: _launch, launchHold: _hold, ...rest } = venture;
  return { ...rest, stage: "launched", releases: [...list(venture.releases), { id: releaseId, what: launchWord(venture), date, status: "out", due: true }] };
};
export const withLaunch = (record, id, said, { date = "" } = {}) => {
  const v = normalizeVentures(record);
  const meant = launchSaid(said, date);
  if (!meant) return v;
  return normalizeVentures({ ...v, ventures: v.ventures.map((venture) => (venture.id !== id || !beforeLaunch(venture) ? venture
    : meant.launch === "now" ? goneLive(venture, date) : { ...venture, stage: "building", launch: meant.launch, launchHold: meant.hold || "" })) });
};
// How it stands with its launch, as the AI is told it.
// i18n-ignore: the model's words, never shown.
export const launchText = (venture) => (!beforeLaunch(venture) ? "" : venture.launch === "hold" ? `its launch is ON HOLD${venture.launchHold ? ` until ${venture.launchHold}` : " until he says"}`
  : venture.launch ? `launches on ${venture.launch}` : "no launch day: it goes out only when he says so");
// A release of one out already, dated today or before, is out today; any other waits for its day.
export const shippedToday = (venture, rel, today) => !beforeLaunch(venture) && isGameDate(today) && isGameDate(rel?.date) && diffGameDays(rel.date, today) >= 0;
export const withPlannedRelease = (record, id, values, { date = "" } = {}) => {
  const venture = normalizeVentures(record).ventures.find((one) => one.id === id);
  return venture ? withRelease(record, id, { ...values, ...(shippedToday(venture, values, date) ? { status: "out", due: true } : { status: "planned" }) }) : normalizeVentures(record);
};

// Releases kept with one id each: a later one sharing an earlier one's id gets its own.
// The words a release is known by: those before its first dash, bracket or clause, each cut to its first five letters
// ("automated" and "automatic" one word), with any number kept whole ("v2"). The same words, the same release.
const RELEASE_FILLER = new Set(["the", "and", "for", "with", "its", "new", "from", "into"]);
const releaseWords = (what) => {
  const head = String(what || "").toLowerCase().split(/\s[—–-]\s|[(;:,]/)[0];
  return [...new Set(head.split(/[^a-z0-9]+/).filter((word) => /\d/.test(word) || (word.length >= 3 && !RELEASE_FILLER.has(word))).map((word) => (/\d/.test(word) ? word : word.slice(0, 5))))].sort().join(" ");
};
// One already listed that `what` tells again: the same words, or the same head in other words, within RELEASE_AGAIN_DAYS
// of `date` ("automated vetting (interviews removed)" filed three times in Fate London, each a new boost; HazePURPLEx,
// 2026-12-15).
export const RELEASE_AGAIN_DAYS = 60;
const sameReleaseAt = (releases, what, date) => {
  const exact = releases.findIndex((rel) => fold(rel.what) === fold(what));
  if (exact >= 0) return exact;
  const words = releaseWords(what);
  if (!words) return -1;
  return releases.findIndex((rel) => releaseWords(rel.what) === words && (!isGameDate(rel.date) || !isGameDate(date) || Math.abs(diffGameDays(rel.date, date)) <= RELEASE_AGAIN_DAYS));
};
const uniqueIds = (releases) => {
  const seen = new Set();
  return releases.map((rel, index) => {
    const id = seen.has(rel.id) ? `${rel.id}-${index}` : rel.id;
    seen.add(id);
    return id === rel.id ? rel : { ...rel, id };
  });
};
export const ABOUT_MOST = 600;
// Its notes: one line each, kept one under another. "Everytime i want to put a note to say "privacy etc" it just
// deletes it and replaces with next" (HazePURPLEx, 2026-12-18): a note the Advisor files is added to the ones before it
// (withNote), where it was one line of 400 characters, each new one over the last.
export const NOTES_MOST = 2400;
export const notesOf = (value) => String(value ?? "").split(/\n+/).map((line) => oneLine(line, 400)).filter(Boolean).join("\n").slice(0, NOTES_MOST).trim();
export const withNote = (notes, note) => {
  const had = notesOf(notes);
  const add = notesOf(note);
  if (!add) return had;
  const lines = had ? had.split("\n") : [];
  const fresh = add.split("\n").filter((line) => !lines.some((one) => one.toLowerCase() === line.toLowerCase()));
  return notesOf([...lines, ...fresh].join("\n"));
};
const normalizeVenture = (raw) => {
  const name = oneLine(raw?.name, 80);
  if (!name) return null;
  const kind = kindOf(raw.kind) || "other";
  const rate = Number(raw.rate);
  const { releases, ...launch } = launchOf(raw, uniqueIds(keepLive(list(raw.releases).map(normalizeRelease).filter(Boolean), VENTURES_MOST.releases, (release) => (release.status === "planned" ? 0 : 1))));
  return {
    id: oneLine(raw.id, 60) || `venture-${slug(name)}`,
    name,
    kind,
    platform: oneLine(raw.platform, 60),
    // In another country than his (ventureAbroad.js): which, where in it, and the company of his it came from. And, on one at home, where it
    // is to open at the next count.
    ...(oneLine(raw.country, 60) ? { country: oneLine(raw.country, 60), place: oneLine(raw.place, 60), branchOf: oneLine(raw.branchOf, 60) } : {}),
    // Where he put it on the map himself (placeProperty.js withBusinessAt).
    ...(raw.lng !== null && raw.lat !== null && Number.isFinite(raw.lng) && Number.isFinite(raw.lat) ? { lng: raw.lng, lat: raw.lat } : {}),
    ...(list(raw.openIn).length ? { openIn: [...new Set(list(raw.openIn).map((one) => oneLine(one, 60)).filter(Boolean))].slice(0, VENTURES_MOST.openIn) } : {}),
    stage: stageOf(raw.stage) || "idea",
    audience: whole(raw.audience),
    quality: Math.min(100, whole(raw.quality ?? 50)),
    momentum: momentumOf(raw.momentum) || "steady",
    // Money a month for one of its audience, where the kind's going rate is not right for it.
    rate: Number.isFinite(rate) && rate >= 0 && String(raw.rate ?? "").trim() !== "" ? rate : null,
    costs: cents(Math.max(0, Number(raw.costs) || 0)),
    team: oneLine(raw.team, 200),
    // What it is, in his words: told to the Advisor and the time skip with its numbers (ventureLine), and his alone once
    // written (applyVentureOps). Notes are the story's own jottings, written over as it goes ("I need a place which the
    // AI can read that says what this app is", HazePURPLEx, 2026-12-16).
    about: oneLine(raw.about, ABOUT_MOST),
    notes: notesOf(raw.notes),
    started: dateOf(raw.started),
    // Another of his it is built on, by name, and how many of that one's people have come over to it (ventureReach.js).
    ...(oneLine(raw.soldTo, 100) ? { soldTo: oneLine(raw.soldTo, 100), soldFor: cents(raw.soldFor) } : {}),
    builtOn: oneLine(raw.builtOn, 80),
    cameOver: whole(raw.cameOver),
    // What the last time skip paid in (after its costs), and how many periods in a row nothing was done on it.
    earned: cents(Number(raw.earned) || 0),
    releases,
    ...launch,
    history: list(raw.history).map((row) => ({
      date: dateOf(row?.date), audience: whole(row?.audience), earned: cents(Number(row?.earned) || 0),
      ...(isGameDate(row?.from) && whole(row.days) > 0 && Number.isFinite(row.operatingResult)
        ? { from: row.from, days: whole(row.days), operatingResult: cents(row.operatingResult) } : {}),
    })).filter((row) => row.date).slice(-VENTURES_MOST.history),
    ...withTiersPaid(tradeOf(raw, kind)),
    // A book from before every venture had its money lines earned 2 a month from each of its sales a month: kept so.
    ...(kind === "book" && raw.orders === undefined && raw.sale === undefined && !(Number.isFinite(rate) && String(raw.rate ?? "").trim() !== "") ? { rate: 2 } : {}),
    ...(raw.adFree === true ? { rate: 0 } : {}),
    // What the old rule did to one nobody worked on (a falling momentum, "fading" after three skips) undone: that rule
    // is gone, and what was done only by it with it.
    ...(Number(raw.idle) > 0 ? {
      ...(momentumOf(raw.momentum) === "falling" ? { momentum: "steady" } : {}),
      ...(stageOf(raw.stage) === "fading" && Number(raw.idle) >= 3 ? { stage: "launched" } : {}),
    } : {}),
  };
};
// How it makes money and what it takes to run, on every venture alike: how often each customer orders a week, what an
// order is worth (a business's orders default to one a week; anything else's to none), a price to buy once, a
// subscription a month and the share of its audience who pay it, the share of all that he keeps (the store's cut
// taken), what each sale or order costs to make, how many orders a week it can serve (0: no limit), how many it can
// reach where it is (0: no limit), the offer it runs and what each week of it costs, who owns it, its staff and their
// wage, and whether JAX runs it. `last`: what the last time skip came to.
const withTiersPaid = (trade) => (trade.tiers ? { ...trade, ...paidOf(trade.tiers) } : trade);
const tradeOf = (raw, kind = "business") => {
  const market = whole(raw.market);
  const number = (value, fallback = 0) => (Number.isFinite(Number(value)) && String(value ?? "").trim() !== "" ? Number(value) : fallback);
  const promo = oneLine(raw.promo, 160);
  const last = raw.last && typeof raw.last === "object" ? raw.last : null;
  const staffSaid = String(raw.staff ?? "").trim() !== "" && Number.isFinite(Number(raw.staff));
  return {
    audience: market > 0 ? Math.min(whole(raw.audience), market) : whole(raw.audience),
    orders: Math.max(0, Math.round(number(raw.orders, kind === "business" ? 1 : 0) * 100) / 100),
    // (Its price tiers, where it keeps any: what its payers pay on average and how many pay come from them.)
    ...(() => {
      if (VENTURE_KINDS[kind]?.type) return {};
      const tiers = Array.isArray(raw.tiers) && raw.tiers.length ? normalizeTiers(raw.tiers, { quality: Number(raw.quality ?? 50) }) : tiersFromSubscription(cents(Math.max(0, number(raw.subscription))), Math.min(100, Math.max(0, number(raw.paying))));
      return tiers.length ? { tiers } : {};
    })(),
    // What is being said of it since its last release, above 0 good and below 0 bad, fading (ventureTiers.js buzzAfter).
    ...(Math.abs(number(raw.buzz)) >= 0.05 ? { buzz: Math.round(Math.min(2, Math.max(-1, number(raw.buzz))) * 100) / 100 } : {}),
    subscription: cents(Math.max(0, number(raw.subscription))),
    // A subscription with no share given who pay it: the usual for a free app with a paid tier, PAYING_USUAL% (one at 0%
    // earns nothing: "the app money seeems bugged", HazePURPLEx, 2026-12-14). No subscription: none pay.
    paying: Math.min(100, Math.max(0, number(raw.paying) || (number(raw.subscription) > 0 ? PAYING_USUAL : 0))),
    // Its staff: null where nobody has said (no wages, and no limit to what it serves for want of them).
    staff: staffSaid ? whole(raw.staff) : null,
    wage: cents(Math.max(0, number(raw.wage, VENTURE_KINDS[kind]?.wage ?? 25000))),
    // Run by JAX ("we have a quatum AI that should be uselful", HazePURPLEx, 2026-12-14): the game manages it each skip.
    // The staff he ordered by an Action, whom no manager lets go while they are there (B-2).
    ...(whole(raw.staffOrder) > 0 && whole(raw.staffOrder) <= whole(raw.staff) ? { staffOrder: whole(raw.staffOrder) } : {}),
    // How many of its staff its manager took on by itself, and so may let go (companyManagement.js; BUGS.md B-26).
    ...(whole(raw.managerHired) > 0 && whole(raw.staff) > 0 ? { managerHired: Math.min(whole(raw.managerHired), whole(raw.staff)) } : {}),
    ...(dateOf(raw.letGo) ? { letGo: dateOf(raw.letGo) } : {}),
    // The day a client firm's manager last hired ahead of the work (managed).
    ...(VENTURE_KINDS[kind]?.type === "client" && dateOf(raw.hiredOn) ? { hiredOn: dateOf(raw.hiredOn) } : {}),
    ...(raw.aiRun === true && VENTURE_KINDS[kind]?.type !== "place" ? { aiRun: true } : {}),
    ...(raw.auto === true || /^(yes|true|on)$/i.test(String(raw.auto ?? "").trim()) ? { auto: true } : {}),
    // The day JAX last shipped an update to it, and the part of a new customer the last skip's growth left over.
    ...(dateOf(raw.updated) ? { updated: dateOf(raw.updated) } : {}),
    ...(raw.fractions && typeof raw.fractions === "object" ? { fractions: Object.fromEntries(
      Object.entries(raw.fractions).filter(([key, value]) => ["ordered","sold","ads","subs","making","rent","promo","fixed","payroll","stakeIn","stakeOut"].includes(key) && Number.isFinite(value) && Math.abs(value) <= 0.005001)) } : {}),
    carry: Math.min(0.999, Math.max(VENTURE_KINDS[kind]?.type === "client" ? -0.5 : 0, Number(raw.carry) || 0)),
    // Its launch crowd has come (launchCrowd, once).
    ...(raw.crowd === true ? { crowd: true } : {}),
    // The day he bought it, one that was there before him (firmsForSale.js).
    ...(dateOf(raw.bought) ? { bought: dateOf(raw.bought) } : {}),
    // What it is known for, where he has said (firmKnown.js), and those of his that supply it, by id (suppliersOf).
    ...(knownSaid(raw.known) ? { known: knownSaid(raw.known) } : {}),
    ...(list(raw.suppliedBy).length ? { suppliedBy: [...new Set(list(raw.suppliedBy).map((id) => oneLine(id, 60)).filter((id) => id && id !== raw.id))].slice(0, SUPPLIERS_MOST) } : {}),
    // What its payer could not pay of its costs last time ("A broke company runs for free", review, 2026-12-16): owed,
    // paid first at the next skip, and until then its staff walk and its quality and momentum fall (settleVentures).
    ...(Number(raw.owed) > 0 ? { owed: cents(Number(raw.owed)) } : {}),
    // The day its staff last walked out over it: once a month at most.
    ...(dateOf(raw.unpaidOn) ? { unpaidOn: dateOf(raw.unpaidOn) } : {}),
    // The part of a point of quality its want of staff has worn off and not yet taken (settleVentures).
    ...(Number(raw.wear) > 0 ? { wear: Math.min(0.999, Number(raw.wear)) } : {}),
    price: cents(Math.max(0, number(raw.price))),
    cut: Math.min(100, Math.max(0, number(raw.cut, 100))),
    capacity: whole(raw.capacity),
    market,
    promo,
    promoSpend: cents(Math.max(0, number(raw.promoSpend))),
    ...(marketingLevelOf(raw.marketing) ? { marketing: marketingLevelOf(raw.marketing) } : {}),
    ...(marketingLevelOf(raw.autoMarketing) ? { autoMarketing: marketingLevelOf(raw.autoMarketing) } : {}),
    // A price to buy it once (0: nothing to buy, only orders), and what each sale or order costs him to make or deliver.
    // A place's locations, the rent and bills of each a month, those asked to open at the next time skip, and the day the
    // last one did.
    ...(VENTURE_KINDS[kind]?.type === "place" ? {
      sites: Math.min(VENTURE_KINDS[kind].most, Math.max(1, whole(raw.sites))),
      siteRent: cents(Math.max(0, number(raw.siteRent, VENTURE_KINDS[kind].siteRent))),
      ...(Number(raw.street) > 0 ? { street: Math.round(Math.min(10, Number(raw.street)) * 1000) / 1000 } : {}),
      ...(whole(raw.opening) ? { opening: Math.min(50, whole(raw.opening)) } : {}),
      ...(dateOf(raw.openedOn) ? { openedOn: dateOf(raw.openedOn) } : {}),
    } : {}),
    sale: cents(Math.max(0, number(raw.sale))),
    unitCost: cents(Math.max(0, number(raw.unitCost))),
    owner: oneLine(raw.owner, 100),
    // Paid in cash ("if you become a criminal makes no sense to be paid into your bank account", HazePURPLEx,
    // 2026-12-14): its takings go into his wallet or its identity's, and its costs come out of it, never a bank.
    ...(raw.cash === true || /^(yes|true|cash|on)$/i.test(String(raw.cash ?? "").trim()) ? { cash: true } : {}),
    // His share of it in percent; null: by who owns it (all of it when it is his, his company's or one of his
    // identities', none when it is someone else's: ownerOf).
    stake: String(raw.stake ?? "").trim() === "" || !Number.isFinite(Number(raw.stake)) ? null : Math.min(100, Math.max(0, Number(raw.stake))),
    last: last ? {
      ...(last.flow ? {
        flow: Object.fromEntries(["opening", "organic", "campaign", "referrals", "release", "launch", "departures", "closing", "paying"].map(key => [key, whole(last.flow[key])])),
        fixed: cents(Number(last.fixed) || 0), promotion: cents(Number(last.promotion) || 0), making: cents(Number(last.making) || 0),
      } : {}),
      orders: whole(last.orders), sales: whole(last.sales), lost: whole(last.lost), revenue: cents(Number(last.revenue) || 0), spent: cents(Number(last.spent) || 0), short: cents(Number(last.short) || 0), days: whole(last.days), share: Math.min(100, Math.max(0, Number(last.share ?? 100))),
      gained: Math.round(Number(last.gained) || 0), ads: cents(Number(last.ads) || 0), sold: cents(Number(last.sold) || 0), subs: cents(Number(last.subs) || 0), ordered: cents(Number(last.ordered) || 0), wages: cents(Number(last.wages) || 0),
      ...(Number(last.rent) > 0 ? { rent: cents(Number(last.rent)) } : {}), ...(Number(last.opened) > 0 ? { opened: cents(Number(last.opened)) } : {}),
      ...(oneLine(last.auto, 300) ? { auto: oneLine(last.auto, 300) } : {}),
      ...(list(last.tiers).length ? { tiers: list(last.tiers).slice(0, 6).map((row) => ({ name: oneLine(row?.name, 40), change: Math.round(Number(row?.change) || 0) })), up: whole(last.up), down: whole(last.down) } : {}),
    } : null,
  };
};
const ventureAsIs = settledRows(normalizeVenture);
export const normalizeVentures = (raw) => {
  const source = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  const seen = new Set();
  const ventures = [];
  for (const entry of list(source.ventures)) {
    const venture = ventureAsIs(entry);
    if (!venture || seen.has(fold(venture.name))) continue;
    seen.add(fold(venture.name));
    ventures.push(venture);
  }
  // The scenario's settings: who runs a venture he hands over (`manager`: "JAX" in Fate; the panel says "Auto-manage"
  // where none is named).
  const manager = oneLine(source.settings?.manager, 40);
  const enterprise = source.enterprise;
  // `books`: the day his businesses last did their books to, and the skip that did them (businessDays.js).
  const books = isGameDate(source.books?.to) ? { to: source.books.to, ...(isGameDate(source.books.on) ? { on: source.books.on } : {}) } : null;
  // (Sixty of his at once; those he has closed make room for a new one, the oldest first.)
  return { ventures: keepLive(ventures, VENTURES_MOST.ventures, (venture) => (venture.stage === "closed" ? 1 : 0)).slice(0, VENTURES_MOST.ventures), settings: manager ? { manager } : {}, ...(books ? { books } : {}),
    ...(enterprise?.version === 1 && Array.isArray(enterprise.firms) && Array.isArray(enterprise.receipts)
      && Array.isArray(enterprise.market) ? { enterprise } : {}) };

};
export const keepsVentures = (world) => normalizeVentures(world?.ventures).ventures.length > 0;
export const findVenture = (record, name) => {
  const wanted = fold(name);
  if (!wanted) return null;
  const all = normalizeVentures(record).ventures;
  return all.find((venture) => fold(venture.name) === wanted) || null;
};

// What one of its audience is worth a month, and what the venture takes in a month at its size now (before costs).
// A company's management at work ("hacing ceo improves all profix x amount", HazePURPLEx, 2026-12-16): a director in
// one of these roles, paid a salary from the account of a company that keeps one, helps every business that company
// owns, by how good they are (rating 1 to 5; RATING_USUAL a solid hire, each figure below a usual hire's, scaled by
// rating over RATING_USUAL). Him as its director adds nothing: he is its owner already. The best of a role counts.
// growth: its growth; promo: its growth while it runs an offer or marketing; costs: off what it costs to run (staff,
// promo, making, running costs; its directors' salaries apart); release: a release's or an update's boost; capacity:
// the orders its staff serve. Nothing passes the share-of-audience cap (GROWTH.cap).
export const DIRECTOR_ROLES = Object.freeze({
  ceo: { label: "CEO", growth: 0.1 },
  cmo: { label: "CMO", promo: 0.15 },
  cfo: { label: "CFO", costs: 0.08 },
  cto: { label: "CTO", release: 0.2 },
  coo: { label: "COO", capacity: 0.2 },
});
export const RATING_USUAL = 3;
// A role by its exact name, short or written out.
const ROLE_NAMES = Object.freeze({
  ceo: "ceo", "chief executive": "ceo", "chief executive officer": "ceo", "managing director": "ceo",
  cmo: "cmo", "chief marketing officer": "cmo", "marketing director": "cmo", "head of marketing": "cmo",
  cfo: "cfo", "chief financial officer": "cfo", "finance director": "cfo", "head of finance": "cfo",
  cto: "cto", "chief technology officer": "cto", "technical director": "cto", "head of technology": "cto",
  coo: "coo", "chief operating officer": "coo", "operations director": "coo", "head of operations": "coo",
});
export const directorRoleOf = (role) => ROLE_NAMES[fold(role).replace(/\s+/g, " ")] || "";
export const ratingOf = (value) => {
  // ("5/5", as the Advisor is shown it, was a 3.)
  const rating = Math.round(Number.isFinite(Number(value)) ? Number(value) : scoreSaid(value, 5) ?? 0);
  return rating >= 1 && rating <= 5 ? rating : RATING_USUAL;
};
// A title of his own making ("add custom positions which actually have an effect on my businesses", HazePURPLEx,
// 2026-12-16): any other role may be given what it helps with, `helps`, one of these exact words. It helps as the role
// beside it does, at CUSTOM_ROLE_PART of the effect, on top of that role's own holder; the best of each counts.
export const HELPS_WITH = Object.freeze({ growth: "ceo", marketing: "cmo", costs: "cfo", releases: "cto", orders: "coo" });
export const CUSTOM_ROLE_PART = 0.5;
export const helpsOf = (value) => { const said = fold(value); return Object.hasOwn(HELPS_WITH, said) ? said : ""; };
// The job a director does: { role, part }, or null for one who helps nothing.
export const directorJob = (director) => {
  const role = directorRoleOf(director?.role);
  if (role) return { role, part: 1 };
  const helps = helpsOf(director?.helps);
  return helps ? { role: HELPS_WITH[helps], part: CUSTOM_ROLE_PART } : null;
};
// What one director does, at their rating: { role, label, text } ("growth +10%"), or null for a role that does nothing.
export const directorEffect = (director) => {
  const job = directorJob(director);
  if (!job) return null;
  const { role } = job;
  const [key, value] = Object.entries(DIRECTOR_ROLES[role]).find(([name]) => name !== "label");
  const part = Math.round(value * job.part * (ratingOf(director?.rating) / RATING_USUAL) * 100);
  const text = { growth: `growth +${part}%`, promo: `growth from marketing +${part}%`, costs: `running costs -${part}%`, release: `boost from each release and update +${part}%`, capacity: `orders served +${part}%` }[key];
  return { role, label: DIRECTOR_ROLES[role].label, text };
};
// What a company's directors do for what it owns: { growth, promo, costs, release, capacity } (multipliers), and
// `roles` (the rating counted for each). `account`: whether it keeps an account to pay them from.
// `runs`: what whoever runs it is like does for it, by their name (nature/atWork.js runsCompany).
export const companyBoost = (directors, { account = true, runs = null } = {}) => {
  let ceo = null;
  const best = {};
  const custom = {};
  if (account) {
    for (const director of list(directors)) {
      const job = directorJob(director);
      // (An AI of his at work in the role is paid nothing and rates by its tier: ais.js aiDirectorsFor.)
      if (!job || director?.name === "him" || (!(Number(director?.salary) > 0) && director?.ai !== true)) continue;
      const held = job.part === 1 ? best : custom;
      if (runs && job.role === "ceo" && director?.ai !== true && (!ceo || ratingOf(director.rating) > ratingOf(ceo.rating))) ceo = director;
      held[job.role] = Math.max(held[job.role] || 0, director?.ai === true ? Math.max(1, Math.min(10, Number(director.rating) || RATING_USUAL)) : ratingOf(director.rating));
    }
  }
  const part = (role, key) => DIRECTOR_ROLES[role][key] * (((best[role] || 0) + (custom[role] || 0) * CUSTOM_ROLE_PART) / RATING_USUAL);
  const like = ceo ? runs(ceo.name) : null;
  return {
    growth: (1 + part("ceo", "growth")) * (like?.growth || 1),
    ...(like && like.sells !== 1 ? { sells: like.sells } : {}),
    promo: 1 + part("cmo", "promo"),
    costs: 1 - part("cfo", "costs"),
    release: 1 + part("cto", "release"),
    capacity: 1 + part("coo", "capacity"),
    roles: { ...custom, ...best },
  };
};
export const NO_BOOST = Object.freeze(companyBoost([]));

export const rateOf = (venture) => (venture.rate !== null && venture.rate !== undefined ? venture.rate : VENTURE_KINDS[venture.kind]?.rate ?? 0);
// How many orders a week it can serve: as set; else, where it keeps staff, theirs (ORDERS_PER_STAFF each, or what he
// can alone with none); else no limit (Infinity). One an AI of his runs has no limit but one that is set.
export const capacityOf = (venture, boost = NO_BOOST) => {
  if (venture.capacity > 0) return venture.capacity;
  if (isPlace(venture) || venture.aiRun) return Infinity;
  if (venture.staff === null || venture.staff === undefined || !(venture.orders > 0)) return Infinity;
  return Math.floor((venture.staff > 0 ? venture.staff * ORDERS_PER_STAFF : SOLO_ORDERS) * (boost?.capacity || 1) * workBy(venture));
};
// What its staff cost for `days` (their wage a year each).
export const wagePaid = (venture) => (venture?.wage || 0) * wageBy(venture, VENTURE_KINDS[venture?.kind]?.wage);
export const wagesOf = (venture, days) => cents(((Number(venture.staff) || 0) * wagePaid(venture) * Math.max(0, days)) / 365);
// Its trade for a stretch of days at `regulars` (its audience): every way it makes money ("Regring apps, shoudn't it
// have more options", HazePURPLEx, 2026-12-14). `gained`: new customers over those days, each of whom buys it once at
// its price to buy. Sales are served before repeat orders where it can serve only so many; each sale or order costs its
// cost to make; the store's cut comes off sales, subscriptions and orders, never the ads.
// { orders, sales, lost, ads, sold, subs, ordered, revenue, promo, making, wages }.
export const businessTrade = (venture, days, regulars = venture.audience, { gained = 0, boost = NO_BOOST, post = (_, value) => cents(value) } = {}) => {
  const weeks = Math.max(0, days) / 7;
  const months = Math.max(0, days) / 30;
  // (Good times at a place, which has only so much room for regulars: so many more than those come. goodTimes.js.)
  // (`sells`: what a woman of his in business brings it, in all it sells. moneyDoors.js.)
  const customers = regulars * (isPlace(venture) ? boost?.times || 1 : 1) * (boost?.sells || 1);
  const capacity = capacityOf(venture, boost);
  const limit = capacity === Infinity ? Infinity : capacity * weeks;
  const wantedSales = venture.sale > 0 ? Math.max(0, gained) * (boost?.sells || 1) : 0;
  const sales = Math.min(wantedSales, limit);
  const wanted = Math.max(0, customers) * (venture.orders ?? 0) * weeks;
  const served = Math.min(wanted, Math.max(0, limit - sales));
  const usual = VENTURE_KINDS[venture.kind]?.usual, keep = ((venture.cut ?? 100) / 100) * takesBy(venture, usual?.price || usual?.subscription, askedPrice(venture)), supply = supplyBy(venture);
  const ads = post("ads", Math.max(0, customers) * rateOf(venture) * months * takesBy(venture));
  const sold = post("sold", sales * (venture.sale || 0) * keep);
  const subs = post("subs", (venture.tiers?.length ? tierTakings(venture.tiers, customers, months) : Math.max(0, customers) * ((venture.paying || 0) / 100) * (venture.subscription || 0) * months) * keep);
  const ordered = post("ordered", served * (venture.price || 0) * keep);
  return {
    orders: Math.round(served),
    sales: Math.round(sales),
    lost: Math.round(wanted - served + wantedSales - sales),
    ads, sold, subs, ordered,
    revenue: cents(ads + sold + subs + ordered),
    promo: post("promo", marketingWeekly(venture, weeks > 0 ? (ads + sold + subs + ordered) / weeks : 0) * weeks),
    making: post("making", (served + sales) * (venture.unitCost || 0) * supply),
    wages: wagesOf(venture, days),
    // A place's rent and bills, all its locations'; a client firm's desks.
    rent: post("rent", (isPlace(venture) ? venture.sites * venture.siteRent : isClientWork(venture) ? (Number(venture.staff) || 0) * VENTURE_KINDS[venture.kind].desk * (1 - (boost?.desks || 0)) : 0) * months * supply),
  };
};
// Who owns a business ("if the player's partner / wife owns a business; can it be run under other identities",
// HazePURPLEx, 2026-12-14), from `owners`: { him: [his name, his companies], identities: [his identities' names] }.
// "him" for none named, him or one of his companies; "identity" for one of his identities (its money in and out of
// that identity's account); "joint" for him and someone else together (half his, unless his stake says otherwise);
// "other" for anyone else (his wife, a partner): theirs to run, his only by his share.
// A company's name the same however its ending is written ("Ltd", "Limited", "Ltd.").
const firm = (value) => fold(value).replace(/[.,]/g, "").replace(/\b(limited|ltd|plc|inc|llc|co)\b/g, "").replace(/\s+/g, " ").trim();
const words = (value) => firm(value).split(" ").filter(Boolean);
export const ownerOf = (venture, owners = null) => {
  const owner = fold(venture?.owner);
  if (!owner || !owners) return "him";
  if (list(owners.identities).some((name) => fold(name) === owner)) return "identity";
  // (Also "him — he and JAX built it": a line that said more than who.)
  if (/^(him|himself|me|myself|his|he|the player|mine)$/.test(owner) || /^(him|himself|me|myself|the player|mine)\b(?!\s*(and|&|with)\b)/.test(owner)) return "him";
  const said = words(owner);
  const [player, ...companies] = list(owners.him);
  // His name, a part of it ("Zandar"), or anything carrying his whole name ("Zandar Zandarian Holdings"); one of
  // his companies however its ending is written.
  const his = words(player);
  // Him and someone else ("Zandar and Clem", "Clem & Zandar Zandarian Ltd"): theirs together.
  const together = /\s(?:and|&)\s|&|,/.test(owner);
  if (together && (his.some((word) => said.includes(word)) || companies.some((name) => firm(owner).includes(firm(name))))) return "joint";
  if (his.length && (said.every((word) => his.includes(word)) || his.every((word) => said.includes(word)))) return "him";
  if (companies.some((name) => firm(name) === firm(owner))) return "him";
  // One of his companies an identity holds: his, through it.
  if (Object.keys(owners.held || {}).some((name) => firm(name) === firm(owner))) return "him";
  return "other";
};
// Where its money goes and comes from ("Add a business bank account too", HazePURPLEx, 2026-12-14): the account of the
// company that owns it, where it keeps one (owners.accounts); the identity that owns it, or holds the company that
// does; else his own Fortune. { company } | { identity } | {}.
export const payerOf = (venture, owners = null) => {
  const owner = oneLine(venture?.owner, 100);
  if (!owner || !owners) return {};
  const account = list(owners.accounts).find((name) => firm(name) === firm(owner));
  if (account) return { company: account };
  if (ownerOf(venture, owners) === "identity") return { identity: list(owners.identities).find((name) => fold(name) === fold(owner)) || owner };
  const held = Object.entries(owners.held || {}).find(([name]) => firm(name) === firm(owner));
  return held ? { identity: held[1] } : {};
};
// The owners ownerOf and payerOf know, from his records: him (the player's name), his companies (the businesses on his
// Character sheet not held by an identity), his identities, the companies an identity holds (held: { company:
// identity }) and the companies that keep their own business account (accounts).
export const venturesOwners = (world, player = "") => {
  const character = world?.character && typeof world.character === "object" ? world.character : {};
  const identities = list(character.identities).map((entry) => oneLine(entry?.name, 100)).filter(Boolean);
  const businesses = list(character.businesses).filter((entry) => oneLine(entry?.name, 100) && !["closed", "sold"].includes(fold(entry?.status)));
  const companies = businesses.filter((entry) => !oneLine(entry?.heldBy, 100)).map((entry) => oneLine(entry.name, 100));
  const held = Object.fromEntries(businesses.filter((entry) => oneLine(entry?.heldBy, 100)).map((entry) => [oneLine(entry.name, 100), oneLine(entry.heldBy, 100)]));
  const keeping = businesses.filter((entry) => entry?.account === true || /^(yes|true|on)$/i.test(String(entry?.account ?? "")));
  const accounts = keeping.map((entry) => oneLine(entry.name, 100));
  // What each company's paid directors do for what it owns (companyBoost): only one with an account pays them.
  // (With his specialist AIs that run it, as directors at their tier's rating: ais.js aiDirectorsFor.)
  const boosts = Object.fromEntries(keeping.map((entry) => [oneLine(entry.name, 100), companyBoost([...list(entry.directors), ...aiDirectorsFor(character, entry.name)], { runs: (name) => runsCompany(world, name) })]).filter(([, boost]) => Object.keys(boost.roles).length));
  // And what the place he lives in does for the people of all that is his (homeRise.js).
  // (And which countries are doing well, for those that trade there: goodTimes.js.)
  const times = goodTimesOf(world);
  const known = { him: [oneLine(player, 100), ...companies].filter(Boolean), identities, held }, supplied = Object.entries(suppliedIn(world?.ventures, known)).map(([id, one]) => [id, one.part]);
  const tech = techAtWork(world), knows = helpsCompanies(tech);
  // (And what he is himself: Business, Leadership and his life as the Architect, yourStats.js.)
  // (And a woman of his in business, where each is: moneyDoors.js.)
  const sells = sellsMore(world, world?.ventures?.ventures);
  // (And free power, where a country's is his on the Net: net/power.js.)
  const powered = powersCompanies(world);
  // (And whoever reads the news he siphons: net/news.js.)
  const readers = readersFrom(putTo(world, "news", "siphon"));
  // (And his own offices, which hold the staff of those that work for clients: links/land.js.)
  const desks = deskShares(world, list(world?.plots).length ? list(world?.ventures?.ventures).filter((one) => isClientWork(one) && one.stage !== "closed" && Number(one.staff) > 0 && ownerOf(one, known) !== "other").map((one) => ({ id: one.id, staff: Number(one.staff), country: one.country || world?.person?.home })) : []);
  const { growth, staff, costs } = statsAtWork(world), counts = [growth, staff, costs].some((by) => by !== 1);
  return { ...known, accounts, boosts, ...(knows ? { tech, from: oneLine(world?.person?.home, 100) } : {}), ...(counts ? { self: { growth, staff, costs } } : {}), ...(Object.keys(sells).length ? { sells } : {}), ...(Object.keys(powered).length ? { powered } : {}), ...(readers > 1 ? { readers } : {}), ...(Object.keys(desks).length ? { desks } : {}), ...(doorSays("startsBigger", world) > 1 ? { launch: doorSays("startsBigger", world) } : {}), ...(supplied.length ? { supplied: Object.fromEntries(supplied) } : {}), ...(homeOf(character).staff > 1 ? { room: homeOf(character).staff } : {}), ...(marketOf(character.settings?.country) > 1 ? { market: marketOf(character.settings.country) } : {}), ...(Object.keys(times).length ? { times, home: oneLine(world?.person?.home, 100) } : {}) };
};
// What its owning company's directors do for it (companyBoost): NO_BOOST unless a company with an account owns it.
export const boostOf = (venture, owners = null) => {
  const company = payerOf(venture, owners).company;
  const boost = (company && owners?.boosts?.[company]) || NO_BOOST;
  // (A bigger country finds what is online more people; a café has its street, a firm its clients.)
  const size = venture?.country ? marketOf(venture.country) : owners?.market;
  const market = size > 1 && !VENTURE_KINDS[venture?.kind]?.type ? size : 1;
  // (What he has discovered of running a business is at work in all that is his: techAtWork.js.)
  const helped = (owners?.room > 1 || market > 1) && ownerOf(venture, owners) !== "other" ? { ...boost, capacity: (boost.capacity || 1) * (owners.room || 1), growth: (boost.growth || 1) * market } : boost;
  const supplied = owners?.supplied?.[venture?.id] || 0, powered = (ownerOf(venture, owners) !== "other" && owners?.powered?.[venture?.id]) || 0, more = moreFor(venture, owners);
  const cheaper = supplied || powered ? { ...helped, costs: (helped.costs || 1) * (1 - supplied) * (1 - powered) } : helped;
  // (Good times where it trades: so many more customers.)
  const known = owners?.tech && ownerOf(venture, owners) !== "other" ? withTechBoost(cheaper, owners.tech, { abroad: Boolean(venture?.country) && fold(venture.country) !== fold(owners.from), online: Boolean(VENTURE_KINDS[venture?.kind]) && !VENTURE_KINDS[venture.kind].type && !["business", "other"].includes(venture.kind), kind: venture?.kind === "music" ? "music" : venture?.kind === "book" ? "books" : isClientWork(venture) ? "clients" : "" }) : cheaper;
  const his = owners?.self && ownerOf(venture, owners) !== "other" ? { ...known, growth: (known.growth || 1) * owners.self.growth, capacity: (known.capacity || 1) * owners.self.staff, costs: (known.costs || 1) * owners.self.costs } : known;
  const read = owners?.readers && ownerOf(venture, owners) !== "other" ? { ...his, readers: owners.readers } : his;
  const sells = owners?.sells?.[venture?.id], sold = sells && ownerOf(venture, owners) !== "other" ? { ...read, sells: (read.sells || 1) * sells } : read;
  const housed = owners?.desks?.[venture?.id] ? { ...sold, desks: owners.desks[venture.id] } : sold;
  return more ? { ...housed, times: 1 + more } : housed;
};
// His share of a business, 0 to 1: as set, else by who owns it.
export const shareOf = (venture, owners = null) => {
  if (venture?.stake !== null && venture?.stake !== undefined) return venture.stake / 100;
  const owner = ownerOf(venture, owners);
  return owner === "other" ? 0 : owner === "joint" ? 0.5 : 1;
};
// What it makes a month at its size now, after what each sale costs, its promo and its staff (its running costs apart).
export const monthlyIncome = (venture, boost = NO_BOOST) => {
  if (!EARNING_STAGES.includes(venture.stage)) return 0;
  const month = businessTrade(venture, 30, venture.audience, { boost });
  return cents(month.revenue - (month.promo + month.making + month.wages + month.rent) * (boost?.costs || 1));
};
// What a month of it brings or takes in all, its running costs too. One not open yet earns nothing but pays its staff, as the books do
// (settleVentures): it stood at £0 a month beside a café paying £1,900 a week. Its worth doesn't go by this (companyWorth).
export const monthInAll = (venture, boost = NO_BOOST) =>
  cents(monthlyIncome(venture, boost) - ((venture.costs || 0) + (beforeLaunch(venture) ? wagesOf(venture, 30) : 0)) * (boost?.costs || 1));
export const unitOf = (venture) => VENTURE_KINDS[venture.kind]?.unit || "audience";
// --- Owning the chain ------------------------------------------------------------------------------------------------------------
// "One of your companies can supply another: the farm, the roastery, the lorries, the cafés. Each link makes the next one cheaper to
// run, up to a quarter off" (business-rework/plan.md, step 3; his yes). Each that is out and earning takes SUPPLY_EACH off what the one it
// supplies costs to run, never more than it takes in itself: a farm of one field doesn't feed two thousand cafés. The supplier keeps its
// own customers. What a company has abroad is supplied with it.
export const SUPPLY_EACH = 0.1;
export const SUPPLY_MOST = 0.25;
export const costsToRun = (venture) => { const month = businessTrade(venture, 30, venture.audience); return month.promo + month.making + month.wages + month.rent + (venture.costs || 0); };
// { "<venture id>": { part, saved, by: [{ id, name, saved }] } }: what each is saved a month by those that supply it.
export const suppliedIn = (record, owners = null) => {
  const all = list(record?.ventures), byId = new Map(all.map((venture) => [venture?.id, venture])), given = {};
  for (const head of all) {
    const from = list(head?.suppliedBy).map((id) => byId.get(id)).filter((one) => one && one.id !== head.id && EARNING_STAGES.includes(one.stage) && ownerOf(one, owners) !== "other");
    if (!from.length || !EARNING_STAGES.includes(head.stage)) continue;
    const whole = [head, ...all.filter((one) => one.branchOf === head.id && EARNING_STAGES.includes(one.stage))], cost = whole.reduce((sum, one) => sum + costsToRun(one), 0);
    if (!(cost > 0)) continue;
    const by = from.map((one) => ({ id: one.id, name: one.name, saved: Math.min(cost * SUPPLY_EACH, businessTrade(one, 30, one.audience).revenue) }));
    const part = Math.min(SUPPLY_MOST, by.reduce((sum, one) => sum + one.saved, 0) / cost);
    if (part > 0) for (const one of whole) given[one.id] = { part, saved: cents(cost * part), by };
  }
  return given;
};
export const suppliersOf = (record, venture) => { const all = list(record?.ventures); return list(venture?.suppliedBy).map((id) => all.find((one) => one.id === id && one.stage !== "closed")).filter(Boolean); };
// One it supplies, or no longer: his word on the card, or the Advisor's line.
export const withSupplier = (record, id, supplier, on = true) => {
  const v = normalizeVentures(record);
  return normalizeVentures({ ...v, ventures: v.ventures.map((venture) => (venture.id !== id ? venture : { ...venture, suppliedBy: [...list(venture.suppliedBy).filter((one) => one !== supplier), ...(on ? [supplier] : [])] })) });
};
// What it is known for, and with it what it has abroad.
export const withKnown = (record, id, known) => {
  const v = normalizeVentures(record);
  return normalizeVentures({ ...v, ventures: v.ventures.map((venture) => (venture.id === id || venture.branchOf === id ? { ...venture, known } : venture)) });
};

// --- The panel's own edits ------------------------------------------------------------------------------

// One built on another of his starts close behind it, before it is out: BUILT_ON_BEHIND quality points below, at the least.
export const BUILT_ON_BEHIND = 10;
const startedOn = (v, venture, was = null) => {
  const base = venture.builtOn ? v.ventures.find((one) => one.id !== venture.id && fold(one.name) === fold(venture.builtOn)) : null;
  if (!base) return venture.builtOn ? { ...venture, builtOn: "" } : venture;
  const fresh = fold(was?.builtOn) !== fold(base.name);
  return { ...venture, builtOn: base.name, ...(fresh ? { cameOver: 0 } : {}), ...(fresh && beforeLaunch(venture) ? { quality: Math.max(venture.quality, base.quality - BUILT_ON_BEHIND) } : {}) };
};
// Those built on one that has a new name, following it.
const renamedBase = (ventures, from, to) => (from && fold(from) !== fold(to) ? ventures.map((venture) => (fold(venture.builtOn) === fold(from) ? { ...venture, builtOn: to } : venture)) : ventures);
export const withVenture = (record, values) => {
  let v = normalizeVentures(record);
  const given = normalizeVenture({ ...values, id: values?.id || newId("venture") });
  if (!given) return v;
  const at = v.ventures.findIndex((venture) => venture.id === given.id);
  const made = startedOn(v, given, v.ventures[at]);
  if (at >= 0) v = { ...v, ventures: renamedBase(v.ventures, v.ventures[at].name, made.name) };
  // Another venture of that name already: refused, as normalizeVentures would drop one of the two.
  if (v.ventures.some((venture) => venture.id !== made.id && fold(venture.name) === fold(made.name))) return v;
  if (at < 0 && v.ventures.filter((venture) => venture.stage !== "closed").length >= mostOf("m-ventures")) return v;
  return normalizeVentures({ ...v, ventures: at < 0 ? [...v.ventures, made] : v.ventures.map((venture, index) => (index === at ? made : venture)) });
};
export const withoutVenture = (record, id) => {
  const v = normalizeVentures(record);
  return normalizeVentures({ ...v, ventures: v.ventures.filter((venture) => venture.id !== id) });
};
export const withRelease = (record, ventureId, values) => {
  const v = normalizeVentures(record);
  const made = normalizeRelease({ ...values, id: values?.id || newId("rel") });
  if (!made) return v;
  return normalizeVentures({ ...v, ventures: v.ventures.map((venture) => (venture.id === ventureId ? { ...venture, releases: [...venture.releases.filter((rel) => rel.id !== made.id), made] } : venture)) });
};
export const withoutRelease = (record, ventureId, releaseId) => {
  const v = normalizeVentures(record);
  return normalizeVentures({ ...v, ventures: v.ventures.map((venture) => (venture.id === ventureId ? { ...venture, releases: venture.releases.filter((rel) => rel.id !== releaseId) } : venture)) });
};

// --- Lines from the Advisor and the time skip ------------------------------------------------------------
//
//   [VENTURE] add | name: Zandar Plays | kind: YouTube | platform: YouTube | stage: building | costs: 20
//   [VENTURE] update | name: Zandar Plays | stage: launched | quality: 60
//   [VENTURE] release | name: Zandar Plays | what: First video: Oxford in 60 seconds | date: 2016-01-20
//   [VENTURE] remove | name: Zandar Plays
// A time skip writes them untagged, starting "venture": "venture update | name: … | audience: +350 | release: … |
// result: …". Its audience may be a change (+350, -2%) or the new total (12,400).

const TAGGED = taggedLine("VENTURES?");
const SKIP_LINE = wordLine("ventures?");
const OPS = new Set(["add", "update", "remove", "release", "set", "buy", "sell"]);
const KEY_OF = { actionid: "action", known: "knownfor", reputation: "knownfor", supplier: "suppliedby", suppliers: "suppliedby", in: "country", basedon: "builton", builtfrom: "builton", builtontop: "builton", launchday: "launch", launchdate: "launch", launches: "launch", opens: "launch", openingday: "launch", hold: "launchhold", until: "launchhold", testbuild: "test", private: "test", newwhatitis: "newabout", newdescription: "newabout", tier: "tiers", pricetiers: "tiers", plans: "tiers", pricing: "tiers", releasesize: "size", locations: "sites", branches: "sites", venues: "sites", open: "opening", openmore: "opening", rentandbills: "siterent", renteach: "siterent", fee: "subscription", clientfee: "subscription", clients: "audience", members: "audience", regulars: "audience", guests: "audience", whatitis: "about", description: "about", pricetobuy: "sale", saleprice: "sale", retailprice: "sale", rrp: "sale", sellsfor: "sale", costeach: "unitcost", costtomake: "unitcost", costperunit: "unitcost", costpersale: "unitcost", cogs: "unitcost", customers: "audience", average: "price", averageorder: "price", orderprice: "price", ordervalue: "price", margin: "cut", keeps: "cut", share: "stake", hisshare: "stake", ownership: "stake", owns: "stake", ordersaweek: "orders", perweek: "orders", promotion: "promo", offer: "promo", promocost: "promospend", promobudget: "promospend", promocosts: "promospend", marketingspend: "promospend", marketingbudget: "promospend", limit: "capacity", reach: "market", ownedby: "owner", company: "owner", subscriptionprice: "subscription", monthly: "subscription", permonth: "subscription", amonth: "subscription", payers: "paying", payingshare: "paying", paid: "paying", conversion: "paying", whopay: "paying", employees: "staff", headcount: "staff", workers: "staff", staffcount: "staff", wages: "wage", salary: "wage", runbyjax: "auto", jax: "auto", automate: "auto", automated: "auto", managed: "auto", automanage: "auto", autorun: "auto", runby: "auto", title: "what", episode: "what", video: "what", upload: "what", type: "kind", subscribers: "audience", followers: "audience", players: "audience", users: "audience", listeners: "audience", downloads: "audience", sales: "audience", views: "audience", cost: "costs", spend: "costs", outcome: "result", how: "result", did: "result" };
const keyOf = (raw) => {
  const flat = String(raw || "").toLowerCase().replace(/[^a-z]/g, "");
  return KEY_OF[flat] || flat;
};
export const readVentureLines = (text, { tagged = true } = {}) => {
  const ops = [];
  for (const line of String(text ?? "").replace(/\r/g, "").split("\n")) {
    // (A time skip that tags its line as the Advisor does means the same: it was passed over, HazePURPLEx, 2026-12-17.)
    const match = line.match(tagged ? TAGGED : SKIP_LINE) || (tagged ? null : line.match(TAGGED));
    if (!match) continue;
    const [head, ...parts] = lineBody(match[1]).replace(/[`*_]+\s*$/, "").split("|");
    const words = head.trim().split(/\s+/).filter(Boolean);
    const op = OPS.has(fold(words[0])) ? fold(words.shift()) : "update";
    const fields = {};
    for (const [at, part] of parts.entries()) {
      const colon = part.indexOf(":");
      // "venture update | Z-Tutor | audience: 23,400": its name, with no label.
      if (colon < 0 && at === 0 && !words.length && part.trim()) fields.name = part.trim();
      if (colon < 0) continue;
      const key = keyOf(part.slice(0, colon));
      if (key) fields[key] = part.slice(colon + 1).trim();
    }
    if (!fields.name && words.length) fields.name = words.join(" ").replace(/^:\s*/, "");
    // (A firm he buys is named by the game: firmsForSale.js.)
    if (fields.name || op === "buy") ops.push({ op, fields });
  }
  return ops;
};
export const withoutVentureLines = (reply) => String(reply ?? "").replace(/\r/g, "").split("\n").filter((line) => !TAGGED.test(line)).join("\n").replace(/\n{3,}/g, "\n\n").trim();

const PAID_BY = Object.freeze({ wage: { every: "year" }, siterent: { every: "month" }, subscription: { every: "month" }, promospend: { every: "week" } });

// The audience a line gives: "+350", "-2%", "12,400", "12.4k", and as people write one, "~12,400", "12,400 active users",
// "17,129 → 23,400 (a record)". null for none.
const audienceAfter = (now, said) => {
  const text = String(said ?? "").replace(/\([^)]*\)/g, " ").split(/→|->|\bto\b/i).at(-1).trim()
    .replace(/^(?:~|≈|about|around|roughly|nearly|over)\s*/i, "").replace(/^([+-]?[\d.,]+(?:\s?(?:k|m|mn|bn|thousand|million|billion))?)(?:\s+(?!(?:k|m|mn|bn|thousand|million|billion)\b)[\p{L}][\p{L}\s'-]*)$/iu, "$1");
  if (!text) return null;
  const percent = text.replace(/\s+/g, "").match(/^([+-]\d+(?:\.\d+)?)%$/);
  if (percent) return whole(now * (1 + Number(percent[1]) / 100));
  const number = numberOf(text);
  if (number === null) return null;
  return /^[+-]/.test(text) ? whole(now + number) : whole(number);
};

// `skip`: the lines come from a time skip, which moves only ventures already kept (their audience, quality, momentum,
// stage and releases) and adds or removes none. { ventures, changed, notes, touched: [ids] }
// `owners` (ownerOf): a skip may launch, and release for, one that is somebody else's; never one of his. `mayLaunch` false:
// lines read back off a story by the records' check, which may neither launch one nor set its day. `orders`: the ids of
// his own Actions this period. A skip's line that names one of them (action: <id>) is his author instruction: its staff
// and marketing are taken as he gave them, whoever manages it (B-2, 2026-12-21). Any other line is the story's, and a
// manager's decisions stand over it. `unmanaged`: the ventures before their managers' turn. `ordered` in the answer: what he set so, by venture id.
export const applyVentureOps = (record, ops, { date = "", skip: fromSkip = false, owners = null, controls = {}, mayLaunch = true, orders = [], unmanaged = null, as = "" } = {}) => {
  let v = normalizeVentures(record);
  const ordered = {};
  // `warnings`: a day he gave that is none the game can read, said under the reply. ("In March" had been left out without a word.)
  const notes = [], warnings = [], noDay = (name, said, so) => { warnings.push(`${name}: "${oneLine(said, 40)}" is not a day the game can read, so ${so}`); };
  const touched = new Set();
  for (const { op, fields: written } of list(ops)) {
    if (op === "buy") continue;
    // (A release's day in words is that day; one that is no day, "the spring", leaves it planned. Both had come out the day they were told.)
    const fields = { ...written };
    if (fields.date !== undefined && !/^\s*(now|immediately)\b/i.test(fields.date)) { const day = saidWhen(fields.date, date); if (day) fields.date = day; else delete fields.date; }
    // (His own Action's line is filed as his Advisor's would be: a new venture, its price, its wage.)
    const own = fromSkip && isHisOrder(fields.action, orders);
    const skip = fromSkip && !own;
    const found = findVenture(v, fields.name);
    // One is sold by an offer he takes (investors.js). ("sell | name: … | price: £2m" was read as an update: two million for each thing it sells.)
    if (op === "sell") {
      if (!skip && found) warnings.push(`${found.name}: not sold by this. Put it up for sale on the Investors page, and take an offer there`);
      continue;
    }
    if (op === "remove") {
      if (skip || !found) continue;
      v = withoutVenture(v, found.id);
      notes.push(`${found.name} closed down`);
      continue;
    }
    if (!found && (skip || op !== "add")) continue;
    // (`as`: the identity he is wearing. One he starts as that man is that man's, unless its line says whose it is.)
    const base = found || { name: fields.name, started: date, releases: [], history: [], ...(as ? { owner: as } : {}) };
    const his = !skip || ownerOf(base, owners) !== "other";
    // A place or a client firm, new or turned into one, starts with its kind's usual pay, staff and wage (usualOf), under
    // whatever the line says.
    const kind = !skip && fields.kind !== undefined ? kindOf(fields.kind) : "";
    const next = { ...base, ...(kind && kind !== base.kind ? usualOf(kind) : {}) };
    if (!skip) for (const key of ["platform", "team"]) if (fields[key] !== undefined) next[key] = fields[key];
    if (!skip && fields.notes !== undefined) next.notes = withNote(base.notes, fields.notes);
    // What it is: written where it says nothing yet, and never over what he wrote.
    if (!skip && fields.about !== undefined && !oneLine(base.about, ABOUT_MOST)) next.about = fields.about;
    // He has changed what it is ("new about: …"): the whole of it again, at his word only.
    if (!skip && found && oneLine(fields.newabout, ABOUT_MOST)) {
      next.about = fields.newabout;
      if (oneLine(fields.newabout, ABOUT_MOST) !== oneLine(base.about, ABOUT_MOST)) notes.push(`${found.name}: what it is, changed`);
    }
    // A new name ("new name: …"), where no other venture has it.
    if (!skip && found && oneLine(fields.newname, 80) && !findVenture(v, fields.newname)) next.name = oneLine(fields.newname, 80);
    if (!skip && fields.kind !== undefined && kindOf(fields.kind)) next.kind = kindOf(fields.kind);
    const costs = fields.costs === undefined ? Number.NaN : sumPer(fields.costs, { every: "month" });
    if (!skip && fields.costs !== undefined && (Number.isFinite(costs) || numberOf(fields.costs) !== null)) next.costs = Math.max(0, Number.isFinite(costs) ? costs : numberOf(fields.costs));
    if (!skip && fields.rate !== undefined && numberOf(fields.rate) !== null) next.rate = Math.max(0, numberOf(fields.rate));
    // A business's trade: his choices from the Advisor or the panel; what it can serve and how often people order
    // also from the time skip (riders who quit, a kitchen that burned down, a habit that caught on).
    // What it can take ("market"): also the skip's, for a room that is full, a list sold out or a waitlist, and lifted
    // again when the story opens it.
    // ("marketing: 500", from before levels: a spend a week.)
    if (fields.marketing !== undefined && fields.promospend === undefined && !marketingLevelOf(fields.marketing) && numberOf(String(fields.marketing)) !== null) fields.promospend = fields.marketing;
    for (const key of skip ? ["capacity", "market", "orders", "staff", "sites"] : ["sites", "siterent", "opening", "price", "cut", "capacity", "market", "orders", "promospend", "stake", "sale", "unitcost", "subscription", "paying", "staff", "wage"]) {
      if (skip && key === "staff" && controls?.[base.id]?.staff) continue;
      // (Money with its time in it, "wage: £2,500 a month", by the time it is kept by.)
      const said = PAID_BY[key] && Number.isFinite(sumPer(fields[key], PAID_BY[key])) ? String(sumPer(fields[key], PAID_BY[key])) : String(fields[key] ?? "").replace(/%$/, "");
      if (fields[key] === undefined || numberOf(said) === null) continue;
      const field = { promospend: "promoSpend", unitcost: "unitCost", siterent: "siteRent" }[key] || key;
      // (His +20 is on the staff he had, not on those its manager took on for the period.)
      const hires = own && found && key === "staff";
      const had = hires && ordered[base.id]?.staff === undefined ? list(unmanaged?.ventures).find((row) => row.id === base.id)?.staff ?? base.staff : base[field];
      next[field] = Math.max(0, /^[+-]/.test(said.trim()) ? (Number(had) || 0) + numberOf(said) : numberOf(said));
      if (hires) {
        next.staff = whole(next.staff);
        if (next.staff > (Number(had) || 0)) next.staffOrder = next.staff;
        ordered[base.id] = { ...ordered[base.id], staff: next.staff };
        notes.push(`${base.name}: ${next.staff} staff, as he ordered`);
      }
    }
    if (own && found && marketingLevelOf(fields.marketing)) {
      next.marketing = marketingLevelOf(fields.marketing);
      ordered[base.id] = { ...ordered[base.id], marketing: next.marketing };
      notes.push(`${base.name}: ${MARKETING_LEVELS[next.marketing].label.toLowerCase()} marketing, as he ordered`);
    }
    // Its price tiers: the whole set ("tiers: Free 0, Premium 5, Pro 12"), or a price or a paying share given by itself,
    // which the tiers it has take up. A new app with no way to make money starts with the usual two.
    if (!skip && !VENTURE_KINDS[next.kind]?.type) {
      const how = { quality: Number(next.quality ?? 50) };
      const given = fields.tiers !== undefined ? readTiers(fields.tiers, { tiers: base.tiers || [], ...how }) : null;
      if (given) next.tiers = given;
      else if (base.tiers?.length && (fields.subscription !== undefined || fields.paying !== undefined)) next.tiers = withPaid(base.tiers, { ...(fields.subscription !== undefined ? { subscription: next.subscription } : {}), ...(fields.paying !== undefined ? { paying: next.paying } : {}) });
      else if (!found && next.kind === "app" && !["subscription", "paying", "sale", "orders", "price", "rate"].some((key) => fields[key] !== undefined)) next.tiers = normalizeTiers(USUAL_TIERS, how);
      if (next.tiers && !next.tiers.length) { next.subscription = 0; next.paying = 0; }
    }
    if (!skip && fields.owner !== undefined) next.owner = fields.owner;
    // Begun in another country than his ("country: France"), or to open there as well ("open in: Munich, Germany"; ventureAbroad.js).
    const land = !skip && !found && fields.country !== undefined ? whereSaid(fields.country) : null;
    if (land) Object.assign(next, land);
    if (!skip && fields.openin !== undefined) {
      const wanted = String(fields.openin).split(/;| and /i).map((one) => oneLine(one, 60)).filter((one) => whereSaid(one));
      if (wanted.length) { next.openIn = [...list(base.openIn), ...wanted]; notes.push(`${base.name}: to open in ${wanted.join(" and ")} at the next count`); }
    }
    // What it is known for (firmKnown.js), and those of his that supply it, by their exact names: "Zed's Farm, Aldwych Freight", or none.
    if (!skip && fields.knownfor !== undefined && knownSaid(fields.knownfor) !== null) next.known = knownSaid(fields.knownfor);
    if (!skip && fields.suppliedby !== undefined) next.suppliedBy = /^(none|no|nobody|-)$/i.test(fields.suppliedby.trim()) ? [] : [...new Set([...list(next.suppliedBy), ...fields.suppliedby.split(/[,;]/).map((name) => findVenture(v, name)?.id).filter(Boolean)])];
    if (!skip && fields.builton !== undefined) next.builtOn = /^(none|no|nothing|-)$/i.test(fields.builton.trim()) ? "" : fields.builton;
    // Handed to its manager ("auto: yes", "run by JAX: yes") or taken back ("no"); "run by: JAX" hands it over too.
    if (!skip && fields.auto !== undefined) {
      if (/^(yes|true|on|jax|him|it|auto|manager)$/i.test(String(fields.auto).trim())) next.auto = true;
      else delete next.auto;
    }
    // "cash: yes" / "cash: no" (or paid in: cash / bank).
    const paidIn = fields.cash ?? fields.paidin;
    if (!skip && paidIn !== undefined) {
      if (/^(yes|true|cash|on)$/i.test(String(paidIn).trim())) next.cash = true;
      else delete next.cash;
    }
    // "stake: none"/"by owner": back to the share its owner gives.
    if (!skip && fields.stake !== undefined && /^(by owner|default|-)$/i.test(String(fields.stake).trim())) next.stake = null;
    // "marketing: heavy" (MARKETING_LEVELS, by its key or name); "marketing: 500", as it meant before levels, a spend a week.
    if (!skip && fields.marketing !== undefined && marketingLevelOf(fields.marketing)) next.marketing = marketingLevelOf(fields.marketing);
    // "promo: none" ends it, and what was spent on it a week with it.
    if (!skip && fields.promo !== undefined) {
      const ended = /^(none|off|no|stopped|ended|-)$/i.test(String(fields.promo).trim());
      next.promo = ended ? "" : fields.promo;
      if (ended && fields.promospend === undefined) next.promoSpend = 0;
    }
    // Its stage. One still being made goes public only by its launch (below), and one of his never by a skip's word.
    const stage = stageOf(fields.stage);
    const unmade = found && beforeLaunch(base);
    let launched = false;
    if (stage && !(unmade && !PRE_LAUNCH.includes(stage) && stage !== "closed")) next.stage = stage;
    // (Calling it launched is no launch: only "launch: now" is. "Can we confirm it will never launch" by itself,
    // HazePURPLEx, 2026-12-17.)
    else if (stage) {
      if (!his || own) launched = true;
      else if (!skip) notes.push(`${found.name}: not launched. ${base.launch === "hold" ? "It is on hold. " : ""}Press Launch now on its card, or tell the Advisor to launch it now`);
    }
    // (A new one with no stage given is an idea, and "launch: now" on it opens it all the same.)
    if (!found && !next.stage) next.stage = "idea";
    if (!found && !mayLaunch && !beforeLaunch(next)) next.stage = "building";
    if (!skip) {
      const what = oneLine(fields.release ?? (op === "release" ? fields.what : ""), 600);
      // ("release | what: Launch | date: …" for one not out yet is its launch day.)
      const asRelease = beforeLaunch(next) && what && isLaunch({ what, test: fields.test });
      const said = fields.launch !== undefined ? launchSaid(fields.launch, date) : asRelease && next.launch !== "hold" ? launchSaid(fields.date, date) : null;
      const meant = mayLaunch || said?.launch === "hold" ? said : null;
      if (said && !meant && beforeLaunch(next)) notes.push(`${next.name}: not launched, and no launch day set. Only you do that`);
      const unread = asRelease ? fields.launch ?? written.date : fields.launch;
      if (unread && !said && beforeLaunch(next)) noDay(next.name, unread, "its launch day is as it was");
      if (asRelease) { delete fields.release; delete fields.what; }
      if (meant && (beforeLaunch(next) || !found)) {
        if (meant.launch === "now") launched = true;
        else {
          next.stage = "building";
          next.launch = meant.launch;
          next.launchHold = meant.hold || fields.launchhold || "";
          notes.push(`${next.name}: ${meant.launch === "hold" ? `launch on hold${next.launchHold ? ` until ${next.launchHold}` : ""}` : meant.launch ? `launches on ${meant.launch}` : "no launch day"}`);
        }
      } else if (fields.launchhold !== undefined && next.launch === "hold") next.launchHold = fields.launchhold;
    }
    if (launched && beforeLaunch(next)) { Object.assign(next, goneLive(next, date)); delete next.launch; delete next.launchHold; notes.push(`${next.name}: launched`); }
    if (fields.momentum !== undefined && momentumOf(fields.momentum)) next.momentum = momentumOf(fields.momentum);
    const quality = String(fields.quality ?? "").trim().replace(/\s*(?:%|\/\s*100)$/, "");
    if (quality && numberOf(quality) !== null) next.quality = Math.min(100, whole(/^[+-]/.test(quality) ? (base.quality ?? 50) + numberOf(quality) : numberOf(quality)));
    // (Nobody but him has one that is not out: no skip gives it people, but in the period it launches in.)
    const out = !beforeLaunch(next) || (isGameDate(next.launch) && isGameDate(date) && diffGameDays(next.launch, date) >= 0);
    if (fields.audience !== undefined && (!skip || !his || out)) {
      const after = audienceAfter(base.audience ?? 0, fields.audience);
      if (after !== null) next.audience = after;
    }
    // A release: planned by the Advisor or the panel ("release | what: …"), told by the skip with how it did.
    const what = whatOf(fields.release ?? (op === "release" ? fields.what : ""));
    const releases = list(next.releases);
    const at = what ? sameReleaseAt(releases, what, dateOf(fields.date) || date) : -1;
    // (A skip tells how one he planned did. It makes none of its own for one of his.)
    if (what && (at >= 0 || !skip || !his)) {
      const result = oneLine(fields.result, 240);
      if (!skip && written.date && fields.date === undefined) noDay(next.name, written.date, `"${oneLine(what, 60)}" has no day of its own`);
      const told = fromSkip || Boolean(result);
      // A new one its own id: one made from its words alone could be another's ("rel-invitation-email-and-private-
      // application" twice in Fate London game 3).
      const made = normalizeRelease({ ...(at >= 0 ? releases[at] : { id: newId("rel") }), what: at >= 0 ? releases[at].what : what, date: dateOf(fields.date) || (at >= 0 ? releases[at].date : "") || date, status: told ? "out" : at >= 0 ? releases[at].status : "planned", result: result || (at >= 0 ? releases[at].result : ""), size: fields.size || (at >= 0 ? releases[at].size : ""), test: fields.test ?? (at >= 0 ? releases[at].test : false), did: at >= 0 ? releases[at].did : undefined, due: at >= 0 ? releases[at].due : undefined });
      // "Ship it today": out now, and what it does is told by the next skip.
      if (!skip && fields.date !== undefined && made.status === "planned" && shippedToday(next, /^(now|today)$/i.test(String(fields.date).trim()) ? { date } : made, date)) Object.assign(made, { date, status: "out", due: true });
      next.releases = at >= 0 ? releases.map((rel, index) => (index === at ? made : rel)) : [...releases, made];
    }
    const given = normalizeVenture(next);
    if (!given) continue;
    const made = startedOn(v, given, found);
    const before = JSON.stringify(found ? normalizeVenture(found) : null);
    v = found ? normalizeVentures({ ...v, ventures: renamedBase(v.ventures, found.name, made.name).map((venture) => (venture.id === found.id ? { ...made, id: found.id } : venture)) }) : withVenture(v, made);
    if (found && fields.knownfor !== undefined && made.known !== found.known) v = withKnown(v, found.id, made.known || "");
    if (JSON.stringify(findVenture(v, made.name)) === before) continue;
    touched.add(found ? found.id : findVenture(v, made.name)?.id);
    notes.push(found
      ? `${found.name}${made.audience !== found.audience ? `: ${found.audience.toLocaleString("en-GB")} → ${made.audience.toLocaleString("en-GB")} ${unitOf(made)}` : " updated"}${what ? ` (${what})` : ""}`
      : `${made.name} started (${VENTURE_KINDS[made.kind].label})`);
  }
  return { ventures: v, changed: notes.length > 0, notes, warnings, touched: [...touched].filter(Boolean), ordered };
};

// The Advisor's reply: its [VENTURE] lines filed and taken out. { world, changed, notes, reply }
export const fileVentureReply = (world, reply, { date = "", mayLaunch = true, as = "" } = {}) => {
  const ops = readVentureLines(reply, { tagged: true });
  if (!ops.length) return { world, changed: false, notes: [], warnings: [], reply: String(reply ?? "") };
  const done = applyVentureOps(world?.ventures, ops, { date, mayLaunch, as });
  return { world: done.changed ? withNamesFollowed(world, { ...world, ventures: done.ventures }) : world, changed: done.changed, notes: done.notes, warnings: done.warnings, reply: withoutVentureLines(reply) };
};

// --- A time skip ----------------------------------------------------------------------------------------

// Whether a plan of his (the Week Planner, runtime/schedule.js) or a routine of his was work on a venture: its name in
// the plan's words. The name as a whole: "X" is not in "Explore the city".
const escaped = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
const names = (venture, what) => new RegExp(`(?<![\\p{L}\\p{N}])${escaped(fold(venture.name))}(?![\\p{L}\\p{N}])`, "u").test(fold(what));
const workedOn = (venture, plans) => list(plans).filter((plan) => plan?.status !== "missed" && names(venture, plan?.what));
// His plans (world.schedule.plans) on the days a period covers: after its first day, to its last, as the schedule
// counts a period (schedule.js settleSchedule), so a plan on the day between two skips counts in one.
export const plansOfPeriod = (world, from, to) => (isGameDate(from) && isGameDate(to)
  ? list(world?.schedule?.plans).filter((plan) => isGameDate(plan?.date) && diffGameDays(from, plan.date) > 0 && diffGameDays(plan.date, to) >= 0)
  : []);
// His routines still running (world.schedule.entries): one naming a venture is a session of work on it each time it
// comes round, as many a week as its "every" says ("daily" seven, "Mon, Thu" two; "weekly" or none one), as a plan
// is: a planner's week of plans made a routine works as hard ("Do this every week", HazePURPLEx, 2026-12-15).
const timesAWeek = (every) => {
  const month = occasionsOf({ every: oneLine(every, 60) || "weekly" }, "2001-01-01", "2001-01-29").length;
  return month > 0 ? month / 4 : 1;
};
export const routinesOf = (world) => [...list(world?.schedule?.entries)
  .filter((entry) => entry?.active !== false && (entry?.kind || "routine") === "routine" && oneLine(entry?.what, 200))
  .map((entry) => ({ what: oneLine(entry.what, 200), times: timesAWeek(entry.every) })),
  // His AIs running a venture, four sessions a week each (ais.js).
  ...aiRoutines(world?.character, normalizeVentures(world?.ventures).ventures.filter((venture) => venture.stage !== "closed").map((venture) => venture.name),
    Object.fromEntries(list(world?.character?.ais).map((ai) => oneLine(ai?.job?.company, 80)).filter(Boolean)
      .map((company) => [company, companyVentures(world?.ventures, company).filter((venture) => venture.stage !== "closed").map((venture) => venture.name)])))];
// "Work on <venture>": what the Week Planner offers for each one still going.
export const ventureSuggestions = (record) => normalizeVentures(record).ventures.filter((venture) => venture.stage !== "closed").map((venture) => `Work on ${venture.name}`);

// The sessions of work on it over `days`: his plans naming it, his routines naming it (one a week each), and, where it
// does not sell order by order, its staff (one a week each); a venture run by its manager has the most (workBoost).
export const workOn = (venture, days, { plans = [], routines = [] } = {}) => {
  const weeks = Math.max(1, days) / 7;
  const staff = venture.orders > 0 || isPlace(venture) || isClientWork(venture) ? 0 : Math.max(0, (Number(venture.staff) || 0) - staffNeeded(venture));
  const routine = list(routines).filter((one) => names(venture, one.what)).reduce((sum, one) => sum + (Number(one.times) > 0 ? Number(one.times) : 1), 0);
  return workedOn(venture, plans).length + (routine + staff) * weeks;
};
// What its work makes of its growth: a quarter more for each session a week, to double at most.
export const workBoost = (venture, days, sessions = 0) => (venture?.auto
  ? GROWTH.workMost
  : Math.min(GROWTH.workMost, 1 + GROWTH.workEach * (Math.max(0, sessions) / (Math.max(1, days) / 7))));
// The best of his AIs running it (ais.js aiRoutines), or null.
const aiOn = (venture, routines) => list(routines).filter((one) => one?.ai && names(venture, one.what))
  .reduce((best, one) => (!best || one.cap > best.cap ? one : best), null);
// The venture marked as run by an AI of his (`aiRun`), or no longer, as his routines have it now. The mark is kept on the
// venture, so whatever works out its growth, orders, clients or worth counts the AI as its staff: with the staff let go
// and only the quality slip told of the AI, an app grew at a fifth of its pace and a shop of 4,513 orders served 214
// (B-3 and B-5, 2026-12-21). No `routines` given: as it is kept.
export const withAiStaff = (venture, routines = null) => {
  if (!routines) return venture;
  const run = Boolean(aiOn(venture, routines)) && !isPlace(venture);
  if (run === Boolean(venture.aiRun)) return venture;
  const { aiRun: _was, ...rest } = venture;
  return run ? { ...rest, aiRun: true } : rest;
};
export const assignedWork = (venture, days, plans, routines) => {
  const ai = aiOn(venture, routines);
  return { ai, work: Math.max(workBoost(venture, days, workOn(venture, days, { plans, routines })), ai?.cap || 0) };
};
// What each new one pays to join, and how far that holds its growth back: nothing below PRICE_FREE; above it, by the
// square root of how many times over ("Pythia", Fate London game 3: an invite-only club at £1,500 and £120 a month
// grew as a free app did, 362 members and £548,070 in a week, its story 37 applications). A free app, a £2.99 game
// or a 5%-paid tier: as it was; a £60 gadget about two fifths; £1,620 to join about a thirteenth.
export const PRICE_FREE = 10;
// (A place's or a client firm's is held back by what it asks past the usual instead: priceOver.)
export const joinCostOf = (venture) => (VENTURE_KINDS[venture?.kind]?.usual ? 0 : (venture.sale || 0) + ((venture.subscription || 0) * (venture.paying || 0)) / 100);
export const priceHold = (venture) => {
  if (VENTURE_KINDS[venture?.kind]?.usual) return priceOver(venture) ** -1.5;
  const cost = joinCostOf(venture);
  return cost > PRICE_FREE ? Math.sqrt(PRICE_FREE / cost) : 1;
};
// What it grows by in `days` on its own: the people its kind finds a month and a share of its audience, both by its
// quality, its momentum, an offer it runs, the work on it and a release out (GROWTH), the share never past its cap,
// and slowing to nothing as it reaches all it can where it is. A fading one loses FADE_A_MONTH a month and finds
// nobody; nothing before it is out, or closed, moves. { monthly, change } (`change`, as a number of people, may have
// a part of one).
export const growthOf = (venture, days, { work = 1, release = false, boost = NO_BOOST } = {}) => {
  const months = Math.max(0, days) / 30;
  if (venture.stage === "fading") return { monthly: -venture.audience * FADE_A_MONTH, change: -venture.audience * FADE_A_MONTH * months };
  if (!GROWING_STAGES.includes(venture.stage)) return { monthly: 0, change: 0 };
  const level = MARKETING_LEVELS[marketingOf(venture)];
  const promo = level.boost > 1 ? level.boost * (boost?.promo || 1) : 1;
  const help = (venture.quality / 50) * (GROWTH.momentum[venture.momentum] ?? 1) * promo * work * (boost?.growth || 1) * growthBy(venture) * buzzGrowth(venture.buzz) * (release ? GROWTH.release * (boost?.release || 1) : 1);
  const reach = reachOf(venture);
  // (A place or a client firm fills at its pace until it is nearly full, where an app's market thins as it goes.)
  const taken = reach > 0 ? Math.min(1, venture.audience / reach) : 0;
  const typed = isPlace(venture) || isClientWork(venture);
  const room = typed ? 1 - taken ** 4 : 1 - taken;
  const staffed = Math.max(STAFF_SHORT_GROWTH, staffCover(venture, boost));
  const found = ((VENTURE_KINDS[venture.kind]?.seed || 0) * (isPlace(venture) ? venture.sites : 1) * help + venture.audience * Math.min(level.cap, GROWTH.rate * help)) * room * priceHold(venture) * staffed * (isPlace(venture) ? 1 : boost?.times || 1) * (boost?.readers || 1);
  // Those who leave, out of what it finds; one full to a limit the story set (a full room, a waitlist) fills each place
  // that frees, and stays full.
  // (A place or a client firm full to its room the same.)
  const full = (venture.market > 0 && venture.audience >= venture.market) || (typed && venture.audience >= reach);
  const monthly = full ? 0 : found - venture.audience * churnOf(venture);
  return { monthly, change: monthly * months };
};
// What it would grow by in a month as it is now, with the work his routines and staff put in (the panel, the AI).
export const expectedMonthly = (saved, { routines = null, boost = NO_BOOST } = {}) => {
  const venture = withAiStaff(saved, routines);
  return Math.round(growthOf(venture, 30, { work: assignedWork(venture, 30, [], routines).work, boost }).monthly);
};

// How it is doing, as he is told it, by what the next month brings (`grows`: expectedMonthly): one kept as "growing" that loses people every month is shrinking.
// (Only said: the stage it is kept at is the Advisor's and the skip's to change.)
export const stageNow = (venture, grows) => (["launched", "growing", "big"].includes(venture?.stage) && grows < 0 ? "shrinking" : venture?.stage || "");

export const payingUsers = v => v.tiers?.length
  ? tierUsers(v.tiers, v.audience).reduce((sum, t) => sum + (t.price > 0 ? t.users : 0), 0)
  : v.subscription > 0 ? Math.round(v.audience * v.paying / 100) : 0;

// Allocate whole people within the realised audience limit. A stated total gives no evidence of gross churn.
export const audienceFlow = (opening, v, { campaign, launch, release, churn, totalGiven, forecast, adjustment }) => {
  const closing = v.audience;
  const net = closing - opening;
  const departures = totalGiven ? Math.max(0, -net)
    : Math.min(opening, Math.max(-net, (forecast?.departures ?? (churn + Math.max(0, -release))) + Math.max(0, -adjustment)));
  let remaining = net + departures;
  const take = n => {
    const count = Math.min(remaining, Math.max(0, Math.round(n)));
    remaining -= count;
    return count;
  };
  return { opening, departures, closing, paying: payingUsers(v),
    referrals: take(totalGiven ? net : adjustment), release: take(forecast?.release ?? release),
    campaign: take(forecast?.campaign ?? campaign), launch: take(forecast?.launch ?? launch), organic: remaining };
};

// The staff whoever runs one that sells no orders wants it to have: its need; and a client firm's hires ahead of the work, for a tenth more
// clients than it has and one over, no faster than CLIENT_HIRES a month; with nobody to spare it could take on no one new.
// (A month since it last did, by the calendar: the books are done four times in one, businessDays.js.) { needed, ahead }
export const staffWanted = (venture, { from, to, boost = NO_BOOST } = {}) => {
  const need = staffNeeded(venture, boost);
  if (!isClientWork(venture)) return { needed: need, ahead: false };
  const has = Number(venture.staff) || 0, ahead = !(isGameDate(venture.hiredOn) && isGameDate(to) && diffGameDays(venture.hiredOn, to) < SITE_EVERY_DAYS);
  const next = staffNeeded({ ...venture, audience: Math.min(VENTURE_KINDS[venture.kind].reach, venture.audience * 1.1 + 1) }, boost);
  const pace = has + (ahead ? Math.max(2, Math.ceil(has * CLIENT_HIRES)) * Math.max(1, (isGameDate(from) && isGameDate(to) ? diffGameDays(from, to) : 30) / 30) : 0);
  return { needed: Math.max(need, Math.min(next, Math.floor(pace))), ahead };
};
// Whether marketing would bring one more than it costs: not a place with no room for them, nor one that grows as fast as it can without.
// What it adds in a month, by a year of what each of them brings, beside a month of what it costs.
const marketingPays = (venture, level, { work, boost }) => {
  if (isPlace(venture) && venture.audience >= roomIn(venture) * SITE_FULL) return false;
  const grows = (autoMarketing) => growthOf({ ...venture, autoMarketing }, 30, { work, boost }).monthly, month = businessTrade({ ...venture, autoMarketing: level }, 30, venture.audience, { boost });
  return !(venture.audience > 0) || (grows(level) - grows("none")) * (month.revenue / venture.audience) * 12 >= month.promo;
};
// Its manager's turn (JAX in Fate: settings.manager), before it grows: an update every AUTO_UPDATE_DAYS, a point of
// quality each; staff for what its orders need and a fifth more, as many as the money it has (`funds`) and a month of
// its takings can pay a month of; and an offer kept running at a tenth of what it takes. Its prices are his.
// { venture, updates, hired, let, report }.
// What its manager did in a turn, or in several of them: "JAX: shipped 1 update, hired 2".
export const managerSaid = (manager, { updates = 0, hired = 0, let: gone = 0, marketing = null } = {}) => {
  const done = [
    updates > 0 ? `shipped ${updates} update${updates === 1 ? "" : "s"}` : "",
    hired > 0 ? `hired ${hired}` : "",
    gone > 0 ? `let ${gone} go` : "",
    marketing ? `marketing ${money(marketing.weekly)} a week (${MARKETING_LEVELS[marketing.level].label.toLowerCase()})` : "",
  ].filter(Boolean);
  return done.length ? `${manager || "Auto-manage"}: ${done.join(", ")}` : "";
};
const managed = (venture, from, to, { control, plans, routines, funds = null, manager = "JAX", boost = NO_BOOST } = {}) => {
  const next = { ...venture };
  const since = venture.updated || venture.started || from;
  const gap = isGameDate(since) && isGameDate(to) ? Math.max(0, diffGameDays(since, to)) : 0;
  const updates = Math.floor(gap / AUTO_UPDATE_DAYS);
  if (updates > 0) {
    next.quality = Math.min(100, next.quality + updates);
    next.updated = addGameDays(since, updates * AUTO_UPDATE_DAYS);
  } else if (!venture.updated && isGameDate(since)) next.updated = since;
  let hired = 0;
  let let_ = 0;
  // (One an AI of his runs has its staff in the AI, and what it can serve stays as he set it.)
  const staffs = !control.staff && !next.aiRun;
  // Those he ordered stay (staffOrder).
  const least = Number(next.staffOrder) || 0;
  if (staffs && next.orders > 0 && !isPlace(next)) {
    const demand = next.audience * next.orders + (next.sale > 0 ? growthOf(next, 7, { work: assignedWork(next, 7, plans, routines).work }).change : 0);
    const needed = Math.ceil((demand * 1.2) / (ORDERS_PER_STAFF * (boost?.capacity || 1) * workBy(next)));
    // What a month takes with the staff it needs: what they would earn pays for them.
    const month = businessTrade({ ...next, staff: needed }, 30, next.audience, { boost });
    const has = Number(next.staff) || 0;
    const monthWage = wagePaid(next) / 12;
    const budget = Math.max(0, (Number.isFinite(Number(funds)) && funds !== null ? Number(funds) : Infinity) + month.revenue);
    const affordable = monthWage > 0 ? Math.floor(budget / monthWage) : needed;
    // (Nobody for orders that bring nothing: one with no price yet hired until the money was gone.)
    const staff = Math.max(least, month.ordered + month.sold > 0 ? Math.min(needed, affordable) : 0);
    if (staff > has) hired = staff - has;
    if (staff < has) let_ = has - staff;
    next.staff = staff;
    // What it serves is then its staff's: a capacity set by hand would leave the people it hires serving nobody.
    next.capacity = 0;
  } else if (staffs) {
    // One that does not sell order by order: staff to its need (staffNeeded), as many as its money and a month of its
    // takings can pay a month of; none past it, its manager's work being the most already.
    const has = Number(next.staff) || 0;
    const { needed, ahead: mayHireAhead } = staffWanted(next, { from, to, boost });
    if (needed > 0 || has > 0) {
      const month = businessTrade({ ...next, staff: needed }, 30, next.audience, { boost });
      const monthWage = wagePaid(next) / 12;
      const budget = Math.max(0, (Number.isFinite(Number(funds)) && funds !== null ? Number(funds) : Infinity) + month.revenue);
      const affordable = monthWage > 0 ? Math.floor(budget / monthWage) : needed;
      const staff = Math.max(least, Math.min(needed, affordable));
      if (staff > has) hired = staff - has;
      if (staff < has) let_ = has - staff;
      if (hired && mayHireAhead) next.hiredOn = to;
      next.staff = staff;
    }
  }
  // Its marketing: the level he chose; else the manager's, a tenth of what it takes at most as it always ran: standard
  // where that covers standard's least, light where it covers light's, none for one taking too little (marketingWeekly).
  // The spend a week is the level's; the name the manager's campaign once took goes.
  if (!control.marketing && !next.marketing) {
    const takes = businessTrade({ ...next, marketing: "none", autoMarketing: "none", promoSpend: 0 }, 7).revenue * 0.1;
    next.autoMarketing = takes >= MARKETING_LEVELS.standard.floor ? "standard" : takes >= MARKETING_LEVELS.light.floor ? "light" : "none";
    // (One he bought is marketed as it was when its price was worked out: firmsForSale.js.)
    if (next.autoMarketing !== "none" && !next.bought && !marketingPays(next, next.autoMarketing, { work: assignedWork(next, 30, plans, routines).work, boost })) next.autoMarketing = "none";
  }
  if (!control.marketing) next.promoSpend = 0;
  if (!control.marketing && next.promo === `${manager}'s marketing`) next.promo = "";
  const weekly = businessTrade(next, 7).promo;
  const turn = { updates, hired, let: let_, marketing: !control.marketing && weekly > 0 ? { weekly, level: marketingOf(next) } : null };
  return { venture: next, updates, hired, let: let_, turn, report: managerSaid(manager, turn) };
};

// The ventures after a period: the skip's lines filed; its manager's turn for one run by its manager; then each out in
// the world grows by itself (growthOf: nothing fades for want of his work), its money for the days worked out from its
// trade at its audience (the average of where it started and ended), less what it costs, its promo, its staff and its
// running costs. `plans`: his plans of the period; `routines`: his routines (routinesOf). `owners` (ownerOf, payerOf):
// whose money it is, paid where it goes: his Fortune, a company's account, an identity's. `funds(venture)`: what its
// payer holds now, for a manager hiring; `as`: the identity he is wearing, whose a business an Action of his starts then is. { ventures, notes, payments: [{ name, amount, days, company?, identity?, cash? }],
// costs: [...] } — the money is paid by the caller (character.js withMoneyIn), as wages are.
export const settleVentures = (record, from, to, { lines = [], plans = [], routines = [], owners = null, controls = {}, funds = null, orders = [], unmanaged = null, as = "" } = {}) => {
  const days = isGameDate(from) && isGameDate(to) ? Math.max(0, diffGameDays(from, to) ?? 0) : 0;
  const before = normalizeVentures(record);
  // One begun part of the way through counts from its own first day (the books begin before he opened it, businessDays.js).
  const startOf = (venture) => (days && isGameDate(venture.started) && diffGameDays(from, venture.started) > 0 && diffGameDays(venture.started, to) >= 0 && before.ventures.some((one) => one.id === venture.id) ? venture.started : from);
  const settled = new Set(before.ventures.filter(v => days && v.history.some(h => h.from === startOf(v) && h.date === to)).map(v => v.id));
  const turns = new Map();
  if (settled.size && settled.size === before.ventures.length) {
    return { ventures: before, notes: [], payments: [], costs: [], turns, recordChanged: false };
  }
  const manager = before.settings.manager || "Auto-manage";
  const read = readVentureLines(list(lines).map(String).join("\n"), { tagged: false });
  const pending = read.filter(({ fields }) => !settled.has(findVenture(before, fields.name)?.id));
  const filed = applyVentureOps(before, pending, { date: to, skip: true, owners, controls, orders, unmanaged, as });
  // Where the skip gave a venture's new total ("audience: 990", not "+380"), that is where it ended: its own growth is
  // in it already, and is not added again (Fate London game 2's skip wrote 990 from 608).
  const totalled = new Set(read.filter(({ fields }) => fields.audience !== undefined && !/^\s*[+-]/.test(String(fields.audience)) && audienceAfter(0, fields.audience) !== null).map(({ fields }) => fold(fields.name)));
  if (!days) return { ventures: filed.ventures, notes: filed.notes, payments: [], costs: [], turns, recordChanged: filed.changed };
  const period = { from, days };
  // Where the period takes each with no line of the skip's: the figure its story was told to use (skipVenturesReminder),
  // so a line that gives no number (a release, its quality) leaves it there, and moves the next period.
  const foretold = read.length ? new Map(settleVentures(record, from, to, { plans, routines, owners, controls, funds }).ventures.ventures.map((venture) => [venture.id, venture])) : null;
  const notes = [...filed.notes];
  const payments = [];
  const costs = [];
  const ventures = filed.ventures.ventures.map((given) => {
    const had = before.ventures.find((row) => row.id === given.id);
    let venture = given, was = had || given;
    if (settled.has(venture.id)) return was;
    const from = startOf(venture);
    const days = from === period.from ? period.days : Math.max(0, diffGameDays(from, to) ?? 0);
    if (!days) return venture;
    const months = days / 30;
    let next = withAiStaff({ ...venture }, routines);
    // What his own Actions set this period stands in place of what its manager held.
    const his = filed.ordered[venture.id];
    const control = { ...controls?.[venture.id],
      ...(his?.staff !== undefined ? { staff: { by: "player", target: his.staff } } : {}),
      ...(his?.marketing ? { marketing: { by: "player", level: his.marketing } } : {}) };
    if (control.staff) next.staff = control.staff.target ?? was.staff;
    if (control.marketing) {
      next.marketing = control.marketing.level ?? was.marketing;
      next.autoMarketing = was.autoMarketing;
      next.promoSpend = was.promoSpend;
      next.promo = was.promo;
    }
    // Its launch day has come: out from that day, and its launch is a release like any other from here.
    const launchedNow = beforeLaunch(venture) && isGameDate(venture.launch) && diffGameDays(venture.launch, to) >= 0;
    // Development can take the whole skip, but trading and public growth only start on the actual launch day.
    const liveFrom = launchedNow && diffGameDays(from, venture.launch) > 0 ? venture.launch : from;
    const liveDays = launchedNow ? Math.max(0, diffGameDays(liveFrom, to) ?? 0) : days;
    if (launchedNow) {
      // Preview and actual settlement must generate the same launch verdict: releaseEffect uses the release id.
      next = goneLive(withAiStaff(venture, routines), venture.launch, `rel-launch-${venture.launch}-${venture.id.slice(0, 38)}`);
      venture = { ...venture, releases: next.releases };
      if (!had) was = venture;
      notes.push(`${venture.name}: launched`);
    }
    // A release planned for a day of the period that the skip did not tell of came out on its day all the same (the
    // skip is told it does unless an event stops it), so it is not "due" for ever.
    const passed = venture.stage === "closed" ? [] : venture.releases.filter((rel) => rel.status === "planned" && isGameDate(rel.date) && diffGameDays(rel.date, to) >= 0);
    if (passed.length) {
      next.releases = venture.releases.map((rel) => (passed.includes(rel) ? { ...rel, status: "out" } : rel));
      notes.push(...passed.map((rel) => `${venture.name}: ${rel.what} out`));
    }
    // What came out this period: those, and what the skip told of.
    const wasOut = new Set(was.releases.filter((rel) => rel.status === "out").map((rel) => rel.id));
    const cameOut = list(next.releases).filter((rel) => rel.status === "out" && (rel.due || !wasOut.has(rel.id)));
    next.releases = next.releases.map(({ due: _due, ...rel }) => rel);
    const released = beforeLaunch(next) ? 0 : cameOut.filter((rel) => !rel.test).length;
    // What each release did, by its size and how good the thing is (ventureTiers.js releaseEffect): people at once, its
    // quality, its momentum, and what is said of it for weeks after ("it should see a boost in subs, perhaps good PR",
    // HazePURPLEx, 2026-12-17). Only one that was planned brings people this period: the story was told of it beforehand.
    const stirred = [];
    let burst = 0;
    // (What he launches starts bigger with a woman of his in fame beside it: fourDoors.js.)
    const starts = owners?.launch > 1 && ownerOf(venture, owners) !== "other" ? owners.launch : 1;
    const said = Number(was.buzz) || 0;
    for (const rel of cameOut) {
      // (A test build is nobody else's, and one not out yet has nobody to ship to: it is only the better for it.)
      if (rel.test) continue;
      if (beforeLaunch(next)) { next.quality = Math.min(100, next.quality + 1); continue; }
      const effect = releaseEffect(rel, { quality: was.quality, audience: was.audience, seed: VENTURE_KINDS[next.kind]?.seed || 0 });
      const planned = rel.due || was.releases.some((one) => one.id === rel.id);
      const share = 1 / (stirred.length + 1);
      const users = planned && GROWING_STAGES.includes(next.stage) ? Math.max(-was.audience, Math.round(effect.users * share * (effect.users > 0 && isLaunch(rel) ? starts : 1))) : 0;
      burst += users;
      next.quality = Math.min(100, Math.max(0, next.quality + effect.quality));
      stirred.push({ id: rel.id, what: rel.what, users, verdict: effect.verdict, buzz: effect.buzz * share });
    }
    if (released) next.momentum = stirred.every((one) => one.verdict === "flop") ? "falling" : "rising";
    // (It grows this period by what was already being said of it, fading; the new word is for the next.)
    next.buzz = said ? (said + buzzAfter(said, days)) / 2 : 0;
    const live = EARNING_STAGES.includes(next.stage);
    // What its owning company's directors do for it.
    const boost = boostOf(next, owners);
    // Its bills left unpaid last time: half its staff walk out, its quality falls UNPAID_QUALITY and its momentum with
    // it; what it owes is charged again now, first (and is owed again by the caller where it still cannot be paid).
    const arrears = next.owed || 0, patient = isGameDate(next.unpaidOn) && diffGameDays(next.unpaidOn, to) < SITE_EVERY_DAYS;
    if (!patient) delete next.unpaidOn;
    if (arrears > 0) {
      const walked = !patient && Number(next.staff) > 0 ? Math.ceil(next.staff / 2) : 0;
      if (walked) { next.staff -= walked; if (next.managerHired) next.managerHired = Math.max(0, next.managerHired - walked); }
      if (!patient) { next.quality = Math.max(0, next.quality - UNPAID_QUALITY); next.unpaidOn = to; }
      next.momentum = "falling";
      notes.push(`${venture.name}: ${money(arrears)} of its bills unpaid${walked ? `, ${walked} of its staff walked out` : ""}${patient ? "" : `, quality down ${UNPAID_QUALITY}`}`);
      delete next.owed;
    }
    // A place opening more locations: those he asked for, or its manager's when it is nearly full, each with its staff;
    // none past what its payer can pay. (One he bought on the map is that very place: another opens only when he asks.) One he asked for and cannot pay waits.
    let openCost = 0;
    if (isPlace(next) && GROWING_STAGES.includes(next.stage)) {
      const kind = VENTURE_KINDS[next.kind];
      const held = typeof funds === "function" ? funds(next) : null;
      const has = held !== null && held !== undefined && Number.isFinite(Number(held)) ? Number(held) : Infinity;
      const last = next.openedOn || next.started || "";
      const due = !isGameDate(last) || diffGameDays(last, to) >= SITE_EVERY_DAYS;
      const asked = next.opening || 0;
      const wants = asked || (next.auto && !next.street && !control.staff && due && monthlyIncome(next, boost) > next.costs && next.audience >= roomIn(next) * SITE_FULL ? Math.max(1, Math.floor(next.sites * SITE_PART)) : 0);
      const opens = Math.min(wants, kind.most - next.sites, has === Infinity ? wants : Math.floor((has * (asked ? 1 : SITE_FUNDS)) / kind.siteCost));
      if (opens > 0) {
        next.sites += opens;
        if (!control.staff) next.staff = (Number(next.staff) || 0) + Math.ceil(opens * kind.siteStaff * streetOf(next));
        next.openedOn = to;
        openCost = opens * kind.siteCost;
        notes.push(`${venture.name}: opened ${opens} more location${opens === 1 ? "" : "s"} for ${money(openCost)}, ${next.sites} in all`);
      }
      if (asked > Math.max(0, opens)) {
        next.opening = asked - Math.max(0, opens);
        notes.push(`${venture.name}: ${next.opening} more to open, waiting for ${money(kind.siteCost)} each`);
      } else delete next.opening;
    }
    // Its manager's turn, for one out in the world.
    // Do not ship a backlog of public updates or hire for the public before it has launched.
    if (launchedNow && next.auto && (!isGameDate(next.updated) || diffGameDays(next.updated, liveFrom) > 0)) next.updated = liveFrom;
    const beforeManager = next;
    const run = next.auto && live && liveDays > 0 && next.stage !== "fading" ? managed(next, liveFrom, to, { control, plans, routines, funds: typeof funds === "function" ? funds(next) : null, manager, boost }) : null;
    if (run) {
      next = run.venture;
      turns.set(venture.id, run.turn);
      if (run.report) notes.push(`${venture.name}: ${run.report}`);
    }
    // It grows by itself; the skip's own lines (filed above) were what happened beyond that.
    // His AIs on it (ais.js aiRoutines): their tier lifts the most work can do past double ("Do 1 2 3", HazePURPLEx,
    // 2026-12-18), raises its quality each week, and covers its staff where it is not a place people go.
    const { ai, work } = assignedWork(next, days, plans, routines);
    // Run on AI alone ("even the staff claiming 10 when its meant to be run just on ai", HazePURPLEx, 2026-12-18): where an
    // AI runs it and it is not a place people visit, its staff are let go, and no wages are paid from here on.
    // (Those he orders once it is there stay.)
    if (!control.staff && ai && !isPlace(next) && (Number(next.staff) || 0) > 0 && !(was.aiRun && next.staffOrder)) { notes.push(`${next.name}: run by AI, its ${next.staff} staff let go`); next.staff = 0; }
    const totalGiven = totalled.has(fold(venture.name));
    // (An update its manager shipped is a release like any other.)
    const options = { work, release: stirred.some(one => one.verdict !== "flop") || (run?.updates || 0) > 0, boost };
    const openingChurn = GROWING_STAGES.includes(next.stage) ? Math.round(was.audience * churnOf(next) * liveDays / 30) : 0;
    const grown = totalGiven ? { change: 0 } : growthOf(next, liveDays, options);
    const cap = control.marketing?.maxSpend;
    const ceiling = Number.isFinite(cap) ? Math.max(0, Math.floor(cap * 100 + 1e-9) / 100) : Infinity;
    let campaign = 0;
    if (!totalGiven && marketingOf(next) !== "none") {
      const base = growthOf({ ...next, marketing: "none" }, liveDays, options).change;
      // Scale only incremental acquisition against the opening campaign quote. Actual costs use realised trade.
      const quote = ceiling < Infinity ? businessTrade(next, liveDays, next.audience, { boost }).promo * boost.costs : 0;
      const fraction = ceiling === 0 ? 0 : quote > ceiling ? ceiling / quote : 1;
      campaign = Math.max(0, grown.change - base) * fraction;
      grown.change = base + campaign;
    }
    if (burst && !totalled.has(fold(venture.name))) grown.change += burst;
    // An explicit total includes launch. A quality-only edit takes effect next period:
    // keep the forecast's launch flag with its audience so a bonus cannot silently disappear.
    const told = foretold?.get(venture.id);
    const useForecast = told && told.stage === next.stage && !totalGiven && venture.market === was.market && !isClientWork(next);
    const crowd = live && !next.crowd ? Math.round(launchCrowd(next) * starts) : 0;
    let launch = 0;
    if (useForecast) {
      if (told.crowd) next.crowd = true;
    } else if (crowd) {
      if (!totalGiven && crowd > next.audience + grown.change) {
        launch = crowd - next.audience - grown.change;
        grown.change = crowd - next.audience;
        notes.push(`${next.name}: a launch crowd of ${crowd.toLocaleString("en-GB")}`);
      }
      next.crowd = true;
    }
    const exact = Math.max(0, next.audience + grown.change + (grown.change > 0 ? next.carry || 0 : 0));
    const capped = reachOf(next) > 0 ? Math.min(exact, reachOf(next)) : exact;
    // A client firm's handful is counted to the nearest, its part kept either way: rounded down, the one client it had
    // left at the first skip.
    if (isClientWork(next)) {
      const part = Math.max(0, Math.min(reachOf(next), next.audience + grown.change + (next.carry || 0)));
      next.audience = Math.round(part);
      next.carry = cents(part - next.audience);
    } else {
      next.audience = Math.floor(capped);
      next.carry = grown.change > 0 ? cents(capped - next.audience) : 0;
      if (useForecast) {
        const room = reachOf(next) > 0 ? reachOf(next) : Infinity;
        next.audience = Math.max(0, Math.min(room, told.audience + venture.audience - was.audience));
        next.carry = told.carry;
      }
    }
    // (Growing under its manager is what rising means.)
    if (run && next.audience > venture.audience) next.momentum = "rising";
    // Short of the staff it needs, its quality slips (a part of a point carried to the next skip).
    const cover = live ? staffCover(next, boost) : 1;
    if (ai?.lift && next.quality < ai.top) next.quality = Math.min(ai.top, Math.round(next.quality + ai.lift * months * (30 / 7)));
    if (cover < 1 && liveDays > 0) {
      const wear = (next.wear || 0) + QUALITY_SLIP_A_MONTH * (1 - cover) * liveDays / 30;
      const lost = Math.min(next.quality, Math.floor(wear));
      next.quality -= lost;
      next.wear = Math.min(0.999, wear - Math.floor(wear));
      notes.push(`${venture.name}: ${Number(next.staff) || 0} of the ${staffNeeded(next, boost)} staff it needs${lost ? `, quality down ${lost}` : ""}`);
    } else if (next.wear) delete next.wear;
    const gained = next.audience - was.audience;
    // Those on each of its tiers: who joined, who left, who moved up or down.
    const moved = next.tiers?.length ? moveTiers(next.tiers, { was: was.audience, now: next.audience, days: liveDays, quality: next.quality, buzz: (Number(next.buzz) || 0) + stirred.reduce((sum, one) => sum + one.buzz, 0) }) : null;
    if (moved) { next.tiers = moved.tiers; Object.assign(next, paidOf(moved.tiers)); }
    next.buzz = buzzAfter(said, days) + stirred.reduce((sum, one) => sum + one.buzz, 0);
    if (stirred.length) {
      next.releases = next.releases.map((rel) => {
        const one = stirred.find((entry) => entry.id === rel.id);
        return one ? { ...rel, did: { verdict: one.verdict, users: one.users, up: moved && one === stirred[0] ? moved.up : 0 } } : rel;
      });
      notes.push(...stirred.map((one) => `${venture.name}: ${one.what} ${VERDICTS[one.verdict]}${one.users ? `, ${one.users > 0 ? "+" : ""}${one.users.toLocaleString("en-GB")} ${unitOf(next)}` : ""}`));
    }
    const average = (was.audience + next.audience) / 2;
    // Its new customers this period are its sales, for one with a price to buy.
    // Accumulate fractions in the saved venture. Quotes remain pure and never consume a remainder.
    const fractions = { ...next.fractions };
    const post = (key, value) => {
      const exact = value + (fractions[key] || 0);
      const paid = Math.max(0, cents(exact + 1e-10));
      const rest = Number((exact - paid).toFixed(12));
      if (rest) fractions[key] = rest;
      else delete fractions[key];
      return paid;
    };
    const cappedPost = (key, value) => key === "promo" && ceiling < Infinity
      ? Math.min(Math.floor(ceiling * 100 / boost.costs + 1e-9) / 100, post(key, Math.min(value, ceiling / boost.costs)))
      : post(key, value);
    const trade = live ? businessTrade(next, liveDays, average, { gained, boost, post: cappedPost }) : null;
    const gross = trade ? trade.revenue : 0;
    // Existing development staff and fixed costs still apply before launch; new manager staffing applies from launch.
    const wageDue = (v, n) => (Number(v.staff) || 0) * wagePaid(v) * n / 365;
    const wages = post("payroll", launchedNow && run && !(ai && !isPlace(next)) && beforeManager.staff !== next.staff
      ? wageDue(beforeManager, days - liveDays) + wageDue(next, liveDays) : wageDue(next, days));
    const fixed = venture.stage === "closed" ? 0 : post("fixed", next.costs * months);
    const wholeCost = venture.stage === "closed" ? 0 : cents((fixed + (trade?.promo || 0) + (trade?.making || 0) + (trade?.rent || 0) + wages) * boost.costs + openCost);
    // His part of it: all of a venture of his own, his share of one owned with or by someone else.
    const share = shareOf(next, owners);
    const income = post("stakeIn", gross * share);
    const cost = post("stakeOut", wholeCost * share + arrears);
    if (Object.keys(fractions).length) next.fractions = fractions;
    else delete next.fractions;
    if (live || wholeCost) {
      const flow = audienceFlow(was.audience, next, {
        campaign, launch, release: burst, churn: openingChurn, totalGiven, forecast: useForecast && told.last?.flow,
        adjustment: venture.audience - was.audience,
      });
      next.last = { flow, fixed, promotion: trade?.promo || 0, making: trade?.making || 0, orders: trade?.orders || 0, sales: trade?.sales || 0, lost: trade?.lost || 0, revenue: gross, spent: wholeCost, short: 0, days, share: Math.round(share * 100), gained,
        ads: trade?.ads || 0, sold: trade?.sold || 0, subs: trade?.subs || 0, ordered: trade?.ordered || 0, wages, ...(trade?.rent ? { rent: trade.rent } : {}), ...(openCost ? { opened: openCost } : {}), ...(run?.report ? { auto: run.report } : {}),
        ...(moved ? { tiers: moved.rows.map(({ name, change }) => ({ name, change })), up: moved.up, down: moved.down } : {}) };
    }
    if (trade?.lost) notes.push(`${venture.name}: ${trade.lost} orders lost, more than it can serve`);
    if (!isPlace(next) && !isClientWork(next) && reachOf(next) > 0 && next.audience >= reachOf(next) && was.audience < reachOf(next)) notes.push(`${venture.name}: has reached everyone it can where it is`);
    const how = { ...payerOf(next, owners), ...(next.cash ? { cash: true } : {}) };
    if (income > 0) payments.push({ ventureId: next.id, name: venture.name, amount: income, days: liveDays, ...how });
    if (cost > 0) costs.push({ ventureId: next.id, name: venture.name, amount: cost, days, ...(openCost > 0 ? { opened: cents(Math.min(cost, openCost * share)) } : {}), ...(arrears > 0 ? { credit: cents(Math.max(arrears, costsToRun(next) * boost.costs * CREDIT_MONTHS * share)) } : {}), ...how });
    // (What it owed from before is charged with this count's costs, but it was a loss of the count that made it: counted here too, a debt of
    // £2,300 a week came to £27,000 in six weeks' summary.)
    next.earned = cents(income - (cost - arrears));
    next.history = [...next.history, { date: to, from, days, operatingResult: cents(gross - wholeCost), audience: next.audience, earned: next.earned }].slice(-VENTURES_MOST.history);
    return next;
  });
  return { ventures: normalizeVentures({ ...filed.ventures, ventures }), notes, payments, costs, turns, recordChanged: filed.changed };
};

// The ventures a company owns, however its ending is written ("Ltd", "Limited"), and what they make it a month after
// their costs: its card's figure and its line's income (GameUI/companyAccount.jsx, character.jsx).
const firmName = (value) => String(value ?? "").toLowerCase().replace(/[.,]/g, "").replace(/\b(limited|ltd|plc|inc|llc|co)\b/g, "").replace(/\s+/g, " ").trim();
export const companyVentures = (record, company) => venturesUnder(normalizeVentures(record).ventures, company);
const venturesUnder = (ventures, company) => ventures.filter((venture) => venture.stage !== "closed" && firmName(venture.owner) && firmName(venture.owner) === firmName(company));
// What one of them would be worth by itself, by the same rule (companyWorth).
export const ventureWorth = (venture, date = "") => { const year = companyMonthly([venture]) * 12; return year > 0 ? Number((year * WORTH_YEARS * companyProven([venture], date)).toPrecision(3)) : 0; };
// What the businesses he owns himself, with no company over them, are to him (BUGS.md B-64, B-65): what a year of them at their size now
// brings his own bank and takes from it, and what his part of them is worth. Every screen that says what he makes or is worth asks here.
// (One whose money goes to a company's account, or to a man he goes by, is theirs. One paid in cash goes in his pocket, not his bank.)
export const hisOwnBusinesses = (world, player = "", { date = "" } = {}) => {
  const owners = venturesOwners(world, player), routines = routinesOf(world);
  const kept = normalizeVentures(world?.ventures).ventures;
  const under = new Set(list(world?.character?.businesses).flatMap((company) => venturesUnder(kept, company?.name)).map((venture) => venture.id));
  const all = { in: 0, out: 0, worth: 0 };
  for (const saved of kept) {
    if (saved.stage === "closed") continue;
    const venture = withAiStaff(saved, routines), payer = payerOf(venture, owners), share = shareOf(venture, owners), boost = boostOf(venture, owners);
    if (payer.identity || share <= 0) continue;
    const year = monthInAll(venture, boost) * share * 12;
    if (!payer.company && !venture.cash) all[year < 0 ? "out" : "in"] += Math.abs(year);
    if (!under.has(venture.id) && EARNING_STAGES.includes(venture.stage)) all.worth += ventureWorth(venture, date) * share;
  }
  return { in: cents(all.in), out: cents(all.out), worth: cents(all.worth) };
};
// Comparison only. A projection still determines worth. Unknown or overlapping periods cannot be annualised.
export const trailingDaily = (history) => {
  let total = 0;
  let days = 0;
  let end;
  for (const row of list(history)) {
    if (!Number.isFinite(row?.operatingResult) || !(row.days > 0) || !isGameDate(row.from) || !isGameDate(row.date)
      || diffGameDays(row.from, row.date) !== row.days || (end && end !== row.from)) return null;
    total += row.operatingResult;
    days += row.days;
    end = row.date;
  }
  return days ? cents(total / days) : null;
};
export const companyMonthly = (owned, boost = NO_BOOST) => list(owned).reduce((sum, venture) => sum + (EARNING_STAGES.includes(venture.stage) ? monthlyIncome(venture, boost) - venture.costs * (boost?.costs || 1) : -venture.costs * (boost?.costs || 1)), 0);

// What a company is worth by what its ventures make it: WORTH_YEARS of their profit a year after the pay of its directors
// (his own apart: an owner's pay is no cost to a buyer), to three figures; 0 where they make it nothing.
// Each venture counts for as much of it as it has proved: the part of PROVEN_DAYS it has been out, whole after that.
// Five years of a first good week read £250,000 on a company with £374 in its account ("The worth still seems super
// wack", HazePURPLEx, 2026-12-17). With no date to go by, whole.
export const WORTH_YEARS = 5;
export const PROVEN_DAYS = 365;
// How long it has been out: since its launch, else since it was started; null where neither is known.
export const tradingDays = (venture, date) => {
  const since = list(venture?.releases).find((rel) => rel.status === "out" && isLaunch(rel) && rel.date)?.date || venture?.started;
  return isGameDate(since) && isGameDate(date) ? Math.max(0, diffGameDays(since, date) || 0) : null;
};
// The part of its full worth a company has proved, 0 to 1, by what each of its ventures makes.
export const companyProven = (owned, date, boost = NO_BOOST) => {
  let made = 0;
  let proved = 0;
  for (const venture of list(owned)) {
    const profit = Math.max(0, companyMonthly([venture], boost));
    const days = tradingDays(venture, date);
    made += profit;
    proved += profit * (days === null ? 1 : Math.min(1, days / PROVEN_DAYS));
  }
  return made > 0 ? proved / made : 1;
};
export const companyWorth = (record, company, { directors = [], account = true, date = "" } = {}) => {
  const payroll = list(directors).reduce((sum, director) => sum + (director?.name === "him" ? 0 : Number(director?.salary) || 0), 0);
  const owned = companyVentures(record, company);
  const boost = companyBoost(directors, { account });
  const year = companyMonthly(owned, boost) * 12 - payroll;
  return year > 0 ? Number((year * WORTH_YEARS * companyProven(owned, date, boost)).toPrecision(3)) : 0;
};

// --- What the AI is told --------------------------------------------------------------------------------

// In his Fortune's money, whatever it is called in the scenario.
const money = (value) => Number(value || 0).toLocaleString("en-GB", { maximumFractionDigits: 0 });
// A price, with its pence where it has any (2.99).
const priceOf = (value) => Number(value || 0).toLocaleString("en-GB", { maximumFractionDigits: 2 });
// Its tiers with the people on each now: "Free 17,110; Premium, 5 a month: 1,755".
const tiersSaid = (venture, audience = venture.audience) => tierUsers(venture.tiers, audience).map((tier) => `${tier.name}${tier.price ? `, ${priceOf(tier.price)} a month` : tier.name.toLowerCase() === "free" ? "" : " (free)"}: ${tier.users.toLocaleString("en-GB")}`).join("; ");
const releaseSaid = (venture, rel) => `"${rel.what}"${rel.size ? ` (${sizeLabels(VENTURE_KINDS[venture.kind]?.type)[rel.size].toLowerCase()})` : ""}`;
// One venture as the AI is told it, by its numbers: what the story says it makes, loses or owes comes from these.
// `days`: the period a skip is about, to say what the game grows it by in it on its own.
const FEATURES_MOST = 1500;
// Those a company of his has in other countries are told on its own line, a few words each: a manager runs them, and a dozen facts apiece
// would only make the request longer. (One whose company is gone is told like any other.)
const isBranch = (venture, all) => Boolean(venture.branchOf) && all.some((one) => one.id === venture.branchOf && one.stage !== "closed");
const abroadSaid = (venture, all, owners) => {
  const there = all.filter((one) => one.branchOf === venture.id && one.stage !== "closed"), waiting = list(venture.openIn);
  const said = [...there.map((one) => `${one.country} (${one.name}): ${one.audience.toLocaleString("en-GB")} ${unitOf(one)}${isPlace(one) ? `, ${one.sites} location${one.sites === 1 ? "" : "s"}` : ""}, ${Number(one.staff) || 0} staff, about ${money(monthlyIncome(one, boostOf(one, owners)) - one.costs)} a month`), ...waiting.map((one) => `${one}: opens at the next count`)];
  return said.length ? `ABROAD, each run by a manager there: ${said.join("; ")}` : "";
};
// What it is known for, who supplies it, in a few words.
const knownSaidOf = (venture, all, owners) => {
  const from = suppliersOf({ ventures: all }, venture), saved = from.length ? suppliedIn({ ventures: all }, owners)[venture.id]?.saved || 0 : 0;
  return [KNOWN[venture.known] ? `known for: ${KNOWN[venture.known].label.toLowerCase()}` : "", from.length ? `supplied by ${from.map((one) => one.name).join(" and ")}, his too${saved ? `, saving it ${money(saved)} a month` : ""}` : ""].filter(Boolean).join("; ");
};
const ventureLine = (saved, { plans = [], routines = null, owners = null, days = 0, manager = "", all = [] } = {}) => {
  const venture = withAiStaff(saved, routines);
  const out = venture.releases.filter((rel) => rel.status === "out" && !isLaunch(rel));
  const latest = out.slice(-2).map((rel) => `"${rel.what}"${rel.test ? " (a private test build)" : ""}${rel.result ? ` (${rel.result})` : ""}`);
  // Everything built into it before those: told of the last two alone, the Advisor lost the rest and offered them again.
  const has = [];
  for (const rel of out.slice(0, -2).reverse()) {
    if (rel.test || rel.size === "fix" || has.join("; ").length > FEATURES_MOST) continue;
    has.push(rel.what.length > 110 ? `${rel.what.slice(0, 109).trimEnd()}…` : rel.what);
  }
  const planned = venture.releases.filter((rel) => rel.status === "planned").map((rel) => `"${rel.what}"${rel.test ? " (a private test build)" : ""}${rel.date ? ` on ${rel.date}` : ""}`);
  const work = workedOn(venture, plans).length;
  const last = venture.last;
  const owner = ownerOf(venture, owners);
  const share = Math.round(shareOf(venture, owners) * 100);
  const payer = payerOf(venture, owners);
  const whose = owner === "joint"
    ? `${venture.owner}'s together, run by them both; his share ${share}%`
    : owner === "other"
    ? `${venture.owner}'s, run by them${share ? `; his share ${share}%` : "; none of it his"}`
    : owner === "identity"
      ? `held under his identity ${venture.owner}: its money goes to that identity's ${venture.cash ? "pocket, in cash" : "account"}, and in public it is ${venture.owner}'s, never his${share < 100 ? `; his share ${share}%` : ""}`
      : payer.company && !venture.cash
        ? `owned by his company ${payer.company}, in public the company's: its money goes into and out of the company's own business account, never his Fortune${share < 100 ? `; his share ${share}%` : ""}`
        : `${venture.owner ? `owned by ${venture.owner}` : "his"}${share < 100 ? `; his share ${share}%` : ""}`;
  const capacity = capacityOf(venture);
  const boost = boostOf(venture, owners), month = monthlyIncome(venture, boost) - venture.costs * boost.costs;
  const grows = days ? growthOf(venture, days, { work: assignedWork(venture, days, plans, routines).work }).change : 0;
  const typed = VENTURE_KINDS[venture.kind], here = { siteStaff: Math.ceil((typed.siteStaff || 0) * streetOf(venture)) };
  const place = isPlace(venture);
  // (One that is closed or sold is that and no more: with its clients, its staff and its momentum it read like one still running.)
  const over = venture.stage === "closed";
  const parts = over ? [venture.about ? `WHAT IT IS: "${venture.about}"` : "", venture.stage].filter(Boolean) : [
    venture.country ? `in ${venture.place && venture.place !== venture.country ? `${venture.place}, ` : ""}${venture.country}` : "",
    venture.about ? `WHAT IT IS: "${venture.about}"` : "",
    knownSaidOf(venture, all, owners),
    venture.builtOn ? `built on ${venture.builtOn}: it starts from all that one can do, and some of its people come over to this one once it is out, which the game counts` : "",
    beforeLaunch(venture) ? `${venture.stage}: NOT OUT YET, ${launchText(venture)}. Nobody but him and those he shows it to has it` : `${venture.stage}`,
    venture.cash && owner !== "identity" ? "paid in cash: its takings go into the owner's pocket and its costs come out of it, never through a bank" : "",
    `${venture.audience.toLocaleString("en-GB")} ${unitOf(venture)}${place ? ` of the ${reachOf(venture).toLocaleString("en-GB")} its locations hold` : isClientWork(venture) ? ` of the ${reachOf(venture).toLocaleString("en-GB")} its people can handle` : venture.market ? ` of about ${venture.market.toLocaleString("en-GB")} it can reach where it is` : ""}`,
    place ? `${venture.sites} location${venture.sites === 1 ? "" : "s"}, each with room for about ${Math.round(roomIn(venture) / venture.sites).toLocaleString("en-GB")}, ${here.siteStaff} staff and ${money(venture.siteRent)} a month in rent and bills; another costs ${money(typed.siteCost)} to open${venture.opening ? `; ${venture.opening} more open at the next time skip` : ""}` : "",
    isClientWork(venture) && venture.audience >= reachOf(venture) ? "its people are full: it takes on no more clients until it hires" : "",
    priceOver(venture) > 1.05 ? "charges more than people think it worth: it wins fewer and loses more" : "",
    `quality ${venture.quality}/100; momentum ${venture.momentum}`,
    rateOf(venture) ? `ads and in-app money about ${priceOf(rateOf(venture))} a month from each of them` : "",
    venture.sale ? `sells for ${priceOf(venture.sale)} to each new one, once` : "",
    venture.subscription && venture.paying && isClientWork(venture) ? `each client pays about ${priceOf(venture.subscription)} a month` : venture.tiers?.length > 1 ? `tiers: ${tiersSaid(venture)}` : venture.subscription && venture.paying ? `a subscription of ${priceOf(venture.subscription)} a month that ${venture.paying}% of them pay` : "",
    buzzWord(venture.buzz) ? `${buzzWord(venture.buzz).toLowerCase()} since its last release, fading` : "",
    venture.orders ? `each orders ${venture.orders} time${venture.orders === 1 ? "" : "s"} a week, about ${priceOf(venture.price)} an order` : "",
    venture.sale || venture.subscription || venture.orders ? `he keeps ${venture.cut}% of what customers pay` : "",
    venture.unitCost ? `each sale or order costs ${priceOf(venture.unitCost)} to make or deliver` : "",
    capacity !== Infinity ? `it can serve ${capacity.toLocaleString("en-GB")} orders a week` : "",
    venture.staff !== null && venture.staff !== undefined ? `${venture.staff} staff at ${money(venture.wage)} a year each` : "",
    staffNeeded(venture) > (Number(venture.staff) || 0) ? `short-staffed: needs ${staffNeeded(venture)} staff at this size, so it grows slower and its quality slips` : "",
    venture.owed > 0 ? `owes ${money(venture.owed)} of bills it could not pay: until paid its staff walk out and its quality and momentum fall` : "",
    churnOf(venture) > 0 && venture.audience > 0 && GROWING_STAGES.includes(venture.stage) ? `about ${(churnOf(venture) * 100).toFixed(1)}% of its ${unitOf(venture)} leave a month (fewer with better quality, more with a higher price)` : "",
    marketingOf(venture) !== "none"
      ? `marketing: ${MARKETING_LEVELS[marketingOf(venture)].label.toLowerCase()} (${money(businessTrade(venture, 7).promo)} a week)${venture.promo ? `, running: ${venture.promo}` : ""}`
      : venture.promo ? `running: ${venture.promo} (no marketing behind it)` : "",
    venture.costs ? `running costs ${money(venture.costs)} a month` : "",
    EARNING_STAGES.includes(venture.stage) ? `about ${money(month)} a month at this size, after its costs${share < 100 ? ` (${money((month * share) / 100)} of it his)` : ""}` : "",
    last ? `last time skip: ${[last.gained ? `${last.gained > 0 ? "+" : ""}${last.gained.toLocaleString("en-GB")} ${unitOf(venture)}` : "", last.sales ? `${last.sales.toLocaleString("en-GB")} sold` : "", last.orders ? `${last.orders.toLocaleString("en-GB")} orders served` : ""].filter(Boolean).join(", ") || "no change"}${last.lost ? `, ${last.lost.toLocaleString("en-GB")} lost for want of capacity` : ""}, took in ${money(last.revenue)}, spent ${money(last.spent)}${last.short ? `, ${money(last.short)} of it could not be paid` : ""}${last.auto ? `; ${last.auto}` : ""}` : "",
    venture.team ? `team: ${venture.team}` : "",
    latest.length ? `latest: ${latest.join(", ")}` : "",
    has.length ? `BUILT INTO IT ALREADY, never offered or made again as new: ${has.join("; ")}` : "",
    planned.length ? `RELEASES DUE: ${planned.join(", ")}` : "",
    work ? `he planned ${work} session${work === 1 ? "" : "s"} ${owner === "other" ? "helping with" : "of work on"} it this period` : "",
    venture.auto ? `run by ${manager || "its manager"}: the game ships its updates, staffs it and markets it every skip` : "",
    // (By how much is told once, exactly, at the end: skipVenturesReminder. Two figures let the story take its pick.)
    // (Nor of one that stands still: a full cafe five years running "grows this period", by one of its 776.)
    days && Math.round(grows) && Math.abs(grows) >= (venture.audience >= 100 ? venture.audience / 100 : 0) ? `the game ${grows > 0 ? "grows" : "shrinks"} it by itself this period, to the figure under Ventures' Numbers` : "",
    abroadSaid(venture, all, owners),
  ].filter(Boolean);
  return `- ${venture.name} (${VENTURE_KINDS[venture.kind].label}${venture.platform ? `, ${venture.platform}` : ""}; ${whose}): ${parts.join("; ")}`;
};

// What every line says in the same words, said once under them (toldOnce.js).
// i18n-ignore: the model's instructions, never shown.
const NEW_NOTE = "NEW from the time skip just past: tell him once, in a line, how it did, through the world (a sales email, a chart, a call), by these numbers";
// i18n-ignore: the model's instructions, never shown.
const LINE_NOTES = [
  { long: " (fewer with better quality, more with a higher price)", once: "Fewer leave one with better quality, more one with a higher price." },
  { long: "; he keeps 100% of what customers pay", once: "He keeps all that customers pay, where no share is given." },
  { long: ": the game ships its updates, staffs it and markets it every skip", once: "Where somebody runs one, the game ships its updates, staffs it and markets it every skip." },
  { long: NEW_NOTE, short: "NEW", once: "NEW is from the time skip just past: tell him once, in a line, how it did, through the world (a sales email, a chart, a call), by these numbers." },
  { long: "; the game grows it by itself this period, to the figure under Ventures' Numbers", short: "; it grows this period", once: "By how much is under Ventures' Numbers." },
];

// The kinds as the Advisor is given them, by group.
const kindsOf = (type) => Object.keys(VENTURE_KINDS).filter((key) => VENTURE_KINDS[key].type === type);
const KINDS_SAID = `${kindsOf(undefined).filter((key) => !["business", "other"].includes(key)).join(", ")}; places: ${kindsOf("place").join(", ")}; client work: ${kindsOf("client").join(", ")}; or business or other`;
const ADVISOR_GRAMMAR = [
  "To start or change one, add a line at the end of the reply (the game files it and takes it out of what is shown):",
  `[VENTURE] add | name: <its name> | kind: <${KINDS_SAID}> | platform: <where it lives> | stage: <idea, building, launched, growing, big, fading or closed> | owner: <him, his company, one of his identities, or someone else such as his wife> | costs: <running costs a month> | about: <what it is and does, who it is for, a sentence or two> | notes: …`,
  "Pick the kind that is exactly it: a café, club or gym is a place, a consultancy or security firm is client work, and each starts with its usual prices, staff and wages, so give only what he sets otherwise. A PLACE makes its money from the regulars its locations hold (orders and price, or a gym's subscription): full, it grows only by opening more: open: <how many more, opened and paid for at the next time skip>; locations: <how many it has now>; rent each: <a month>. CLIENT WORK is paid a fee by each client (fee: <a month>) and takes on only as many as its staff can handle: it grows by hiring. Both can charge more the better they are, up to twice the usual at quality 100. kind: business is for one that fits none of these.",
  "What it is (about), where given, is settled and his: whatever is told, built or said of it fits it. Write about: only for one that has none, from what he has said of it, never as a log of changes: a line never writes over it, and he changes it himself on its card in Ventures.",
  "How it makes money, on any kind, any mix: rate: <ads and in-app money a month from each of its audience> | price to buy: <a price each new one pays once: a game, a book, a gadget> | tiers: <every price tier it has, cheapest first, each with its price a month: Free 0, Premium 5, Pro 12> (an app or online business; the game works out how many are on each and moves them, so never give numbers of people) | orders: <how often each customer orders a week> | price: <an average order> | cut: <% of sales, subscriptions and orders he keeps: 70 on the app stores> | cost to make: <what each sale or order costs> | capacity: <orders a week it can serve> | market: <how many it can reach where it is> | marketing: <none, light, standard, heavy or national campaign: how hard it is marketed; each costs more of its takings a week (5%, 10%, 20%, 35%) and grows it faster, heavy and national lifting the most it can grow a month> | promo: <the offer or campaign it runs, its name only: the marketing level is what grows it> | stake: <his share in percent, where it is not all his> | cash: yes <paid in cash, as crime is>.",
  "Its staff: staff: <how many> | wage: <a year each>. One that sells order by order (a café, a delivery service) serves what its staff can; anything else needs one for every so many of its audience (an app 5,000 users, a game 10,000, a shop 2,000, a channel 100,000), at most what half its takings pay: short of them it grows slower and its quality slips, and staff past that grow it faster. Hires and firings are lines: staff: +2.",
  "Abroad: open in: <a country, or a city in it>, on one that is out: it opens there too, paid for at the next count, with a manager of its own. One begun abroad from the first day: country: <that country>, on its add line.",
  "known for: <cheap, the best, good to work for, not to be crossed or none, his word> | supplied by: <companies of his that supply it, for lower costs>.",
  "BUYING a firm, with its people and customers: [VENTURE] buy | kind: <a place, client work, shop, app, game, or a supplier: food, logistics, energy, pharma, robotics, semiconductors, telecoms, aerospace, media, banking, property> | in: <country or city> | size: <small, medium or large> | owner: <his company that pays, or him>. The game names it, prices it and takes the money: say neither.",
  "Handed to his manager: auto: yes (auto: no takes it back): the game then ships its updates, staffs it and markets it every skip, and never touches its prices.",
  "A new one built on another of his (its technology, its customers): built on: <that one's exact name>. It starts nearly as good, and some of that one's people come over to it.",
  "One product is ONE venture: a new tier, a price, a subscription, an edition or a business version of it is an update of its lines, never a second venture.",
  "ITS LAUNCH is his decision, and the only thing that puts it out. On the add or an update line: launch: <YYYY-MM-DD, now, hold or none> | hold: <until what, where it is on hold>. Where he says when, file it. Where he has not, leave it out: never pick a day yourself, and ask him at most once. launch: now when he says to release it, and only then (stage: launched on one still being built does nothing); launch: hold when somebody must agree first, or he says not yet. Nothing else launches it: not a release, a finished build, nor a build sent to anyone. To take one back off the market: stage: building.",
  "Where he changes what it is, asks for its description to be written again, or it is renamed or parts from a partner it was built for: new about: <the whole of what it is now, a sentence or two>.",
  "[VENTURE] update | name: … | field: value   (any of the above, stage, quality 0-100, momentum: rising, steady or falling, platform, team, notes (a note is added under the ones before it), new name)",
  "[VENTURE] release | name: … | what: <the update, feature, video, episode, single, edition, new menu…> | size: <fix, update or big> | date: <YYYY-MM-DD, or today to ship it now> | test: yes   (test: yes only for a test build, a demo or a build sent to somebody: nobody else gets it. Whatever else he ships, a new feature included, is a release: the game decides how it goes down by its size and the thing's quality, and what it brings: people, some moving up a tier, good or bad press for weeks. Plan it for a day ahead, a fix in days, an update in about two weeks, a big version in about six; the time skip it falls in says how it did)",
  "[VENTURE] remove | name: …   (he shuts it down for good)",
  // (His social accounts: a save of 2026-12-18, HazePURPLEx, had a venture called "Rostra account".)
  "Add one the moment he starts something (an idea he means to build counts), with audience 0. His social media accounts are never ventures: what follows him there comes with his Public profile (raise it with a stats line where the story or his EVENT > makes him widely known), and his companies' and products' accounts come with them. Once it is out the game grows it by itself every time skip, from its quality, momentum, offers, releases and the work, routines and staff behind it: it never fades for want of his work, only for a reason in the story (stage: fading). Never give it subscribers, players or sales yourself, and never make a release take off by deciding it, unless the player declares it outright (an EVENT > or an Action of his): then it happens as he says, and you write the line that files it. Nobody in the story explains or lectures on what cannot happen: the time skip shows how it does. The game works out its money from its lines and pays it each time skip, into his Fortune or the account of whoever owns it: never pay it, or write its income anywhere else.",
  "A business that sells to customers is kept here, with its lines, never also as a business with an income on his Character sheet: it would be paid twice. The company that owns it stays on his sheet, with no income of its own from it.",
  "Commands: VENTURE > <name>, <kind>: starts one. RELEASE > <name>: <what> [on <date>]: plans a release.",
].join("\n");

// `date`: today's, so one whose numbers the time skip just brought is marked new, for the story to tell him how it did.
export const advisorVenturesBlock = (record, { player = "", owners = null, date = "", routines = null } = {}) => {
  const v = normalizeVentures(record);
  const operations = v.enterprise?.firms.map(f => f.name + " (" + f.stage + "), " +
    f.orders.reduce((n,o)=>n+o.left,0) + " units outstanding, " + f.invoices.reduce((n,i)=>n+i.sum,0)/100 +
    " awaiting collection. " + (f.events.at(-1)?.text || "")).join("\n");
  const summary = operations ? "Manufacturing accounts (settled by the engine, never duplicate their revenue or orders):\n" + operations + "\n" : "";
  if (summary && !v.ventures.length) return summary;
  // With none yet, only how to start one: every game's Advisor carries this, so it is kept short.
  if (!v.ventures.length) return `[${player || "His"} Ventures, Kept by the Game]\nNone yet. When he starts a channel, game, app, podcast, music, book, shop or business, add at the end of the reply: [VENTURE] add | name: … | kind: <${KINDS_SAID}> | stage: building until it is out (idea only while he is just talking of it) | launch: <YYYY-MM-DD, now, or hold, as he says; left out where he has not said> | owner: … | about: <what it is and who it is for> | auto: yes where someone runs it for him (and how it makes money where it is not a place or client work, which start with their usual: rate, price to buy, tiers: Free 0, Premium 5, orders and price, cut). One product is one venture. Only launch puts it out, on the day he gives, or now. The game grows it from then and pays its money.`;
  return [
    `[${player || "His"} Ventures, Kept by the Game]`,
    toldOnce(v.ventures.filter((venture) => !isBranch(venture, v.ventures)).map((venture) => `${ventureLine(venture, { owners, routines, manager: v.settings.manager, all: v.ventures })}${date && venture.history.at(-1)?.date && venture.history.at(-1).date === (v.books?.on === date ? v.books.to : date) && venture.stage !== "closed" ? ` — ${NEW_NOTE}` : ""}`), LINE_NOTES).join("\n"),
    summary + ADVISOR_GRAMMAR,
  ].join("\n");
};

// The last words of a time skip's request, where a long prompt is followed best: each venture's figures at the start and
// the end of the period, which its story uses as they are. Its events were written by numbers of their own while its
// venture line kept the game's (276 members in the story, 144 on the card: HazePURPLEx, Fate London, 2026-12-15), and
// still were when the figure was "about" and the story might pass it ("the story doesn't seem to pull from the app and
// just makes its own thing up": 23,400 users and a Version 1.3 told, 18,865 and none on the card, 2026-12-17). So they
// are worked out here as settleVentures will, and nothing invites another.
// `after`: the record as the period leaves it, worked out beforehand (businessDays.js settleBusiness), or null where no books are
// done in it; `next`: the day they next are. (With neither, the period's `days` are settled here.)
export const skipVenturesReminder = (record, { player = "", plans = [], routines = [], owners = null, controls = {}, funds = null, days = 0, to = "", after: worked, next = "" } = {}) => {
  const v = normalizeVentures(record);
  const launching = (venture) => beforeLaunch(venture) && isGameDate(venture.launch) && isGameDate(to) && diffGameDays(venture.launch, to) >= 0;
  const counted = v.ventures.filter((venture) => GROWING_STAGES.includes(venture.stage) || launching(venture) || (venture.stage !== "closed" && !beforeLaunch(venture) && venture.audience > 0));
  const unmade = v.ventures.filter((venture) => venture.stage === "building" && !launching(venture) && ownerOf(venture, owners) !== "other");
  if (!counted.length && !unmade.length) return "";
  const from = days > 0 && isGameDate(to) ? addGameDays(to, -days) : "";
  const after = new Map((worked !== undefined ? worked?.ventures ?? [] : from ? settleVentures(v, from, to, { plans, routines, owners, controls, funds }).ventures.ventures : []).map((venture) => [venture.id, venture]));
  const still = worked === null;
  const count = (value) => value.toLocaleString("en-GB");
  const abroad = counted.filter((venture) => isBranch(venture, v.ventures)), opened = [...after.values()].filter((venture) => venture.branchOf && !v.ventures.some((one) => one.id === venture.id));
  const lines = counted.filter((venture) => !abroad.includes(venture)).map((venture) => {
    const then = after.get(venture.id);
    const full = isPlace(venture) && venture.audience >= reachOf(venture) ? "full: it takes no more until another location opens" : isClientWork(venture) && venture.audience >= reachOf(venture) ? "full: it takes no more until it hires" : venture.market > 0 && venture.audience >= venture.market ? "full: it takes no more until the story opens it" : "";
    const due = venture.releases.filter((rel) => rel.due || (rel.status === "planned" && (!isGameDate(rel.date) || !to || diffGameDays(rel.date, to) >= 0))).map((rel) => {
      const did = then?.releases.find((one) => one.id === rel.id)?.did;
      return `${releaseSaid(venture, rel)}${rel.test ? " (a private test build: nobody else gets it)" : ""}${rel.date ? ` on ${rel.date}` : ""}${did ? `, ${VERDICTS[did.verdict]}${did.users ? ` (${did.users > 0 ? "+" : ""}${count(did.users)} of those ${unitOf(venture)})` : ""}` : ""}`;
    });
    const last = venture.releases.filter((rel) => rel.status === "out").at(-1);
    const parts = [
      launching(venture) ? `LAUNCHES on ${venture.launch}, and not a day before` : "",
      `${count(venture.audience)} ${unitOf(venture)} at the start${then && then.audience !== venture.audience ? `, ${count(then.audience)} on ${to}` : then ? ", and no more by the end" : still ? ", and the same all period" : ""}`,
      full,
      venture.sale ? `${priceOf(venture.sale)} to buy` : "",
      venture.tiers?.length > 1 ? `${then?.tiers?.length && then.audience !== venture.audience ? `tiers on ${to}: ${tiersSaid(then)}` : `tiers: ${tiersSaid(venture)}`}${then?.last?.up || then?.last?.down ? ` (${[then.last.up ? `${count(then.last.up)} moved up` : "", then.last.down ? `${count(then.last.down)} moved down` : ""].filter(Boolean).join(", ")})` : ""}` : venture.subscription && venture.paying ? `${priceOf(venture.subscription)} a month, paid by ${venture.paying >= 100 ? "every one of them" : `${venture.paying}% of them, the rest free`}` : "",
      then?.last ? `takes in ${money(then.last.revenue)} and spends ${money(then.last.spent)} over the period` : "",
      then && then.staff !== null && then.staff !== undefined ? `${then.staff} staff${Number(then.staff) !== (Number(venture.staff) || 0) ? ` by the end (${Number(venture.staff) || 0} now)` : ""}` : "",
      then?.last?.auto || "",
      due.length ? `comes out: ${due.join(", ")}` : `no new version${/shipped/.test(then?.last?.auto || "") ? " beyond that" : ""} comes out${last ? ` (the last was "${last.what}"${last.date ? `, ${last.date}` : ""})` : ""}`,
    ].filter(Boolean);
    return `- ${venture.name}: ${parts.join("; ")}.`;
  });
  if (abroad.length) lines.push(`- Abroad: ${abroad.map((venture) => `${venture.name}, ${count(venture.audience)} ${unitOf(venture)}${after.has(venture.id) && after.get(venture.id).audience !== venture.audience ? `, ${count(after.get(venture.id).audience)} on ${to}` : ""}`).join("; ")}.`);
  if (opened.length) lines.push(`- OPENS in this period: ${opened.map((venture) => `${venture.name}, in ${venture.country}${venture.started ? `, on ${venture.started}` : ""}`).join("; ")}.`);
  return [
    `[${player ? `${player}'s` : "The Player's"} Ventures' Numbers: the Story Reads Them, Never Makes Them]`,
    ...lines,
    ...(still && lines.length ? [`Nothing of theirs is counted or paid in this period${next ? `; the next is on ${next}` : ""}.`] : []),
    ...unmade.map((venture) => `- ${venture.name}: NOT OUT, the whole period; ${launchText(venture)}. It is on no store and open to nobody: no users, buyers, reviews or press of it as something people can get, and nothing in the period launches it.${(() => { const due = venture.releases.filter((rel) => rel.status === "planned" && isGameDate(rel.date) && isGameDate(to) && diffGameDays(rel.date, to) >= 0); return due.length ? ` Ready in it: ${due.map((rel) => `${releaseSaid(venture, rel)}${rel.test ? " (a private test build)" : ""} on ${rel.date}`).join(", ")}; that is not a launch.` : ""; })()}`),
    "Any event that counts one's members, users, players, buyers, sales, staff, price or takings writes the figure above, exactly, never its own, never rounded up and never ahead of it; on a day in between, one between the two. A release not listed above has not come out: people may ask for it or work on it, no more. How well it goes shows in what people do and say, not in a bigger number.",
    "Only an event that is itself about something else moving the count (a ban, a scandal, a night on television, a waitlist that stops it) may give another, and only with its venture update line giving that same number as its new total (audience: <total>, and market: <total> where it stops there). No line, no other number.",
  ].join("\n");
};

// `days`: the period's, so each line says what the game grows it by in it on its own.
export const skipVenturesBlock = (record, { player = "", plans = [], routines = [], owners = null, days = 0 } = {}) => {
  const v = normalizeVentures(record);
  const going = v.ventures.filter((venture) => venture.stage !== "closed");
  if (!going.length) return "";
  const who = player || "the player";
  return [
    `[${who}'s Ventures This Period]`,
    ...toldOnce(going.filter((venture) => !isBranch(venture, going)).map((venture) => ventureLine(venture, { plans, routines, owners, days, manager: v.settings.manager, all: going })), LINE_NOTES),
    `The game grows each one by itself this period (from its quality, momentum, offers, releases and the work, routines and staff behind it), and pays its money from its lines: tell its period by these numbers. Nothing fades for want of ${who}'s work. Write an audience line only for an event that is itself about something else moving it: a scandal, a ban, a rival, a night on television, a release that flops; a fading one is one the story gives a reason to (stage: fading). Where the story has fewer than that (a waitlist, invitations only, vetting, a launch nobody noticed), write its new total: it stands in place of the game's figure, and the story and the numbers must agree. Where the story caps it (a room that is full, a list sold out, new people only on a waitlist), add market: <the number it stops at>, and it grows no further until the story opens it again with a higher one.`,
    `Where ${who} has knowledge or powers beyond his time (his Character sheet and the scenario say so: what is coming, ideas and playbooks proven later, tools far ahead of the world's), they count in full: what he builds with them can be far better than an ordinary founder's, written as its quality, which the game grows it by. What holds it back is the world, not him: what it can serve, the people it can reach where it is, the money to pay for it, and people saying yes (landlords, staff, rivals who fight back).`,
    ...(going.some((venture) => venture.about) ? ["WHAT IT IS, where a venture gives it, is settled: every event, customer, review and headline about it fits it, and none gives it another purpose or features that go against it."] : []),
    `One run by its manager is run by the game: its updates, staff and marketing are done; tell them as done. One someone else owns moves by their work and skill.`,
    `For each one that changed beyond the game's own growth, write a characterUpdates line: venture update | name: <its name> | audience: <+N or -N beyond the game's growth; or the new total, which then stands in place of it> | quality: <0-100> | momentum: <rising, steady or falling> | stage: <growing, big or fading, if it changed; never launched: its launch is the game's> | release: <a release that came out this period, as listed; never a new one, nor one already listed as out> | result: <how it did, a few words>; one that sells order by order may also give capacity: <orders a week it can now serve>, staff: <+N or -N> (staff who quit or joined), locations: <+N or -N> (a place's, only where the story closes or gives him one) and orders: <how often a customer orders a week, if that changed>. A release listed as due comes out on its day unless an event stops it. The game works out its money from these and pays it: never write its income.`,
    `What grows big shows in the world: a following raises his Public profile with its stat line; sponsors, collaborators, fans, critics and the press may come to him.`,
  ].join("\n");
};
