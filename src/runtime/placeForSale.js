/*! Open Historia — buying the very pub, shop or gym he stands before, or a part of it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "yes to buying plots and businesses … this should tie into other areas" (HazePURPLEx, 2027-01-02). It is one of the firms for sale (firmsForSale.js) with one place, the one on
// the street map, and from then on a business of his like any other (ventures.js): its page, its people, its money and where it stands on the map. Nothing else is kept of it. What it
// has room for goes by its street (streetTrade.js). A part of it is his stake, as a business has one. Pure.
import { businessOwner, companyAccountOf, fortuneOf, normalizeCharacter, withMoneyOut } from "./character.js";
import { BARGAIN, badTimes, makesAYear, paying, priceOf, three } from "./firmsForSale.js";
import { mostOf } from "./rules/numbers.js";
import { streetAt } from "./streetTrade.js";
import { VENTURE_KINDS, boostOf, monthInAll, normalizeVentures, payerOf, shareOf, usualOf, venturesOwners, withVenture } from "./ventures.js";

const text = (value, most) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const fold = (value) => text(value, 200).toLowerCase();
const hash = (said) => { let h = 7; for (const c of said) h = (Math.imul(h, 31) + c.codePointAt(0)) >>> 0; h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; return h >>> 0; };
const SAME_SPOT = 0.0003;
// Which trade each is in, by what the street map calls it (placeKinds.js). The rest isn't for sale: a bank, a theatre, a cinema, a pool.
const TRADE = Object.freeze({ Bar: "bar", Pub: "bar", Restaurant: "restaurant", "Fast food": "restaurant", Café: "cafe", Shop: "store", Hotel: "hotel", Gym: "gym", "Sports centre": "gym", Nightclub: "nightclub" });
export const tradeOfPlace = (spot) => TRADE[spot?.one] || "";
/** What parts of one there are to buy, in hundredths. */
export const PARTS = Object.freeze([25, 50, 100]);

const idOf = (spot) => `place-${hash(spot.id).toString(36)}`;
/** His business that is this very place, or null: by what it was bought as, whatever he calls it now, or by its name and where it stands. */
export const hisAt = (world, spot) => normalizeVentures(world?.ventures).ventures.find((one) => one.stage !== "closed" && Number.isFinite(one.lng) && (one.id === idOf(spot) || (fold(one.name) === fold(spot.name) && Math.abs(one.lng - spot.lng) < SAME_SPOT && Math.abs(one.lat - spot.lat) < SAME_SPOT))) || null;
/** What he has of one, in hundredths. */
export const partOf = (venture) => venture.stake ?? 100;
/** What one of his brings him a month, his part of it and with what he and his people add: as its own page says it. */
export const hisMonth = (world, player, venture) => { const owners = venturesOwners(world, player); return monthInAll(venture, boostOf(venture, owners)) * shareOf(venture, owners); };
const makes = (venture) => makesAYear(venture) / 12;
const priced = (world, venture) => three(priceOf(venture) * (badTimes(world, venture.country) ? BARGAIN : 1));

/** The place as a business: { venture, price, makes, cheap }, `makes` a month; null where it isn't for sale. `near`: how many others stand near it. */
export const placeForSale = (world, spot, { place = "", country = "", near = 0, date = "" } = {}) => {
  const trade = tradeOfPlace(spot), kind = VENTURE_KINDS[trade];
  if (!kind || !country) return null;
  const street = streetAt(world, near), good = hash(`${spot.id}|good`) % 31;
  const venture = paying({ id: idOf(spot), name: text(spot.name, 80), kind: trade, ...usualOf(trade), country, place: text(place, 60), lng: spot.lng, lat: spot.lat, street, sites: 1, siteRent: kind.siteRent * street, audience: Math.round(kind.holds * street), staff: Math.ceil(kind.siteStaff * street), quality: 50 + good }, date);
  return { venture, price: priced(world, venture), makes: makes(venture), cheap: badTimes(world, country) };
};
/** What the rest of one he has a part of costs him, and what it makes a month in all. */
export const restOf = (world, venture) => ({ part: 100 - partOf(venture), price: three((priced(world, venture) * (100 - partOf(venture))) / 100), makes: makes(venture) });

const withBooks = (record, next) => ({ ...next, ...(record.books ? { books: record.books } : {}) });
const holdsOf = (world, player, payer) => {
  const sheet = normalizeCharacter(world?.character);
  return payer.company ? companyAccountOf(sheet, payer.company)?.bank ?? 0 : payer.identity ? sheet.identities.find((one) => fold(one.name) === fold(payer.identity))?.fortune ?? 0 : fortuneOf(world, player);
};
// Paid out of the bank of whoever has it: him, or the one he is out as. { world } or { world, problem }.
const paidFor = (world, player, venture, { price, said, date }) => {
  const payer = payerOf(venture, venturesOwners(world, player)), holds = holdsOf(world, player, payer);
  if (holds !== null && Number.isFinite(holds) && holds < price) return { world, problem: "You don't have that much." };
  return withMoneyOut(world, player, { amount: price, text: said, date, company: payer.company || "", from: payer.identity || "" });
};
/** Bought, all of it or a part. { world, id } or { world, problem }. */
export const withPlaceBought = (world, player, spot, { place = "", country = "", near = 0, part = 100, date = "" } = {}) => {
  const sale = placeForSale(world, spot, { place, country, near, date }), record = normalizeVentures(world?.ventures);
  if (!sale || !PARTS.includes(part)) return { world, problem: "It isn't for sale." };
  if (hisAt(world, spot)) return { world, problem: "It's yours already." };
  if (record.ventures.length >= mostOf("m-ventures")) return { world, problem: "You have as many companies as there can be. Close one first." };
  // (The record finds one by its name: a second of a chain is called by its number.)
  const names = new Set(record.ventures.map((one) => fold(one.name))), { id } = sale.venture;
  let { name } = sale.venture; for (let n = 2; names.has(fold(name)); n += 1) name = `${sale.venture.name} ${n}`;
  const kept = { ...record, ventures: record.ventures.filter((one) => one.id !== id) }; // (one he had here before, and closed)
  const venture = { ...sale.venture, name, owner: businessOwner(world?.character), ...(part < 100 ? { stake: part } : {}) };
  const paid = paidFor(world, player, venture, { price: three((sale.price * part) / 100), said: part < 100 ? `Bought ${part}% of ${venture.name}` : `Bought ${venture.name}`, date });
  return paid.problem ? { world, problem: paid.problem } : { world: { ...paid.world, ventures: withBooks(record, withVenture(kept, venture)) }, id };
};
/** The rest of one bought. */
export const withRestBought = (world, player, id, { date = "" } = {}) => {
  const record = normalizeVentures(world?.ventures), venture = record.ventures.find((one) => one.id === id);
  if (!venture || partOf(venture) >= 100) return { world, problem: "It's yours already." };
  const paid = paidFor(world, player, venture, { price: restOf(world, venture).price, said: `Bought the rest of ${venture.name}`, date });
  return paid.problem ? { world, problem: paid.problem } : { world: { ...paid.world, ventures: withBooks(record, withVenture(record, { ...venture, stake: null })) }, id };
};
