/*! Open Historia — investors, selling a venture, and a company on the stock market © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "5 6 AND 2" (HazePURPLEx, 2026-12-17), of: people offer him money for a slice of his company by what it is worth; he
// takes it, asks for more or refuses, or sells a whole app for a big payday; and later he floats it, with a share price
// that moves every skip. Kept with his deals (world.deals, deals.js):
//
//   offers   [{ id, kind: slice | whole, who, what, percent, money, status, date, until, final, share }]
//            share: what part of the whole company a taken slice gave them (percent is of his part), for its shareholders
//            status: offered; accepted; refused; gone (he never answered). `what`: the company, or the venture
//   seeking  [names]: the companies he wants investors for and the ventures he has put up for sale: offers come sooner
//   floats   [{ company, base, marked, mood, price, since, history: [{ date, price }] }]: one on the stock market
//   gifts    [{ company, who, percent, date }]: shares he gave someone, a part of the whole company (giveShares)
//
// Only he accepts, refuses, floats or trades. Who comes and what they offer is worked out from how things stood before the
// time skip, so the story tells the same. Pure.
import { firstSum } from "./amounts.js";
import { keepLive } from "./keepLive.js";
import { lineBody, taggedLine } from "./recordLine.js";
import { settleEnterprise } from "./enterprise.js";
import { addGameDays, diffGameDays, isGameDate, normalizeGameDate } from "./gameDates.js";
import { fortuneOf, holderFirmOf, normalizeCharacter, withGroupWorths, withMoneyIn, withMoneyOut } from "./character.js";
import { EARNING_STAGES, companyVentures, normalizeVentures, ownerOf, payerOf, venturesOwners, ventureWorth } from "./ventures.js";
import { personStatValue } from "./person.js";
import { resolveBusinessOffer } from "./businessOffers.js";
import { techAtWork } from "./techAtWork.js";
import { investorsBy } from "./moneyDoors.js";
import { statsAtWork } from "./yourStats.js";

const list = (value) => (Array.isArray(value) ? value : []);
const oneLine = (value, most = 120) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const fold = (value) => oneLine(value, 200).toLowerCase();
const cents = (value) => Math.round((Number(value) || 0) * 100) / 100;
const dateOf = (value) => (isGameDate(oneLine(value, 20)) ? normalizeGameDate(oneLine(value, 20)) : "");
const count = (value) => Number(value || 0).toLocaleString("en-GB", { maximumFractionDigits: 0 });
const nice = (value) => (value > 0 ? Number(Number(value).toPrecision(2)) : 0);
const chance = (text) => {
  let hash = 2166136261;
  for (const letter of String(text)) hash = Math.imul(hash ^ letter.codePointAt(0), 16777619);
  hash = Math.imul(hash ^ (hash >>> 15), 2246822507);
  return ((hash ^ (hash >>> 13)) >>> 0) / 4294967296;
};
let made = 0;
const newId = () => `offer-${globalThis.crypto?.randomUUID?.().slice(0, 8) || `${Date.now().toString(36)}${(made += 1)}`}`;

export const SLICE_FROM = 50000; // what a company must be worth for anyone to want a part of it
export const WHOLE_FROM = 100000; // and a venture, for anyone to want all of it
export const FLOAT_FROM = 5000000; // and a company, to go on the stock market
export const SHARES = 10000000;
export const FLOAT_SOLD = Object.freeze([10, 20, 30, 40, 49]);
const OPEN_DAYS = 30;
const OFFERS_MOST = 40;
const HISTORY_MOST = 60;
// Invented, every one.
const INVESTORS = ["Marlowe & Pike Ventures", "Cass Adeyemi, a private investor", "Northgate Capital", "The Halloran Fund", "Ines Varga, a private investor", "Lanternhouse Partners", "Ravenscar Equity", "Tobias Wren, a private investor", "Cobalt Row Capital", "The Penhallow Family Office"];
const BUYERS = ["Axwell Systems", "Corvane Group", "Meridian Software", "Holt & Lyle Media", "Stratum Holdings", "Kestrel Digital", "Ardent Technologies", "Vantry International"];

const normalizeOffer = (raw) => {
  const what = oneLine(raw?.what, 100);
  const who = oneLine(raw?.who, 100);
  if (!what || !who || !(Number(raw.money) > 0)) return null;
  return { id: oneLine(raw.id, 60) || newId(), kind: raw.kind === "whole" ? "whole" : "slice", who, what, percent: raw.kind === "whole" ? 100 : Math.max(0.1, Math.min(100, Number(raw.percent) || 10)), money: cents(raw.money), status: ["offered", "accepted", "refused", "gone"].includes(raw.status) ? raw.status : "offered", date: dateOf(raw.date), until: dateOf(raw.until), ...(raw.final === true ? { final: true } : {}), ...(oneLine(raw.into, 100) ? { into: oneLine(raw.into, 100) } : {}), ...(Number(raw.share) > 0 ? { share: Math.round(Math.min(100, Number(raw.share)) * 100) / 100 } : {}),
    // What its percent is of (businessOffers.js): "company", points of the whole; none, a part of his part, as kept before.
    ...(raw.basis === "company" ? { basis: "company" } : {}), ...(["sale", "issue"].includes(raw.operation) ? { operation: raw.operation } : {}), ...(raw.opened === true ? { opened: true } : {}) };
};
const normalizeFloat = (raw) => (oneLine(raw?.company, 100) && Number(raw.price) > 0 ? { company: oneLine(raw.company, 100), base: cents(raw.base), marked: cents(raw.marked), mood: Math.max(0.4, Math.min(2.5, Number(raw.mood) || 1)), price: Math.round(Number(raw.price) * 10000) / 10000, since: dateOf(raw.since), history: list(raw.history).map((row) => ({ date: dateOf(row?.date), price: Math.round((Number(row?.price) || 0) * 10000) / 10000 })).filter((row) => row.date && row.price > 0).slice(-HISTORY_MOST) } : null);
export const normalizeInvestors = (raw) => ({
  // (One he took holds that investor's shares for as long as the company is his: it never goes.)
  offers: keepLive(list(raw?.offers).map(normalizeOffer).filter(Boolean).filter((offer, index, all) => all.findIndex((one) => one.id === offer.id) === index), OFFERS_MOST, (offer) => (offer.status === "accepted" ? 0 : offer.status === "offered" ? 2 : 1)),
  floats: list(raw?.floats).map(normalizeFloat).filter(Boolean).filter((one, index, all) => all.findIndex((other) => fold(other.company) === fold(one.company)) === index),
  seeking: [...new Set(list(raw?.seeking).map((name) => oneLine(name, 100)).filter(Boolean))].slice(0, 30),
  gifts: list(raw?.gifts).map((one) => (oneLine(one?.company, 100) && oneLine(one?.who, 100) && Number(one.percent) > 0 ? { company: oneLine(one.company, 100), who: oneLine(one.who, 100), percent: Math.round(Math.min(100, Number(one.percent)) * 100) / 100, date: dateOf(one.date) } : null)).filter(Boolean).slice(-60),
});
const kept = (world) => normalizeInvestors(world?.deals);
const withKept = (world, change) => ({ ...world, deals: { ...(world?.deals || {}), ...change } });

// --- What there is to sell -------------------------------------------------------------------------------
export const companiesOf = (world) => normalizeCharacter(world?.character).businesses.filter((b) => !b.heldBy && !["closed", "sold"].includes(b.status));
const companyNamed = (world, name) => companiesOf(world).find((b) => fold(b.name) === fold(name)) || null;
// (One of an identity's of his is his to sell too: what it fetches goes into that man's bank.)
const hisVentures = (world, leader = "") => { const owners = venturesOwners(world, leader); return normalizeVentures(world?.ventures).ventures.filter((venture) => EARNING_STAGES.includes(venture.stage) && ["him", "identity"].includes(ownerOf(venture, owners))); };
export const ventureForSale = (world, name, leader = "") => hisVentures(world, leader).find((venture) => fold(venture.name) === fold(name)) || null;
export const floatOf = (world, name) => kept(world).floats.find((one) => fold(one.company) === fold(name)) || null;
const fame = (world) => Number(personStatValue(world, "Public profile")) || 0;

// --- Shares he gives ----------------------------------------------------------------------------------------
// "how do i give shares to people"; "yeah build it" (HazePURPLEx, 2026-12-18): a part of one of his companies given to
// someone, by name, out of his own stake. No money moves, and nothing is paid them for it: ownership, on the
// shareholders' bar by name. `percent` is of the whole company, never more than he holds. Taken back the same way.
export const giftsOf = (world, company = "") => kept(world).gifts.filter((one) => !company || fold(one.company) === fold(company));
export const giveShares = (world, company, who, percent, { date = "" } = {}) => {
  const held = companyNamed(world, company);
  const name = oneLine(who, 100);
  const part = Math.round(Math.min(Number(percent) || 0, held?.stake || 0) * 100) / 100;
  if (!held || !name || !(part > 0)) return world;
  const gifts = kept(world).gifts;
  const had = gifts.find((one) => fold(one.company) === fold(held.name) && fold(one.who) === fold(name));
  const nextGifts = had ? gifts.map((one) => (one === had ? { ...one, percent: Math.round((one.percent + part) * 100) / 100, date: dateOf(date) || one.date } : one)) : [...gifts, { company: held.name, who: name, percent: part, date: dateOf(date) }];
  return withKept(withStake(world, held.name, (stake) => stake - part), { gifts: nextGifts });
};
export const takeShares = (world, company, who, percent = Infinity) => {
  const held = companyNamed(world, company);
  const gifts = kept(world).gifts;
  const had = held ? gifts.find((one) => fold(one.company) === fold(held.name) && fold(one.who) === fold(who)) : null;
  if (!had) return world;
  const part = Math.round(Math.min(had.percent, Number(percent) > 0 ? Number(percent) : had.percent) * 100) / 100;
  const nextGifts = part >= had.percent ? gifts.filter((one) => one !== had) : gifts.map((one) => (one === had ? { ...one, percent: Math.round((one.percent - part) * 100) / 100 } : one));
  return withKept(withStake(world, held.name, (stake) => stake + part), { gifts: nextGifts });
};

// How much more than they first say they would pay, as a part of it: theirs from the day they come.
const spareOf = (id) => 0.08 + chance(`${id}|most`) * 0.32;

// --- Who comes ---------------------------------------------------------------------------------------------
// The day after `from` the next comes, about every `every` days, by the one roll its day and name give.
const comesOn = (seed, every) => 1 + Math.floor(-Math.log(1 - chance(`${seed}|when`)) * every);
export const offersComing = (world, from, to, { leader = "" } = {}) => {
  if (!world?.character || !isGameDate(from) || !isGameDate(to)) return [];
  const days = diffGameDays(from, to) || 0;
  const { offers, floats, seeking } = kept(world);
  const open = (name) => offers.some((offer) => offer.status === "offered" && fold(offer.what) === fold(name) && !(offer.until && diffGameDays(offer.until, to) > 0));
  const sought = (name) => seeking.some((one) => fold(one) === fold(name));
  // (More from each with what he has found of investing: techAtWork.js.)
  // (And by what he is: Connections brings those with more money, Business makes them pay more: yourStats.js. A woman of his in
  // money too, where the business is: moneyDoors.js.)
  const he = statsAtWork(world), known = 1 + fame(world) / 50, more = techAtWork(world, { date: from }).offers * he.offers * he.investors * he.herTerms;
  const coming = [];
  const add = (kind, what, every, hot, build) => {
    const seed = `${from}|${kind}|${fold(what)}`;
    const day = comesOn(seed, every / (known + hot));
    if (day > days || open(what)) return;
    const names = kind === "whole" ? BUYERS : INVESTORS;
    // Priced on a part of the whole company's worth, and kept as that: points of the whole (businessOffers.js).
    const id = `offer-${from}-${kind}-${fold(what).replace(/[^a-z0-9]+/g, "-")}`, built = build((part) => chance(`${seed}|${part}`));
    coming.push({ id, kind, ...(kind === "slice" ? { basis: "company" } : {}), what, who: names[Math.floor(chance(`${seed}|who`) * names.length)], ...built, ...(he.opensWithMost ? { money: nice(built.money * (1 + spareOf(id))), opened: true } : {}), status: "offered", date: addGameDays(from, day), until: addGameDays(from, day + OPEN_DAYS), day });
  };
  for (const company of companiesOf(world)) {
    if (company.value < SLICE_FROM || company.stake < 20 || floats.some((one) => fold(one.company) === fold(company.name))) continue;
    const hot = Math.max(0, ...companyVentures(world.ventures, company.name).map((venture) => Number(venture.buzz) || 0));
    add("slice", company.name, sought(company.name) ? 10 : 50, hot, (roll) => {
      const percent = Math.min(company.stake, (company.value < 1e6 ? 10 : 5) + 5 * Math.floor(roll("part") * (company.value < 2e7 ? 3 : 2)));
      return { percent, money: nice(((company.value * percent) / 100) * (0.85 + roll("price") * 0.5 + hot * 0.1) * more * investorsBy(world, companyVentures(world.ventures, company.name).find((venture) => !venture.branchOf))) };
    });
  }
  for (const venture of hisVentures(world, leader)) {
    const worth = ventureWorth(venture, from);
    const hot = Math.max(0, Number(venture.buzz) || 0);
    if (worth >= WHOLE_FROM) add("whole", venture.name, sought(venture.name) ? 20 : 120, hot, (roll) => ({ percent: 100, money: nice(worth * (0.9 + roll("price") * 0.8 + hot * 0.2) * more * investorsBy(world, venture)) }));
  }
  // One of each at the most, the first to come.
  return ["slice", "whole"].flatMap((kind) => coming.filter((offer) => offer.kind === kind).sort((a, b) => a.day - b.day).slice(0, 1)).map(({ day: _day, ...offer }) => offer);
};
// After the period: those who came, the ones he never answered, and every share price moved. { world, notes }
export const settleInvestors = (world, from, to, { before = world, leader = "" } = {}) => {
  world = settleEnterprise(world,from,to);
  const now = kept(world);
  const notes = [];
  if (!isGameDate(to)) return { world, notes };
  const fresh = offersComing(before, from, to, { leader }).filter((offer) => !now.offers.some((one) => one.id === offer.id) && (offer.kind === "whole" ? ventureForSale(world, offer.what, leader) : companyNamed(world, offer.what)));
  notes.push(...fresh.map((offer) => `${offer.who} offers ${count(offer.money)} for ${offer.kind === "whole" ? offer.what : `${offer.percent}% of ${offer.what}`}`));
  // (One that came and ran out within the same period too: it can't be taken any more, so it doesn't stand as waiting.)
  const offers = [...now.offers, ...fresh].map((offer) => (offer.status === "offered" && offer.until && diffGameDays(offer.until, to) > 0 ? { ...offer, status: "gone" } : offer));
  const expired = new Set(offers.filter(o => o.status === "gone").map(o => o.id));
  if (expired.size && list(world.deals?.deals).some(d => expired.has(d.offerId) && d.status === "talking")) {
    world = withKept(world, { deals: world.deals.deals.map(d => expired.has(d.offerId) && d.status === "talking"
      ? { ...d, status: "off", ready: false } : d) });
  }
  let next = offers.length || now.floats.length || now.seeking.length ? withKept(world, { offers }) : world;
  if (now.floats.length) {
    const days = Math.max(0, diffGameDays(from, to) || 0);
    const character = normalizeCharacter(next.character);
    const floats = now.floats.flatMap((one) => {
      const company = character.businesses.find((b) => fold(b.name) === fold(one.company) && !["closed", "sold"].includes(b.status));
      if (!company) return [];
      // What it is worth by its profits: the sheet's figure, unless that is the market's own from last time.
      const base = company.value === one.marked ? one.base : company.value;
      const hot = Math.max(0, ...companyVentures(next.ventures, company.name).map((venture) => Number(venture.buzz) || 0), 0) - (companyVentures(next.ventures, company.name).some((venture) => Number(venture.buzz) < 0) ? 0.5 : 0);
      const swing = (chance(`${to}|${fold(company.name)}`) - 0.5) * 2 * 0.22 * Math.sqrt(Math.min(90, days) / 30);
      const mood = Math.max(0.5, Math.min(2, 1 + (one.mood - 1) * 0.5 ** (days / 60) + swing + hot * 0.08 * Math.min(1, days / 30)));
      const marked = Number((base * mood).toPrecision(4));
      const price = Math.max(0.0001, marked / SHARES);
      notes.push(`${company.name} shares ${one.price} -> ${Math.round(price * 10000) / 10000}`);
      return [{ ...one, base, marked, mood, price, history: [...one.history, { date: to, price }] }];
    });
    next = withKept({ ...next, character: { ...character, businesses: character.businesses.map((b) => { const one = floats.find((entry) => fold(entry.company) === fold(b.name)); return one ? { ...b, value: one.marked, ...(b.worthAuto > 0 ? { worthAuto: one.marked } : {}) } : b; }) } }, { offers, floats });
  }
  // What each holding is worth, by what the market and his firms made of those under it.
  return { world: withGroupWorths(next), notes };
};

// --- What he does ---------------------------------------------------------------------------------------------
const changeOffer = (world, id, change) => withKept(world, { offers: kept(world).offers.map((offer) => (offer.id === id ? { ...offer, ...change } : offer)) });
const offerOf = (world, id) => kept(world).offers.find((offer) => offer.id === id && offer.status === "offered") || null;
// (A holding above it is worth less, or more, at once: withGroupWorths.)
const withStake = (world, name, change) => { const c = normalizeCharacter(world.character); return withGroupWorths({ ...world, character: { ...c, businesses: c.businesses.map((b) => (fold(b.name) === fold(name) ? { ...b, stake: Math.max(0, Math.min(100, Math.round(change(b.stake) * 100) / 100)) } : b)) } }); };
// `into`: "him" for his own Fortune; else the company's account, where it keeps one.
export const acceptOffer = (world, id, { date = "", player = "", leader = "", into = "company" } = {}) => {
  const offer = offerOf(world, id);
  if (!offer) return world;
  if (offer.kind === "slice") {
    const company = companyNamed(world, offer.what);
    if (!company) return changeOffer(world, id, { status: "gone" });
    // Into him, a sale out of his own stake; into the company, new shares that dilute every holder alike, its money and
    // its ownership together or neither (businessOffers.js). Where it keeps no account, the money is his, as before.
    // (It had paid the company while only his stake shrank: 90/10 became 81/10 and the investor 9.)
    return resolveBusinessOffer(world, { offerId: id, decision: "accept", date, player, leader, into: into === "him" || !company.account ? "him" : "company" }).world;
  }
  const venture = ventureForSale(world, offer.what, leader);
  if (!venture) return changeOffer(world, id, { status: "gone" });
  const payer = payerOf(venture, venturesOwners(world, leader));
  const paid = withMoneyIn(world, player, { amount: offer.money, text: `${venture.name} sold to ${offer.who}`, date, company: payer.company || "", to: payer.identity || "", taxable: true });
  const ventures = normalizeVentures(paid.world.ventures);
  const deals = list(paid.world.deals?.deals).map((deal) => (fold(deal.venture) === fold(venture.name) && ["accepted", "talking"].includes(deal.status) ? { ...deal, status: "ended", ends: date } : deal));
  return changeOffer({ ...paid.world, deals: { ...paid.world.deals, deals, seeking: kept(world).seeking.filter((name) => fold(name) !== fold(venture.name)) },
    ventures: { ...ventures, ventures: ventures.ventures.map((one) => (one.id === venture.id ? { ...one, stage: "closed", soldTo: offer.who, soldFor: offer.money } : one)) } }, id, { status: "accepted", into: payer.company || "him" });
};
// Refused, the deals that are its copy on the Deals tab (by its id, businessOffers.js) are declined with it.
export const refuseOffer = (world, id, { date = "" } = {}) => {
  if (!offerOf(world, id)) return world;
  const refused = changeOffer(world, id, { status: "refused" });
  const deals = list(refused.deals?.deals);
  if (!deals.some((deal) => deal?.offerId === id && deal.status === "talking")) return refused;
  return { ...refused, deals: { ...refused.deals, deals: deals.map((deal) => (deal?.offerId === id && deal.status === "talking" ? { ...deal, status: "declined", ready: false, history: [...list(deal.history), { date, text: "He refused the offer" }] } : deal)) } };
};
// He asks for more, once: they pay it if it is within what they had in mind, or stay where they are. Either is their last word. What they had in
// mind goes further the more he is trusted; one who opened with it all (`opened`: his Business at level 5) has only that left.
export const askMore = (world, id, money) => {
  const offer = offerOf(world, id);
  const asked = cents(money);
  if (!offer || offer.final || !(asked > offer.money)) return world;
  const spare = spareOf(offer.id), most = (offer.money / (offer.opened ? 1 + spare : 1)) * (1 + spare * statsAtWork(world).asking);
  return changeOffer(world, id, { final: true, ...(asked <= most ? { money: asked } : {}) });
};
export const seekOffers = (world, name, on = true) => withKept(world, { seeking: [...kept(world).seeking.filter((one) => fold(one) !== fold(name)), ...(on ? [name] : [])] });
export const floatCompany = (world, name, percent, { date = "", player = "", into = "company" } = {}) => {
  const company = companyNamed(world, name);
  const own = into === "him" || !company?.account;
  // `percent` is of the whole company, as an investor's is (businessOffers.js). For his own pocket he sells that much of
  // his part, never more than he has; for the company it is new shares, and every holder's part shrinks alike. (It sold
  // a fifth of his part for the price of a fifth of the whole, and those he had given shares kept theirs whole.)
  const part = Math.min(own ? company?.stake || 0 : 49, Math.max(1, Math.min(49, Number(percent) || 0)));
  if (!company || company.value < FLOAT_FROM || floatOf(world, name) || !(Number(percent) > 0) || !(part > 0)) return world;
  const left = own ? 1 : 1 - part / 100;
  const less = (value) => Math.round(value * left * 100) / 100;
  // Its owner's part sold: his, or its holding's, into that one's account.
  const holder = own ? holderFirmOf(world.character, company.name) : null;
  const paid = withMoneyIn(world, player, { amount: (company.value * part) / 100, text: `${company.name} floated, ${part}% sold`, date, company: own ? holder?.name || "" : company.name, taxable: own && !holder });
  const price = company.value / SHARES;
  return withKept(withStake(paid.world, company.name, (stake) => (own ? stake - part : stake * left)), { seeking: kept(world).seeking.filter((one) => fold(one) !== fold(name)),
    gifts: kept(world).gifts.map((one) => (fold(one.company) === fold(name) ? { ...one, percent: less(one.percent) } : one)),
    offers: kept(world).offers.map((offer) => (offer.kind !== "slice" || fold(offer.what) !== fold(name) ? offer : offer.status === "offered" ? { ...offer, status: "gone" } : offer.status === "accepted" ? { ...offer, share: less(offer.share || offer.percent) } : offer)), floats: [...kept(world).floats, { company: company.name, base: company.value, marked: company.value, mood: 1, price, since: date, history: [{ date, price }] }] });
};
// What of one of his companies nobody named holds, in percent of the whole: not his, not given to someone, and no
// investor's. On the stock market that is the public's, and all there is to buy (BUGS.md B-7: buying up to his 100%
// wiped out the woman he had given a fifth). `record`: his deals, as normalizeInvestors keeps them.
export const publicPart = (record, company) => {
  const named = [...list(record?.gifts).filter((one) => fold(one.company) === fold(company?.name)).map((one) => one.percent),
    ...list(record?.offers).filter((one) => one.kind === "slice" && one.status === "accepted" && fold(one.what) === fold(company?.name)).map((one) => one.share || one.percent)];
  return Math.max(0, Math.round((100 - (Number(company?.stake) || 0) - named.reduce((sum, part) => sum + part, 0)) * 100) / 100);
};
// Shares of a floated company of his sold (below nothing) or bought, in percent of the whole of it, at today's price.
export const tradeShares = (world, name, percent, { date = "", player = "" } = {}) => {
  const company = companyNamed(world, name);
  const one = floatOf(world, name);
  const wanted = Math.round((Number(percent) || 0) * 100) / 100;
  if (!company || !one || !wanted) return world;
  const part = wanted < 0 ? Math.max(wanted, -company.stake) : Math.min(wanted, publicPart(kept(world), company));
  const money = cents((Math.abs(part) / 100) * one.price * SHARES);
  if (!money) return world;
  // (A company under his holding is the holding's to trade, with its money: character.js holderFirmOf.)
  const holder = holderFirmOf(world.character, company.name);
  if (part > 0) {
    const has = holder ? holder.bank : fortuneOf(world, player);
    if (Number.isFinite(has) && has !== null && has < money) return world;
  }
  const line = { amount: money, text: `${Math.abs(part)}% of ${company.name} in shares ${part > 0 ? "bought" : "sold"}`, date, taxable: part < 0 && !holder, ...(holder ? { company: holder.name } : {}) };
  const moved = part > 0 ? withMoneyOut(world, player, line) : withMoneyIn(world, player, line);
  if (moved.paid !== money) return world;
  return withStake(moved.world, company.name, (stake) => stake + part);
};

// --- Record lines, and what the AI is told ------------------------------------------------------------------------
//   [INVESTOR] accept | who: … | into: company      refuse | who: …      ask | who: … | money: 600000
//   [INVESTOR] seek | what: Z Corpo      stop | what: …      float | company: … | percent: 20      sell / buy | company: … | percent: 5
const TAGGED = taggedLine("INVESTORS?");
export const isInvestorLine = (line) => TAGGED.test(line);
const amountOf = (value) => firstSum(value)?.amount || 0;
export const readInvestorLines = (text) => String(text ?? "").replace(/\r/g, "").split("\n").flatMap((line) => {
  const match = line.match(TAGGED);
  if (!match) return [];
  const [head, ...parts] = lineBody(match[1]).split("|");
  const fields = {};
  for (const part of parts) { const colon = part.indexOf(":"); if (colon > 0) fields[part.slice(0, colon).trim().toLowerCase().replace(/[^a-z]/g, "")] = part.slice(colon + 1).trim(); }
  const op = (head.trim().toLowerCase().match(/^[a-z]+/) || [""])[0];
  return ["accept", "refuse", "ask", "seek", "stop", "float", "sell", "buy", "give", "take"].includes(op) ? [{ op, fields }] : [];
});
export const applyInvestorOps = (world, ops, { date = "", player = "", leader = "", his = true } = {}) => {
  let next = world;
  // `warnings`: what he asked for and did not happen, said under the reply.
  const notes = [], warnings = [];
  if (!his) return { world, changed: false, notes, warnings };
  for (const { op, fields } of list(ops)) {
    const before = next;
    const name = fields.company || fields.what || "";
    const bare = (value) => fold(value).split(",")[0];
    const candidates = kept(next).offers.filter(one => one.status === "offered"
      && (!fields.offer || one.id === fields.offer)
      && (!fields.who || bare(one.who) === bare(fields.who))
      && (!name || fold(one.what) === fold(name)));
    const offer = (fields.offer || fields.who || name) && candidates.length === 1 ? candidates[0] : null;
    const own = /^(him|me|his|my|himself)/i.test(fields.into || "") ? "him" : "company";
    if (op === "accept" || op === "refuse") {
      if (!offer) { if (op === "accept") warnings.push(`${oneLine(fields.who || name, 80) || "The offer"}: no one open offer fits, so nothing was taken`); continue; }
      const into = /^(him|me|his|my|himself)$/i.test(fields.into || "") ? "him"
        : fold(fields.into) === "company" || fold(fields.into) === fold(offer.what) ? "company" : "";
      const result = resolveBusinessOffer(next, { decision: op, offerId: offer.id, date, player, leader, into });
      next = result.world;
      if (result.status === "accepted") notes.push(`${offer.who}: ${count(offer.money)} taken for ${offer.kind === "whole" ? offer.what : `${offer.percent}% of ${offer.what}`}`);
      else if (result.status === "refused") notes.push(`${offer.who}: refused`);
      else warnings.push(`${offer.who}: no investment settled (${result.reason})`);
    }
    else if (op === "ask" && offer) { next = askMore(next, offer.id, amountOf(fields.money)); const now = kept(next).offers.find((one) => one.id === offer.id); if (next !== before) notes.push(`${offer.who}: ${now.money > offer.money ? `agreed to ${count(now.money)}` : `won't go past ${count(now.money)}`}`); }
    else if ((op === "seek" || op === "stop") && (companyNamed(next, name) || ventureForSale(next, name, leader))) { next = seekOffers(next, companyNamed(next, name)?.name || ventureForSale(next, name, leader).name, op === "seek"); notes.push(`${name}: ${op === "seek" ? "looking for offers" : "no longer looking for offers"}`); }
    else if (op === "float") { next = floatCompany(next, name, amountOf(fields.percent), { date, player, into: own }); if (next !== before) notes.push(`${name} is on the stock market`); else warnings.push(`${name}: not floated. It has to be worth ${count(FLOAT_FROM)}`); }
    else if (op === "give") { const who = fields.to || fields.who || ""; next = giveShares(next, name, who, amountOf(fields.percent), { date }); if (next !== before) notes.push(`${name}: ${amountOf(fields.percent)}% given to ${oneLine(who, 80)}`); else warnings.push(`${name}: no shares given (you hold less, or there is no such company)`); }
    else if (op === "take") { const who = fields.from || fields.who || ""; next = takeShares(next, name, who, fields.percent ? amountOf(fields.percent) : Infinity); if (next !== before) notes.push(`${name}: shares taken back from ${oneLine(who, 80)}`); }
    else if (op === "sell" || op === "buy") { next = tradeShares(next, name, (op === "sell" ? -1 : 1) * amountOf(fields.percent), { date, player }); if (next !== before) notes.push(`${name}: shares ${op === "sell" ? "sold" : "bought"}`); else warnings.push(`${name}: no shares ${op === "sell" ? "sold" : "bought"}. ${floatOf(next, name) ? "There was no such part to trade, or not the money for it" : "It is not on the stock market"}`); }
  }
  return { world: next, changed: next !== world, notes, warnings };
};
const offerText = (offer) => `${offer.who} offers ${count(offer.money)} for ${offer.kind === "whole" ? `the whole of ${offer.what}` : `${offer.percent}% of ${offer.what}`}${offer.until ? `, open until ${offer.until}` : ""}${offer.final ? "; their last word" : ""}`;
const standingText = (world) => companiesOf(world).filter((b) => b.value >= SLICE_FROM || b.stake < 100).map((b) => { const one = floatOf(world, b.name); return `- ${b.name}: worth ${count(b.value)}, ${b.parent ? `${b.parent}'s part` : "his part"} ${b.stake}%${one ? `; on the stock market at ${one.price} a share` : ""}`; });
// i18n-ignore: the model's instructions, never shown.
export const advisorInvestorsBlock = (world, { player = "he" } = {}) => {
  const { offers, seeking } = kept(world);
  const open = offers.filter((offer) => offer.status === "offered");
  const taken = offers.filter((offer) => offer.status === "accepted").slice(-4);
  const standing = standingText(world);
  const given = kept(world).gifts.map((one) => `- ${one.who} holds ${one.percent}% of ${one.company}, given by him`);
  // (Any company of his: so he can give shares in it.)
  if (!open.length && !taken.length && !standing.length && !given.length && !companiesOf(world).length) return "";
  return [
    `[${player}'s Investors, Kept by the Game]`,
    ...standing, ...given, ...open.map((offer) => `- OPEN: ${offerText(offer)}`), ...taken.map((offer) => `- ${offer.who} has ${offer.kind === "whole" ? `bought ${offer.what}` : `${offer.percent}% of ${offer.what}`}, for ${count(offer.money)}`),
    seeking.length ? `He is looking for offers on: ${seeking.join(", ")}.` : "",
    "Who offers, how much, what each company is worth and its share price are the game's: never make up an offer, a price or a stake, and never write his stake or this money any other way. He answers in this message: file it.",
    "[INVESTOR] accept | who: <them> | into: <company, or him for his own pocket>   (refuse | who; ask | who | money: <what he asks, once>)",
    "[INVESTOR] give | company: <his> | to: <who, by full name> | percent: <a part of the whole company, out of his own>   (shares he gives someone: no money moves; take | company | from: <who> | percent: <some, or leave it out for all> takes them back)",
    `[INVESTOR] seek | what: <his company, for investors, or a venture he wants to sell>   (stop | what). float | company: <his> | percent: <part sold>   (from ${count(FLOAT_FROM)}), then sell or buy | company | percent: <shares>`,
  ].filter(Boolean).join("\n");
};
// i18n-ignore: the model's instructions, never shown.
export const skipInvestorsBlock = (world, { player = "the player", from = "", since = from, to = "", leader = "" } = {}) => {
  // (`since`: where this part of a long skip begins, told only what falls in it.)
  const coming = offersComing(world, from, to, { leader }).filter((offer) => since === from || !isGameDate(since) || diffGameDays(since, offer.date) > 0);
  const { offers, floats } = kept(world);
  const open = offers.filter((offer) => offer.status === "offered");
  if (!coming.length && !open.length && !floats.length) return "";
  return [
    `[${player}'s Investors This Period]`,
    ...coming.map((offer) => `- ${offer.date}: ${offerText(offer)}. It reaches ${player}; he answers it himself, later.`),
    // Told him already, at the skip it came in: never a new event (one offer came back as a second, a week on: 2026-12-18).
    ...open.map((offer) => `- Still waiting for his answer, and already told him: ${offerText(offer)}. No event tells it again as a new offer.`),
    ...floats.map((one) => `- ${one.company} is on the stock market, at ${one.price} a share: the game moves the price; say it went up or down only as an event gives the reason, with no figure.`),
    `${player} accepts, refuses, sells and floats nothing in this period, and nobody else makes him an offer.`,
  ].join("\n");
};
