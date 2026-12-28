/*! Open Historia — the dealer in a city of his © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One in each city, there after dark. What they sell is the black market's drugs, at its price and in cash (shop.js), and it goes where all he buys goes. The
// AI only talks: it never sets a price or hands anything over. All it can do is write one line that says they come down for him; how far is turf/sellers.js's.
//
// What they have heard is something true out of the game's own records, or nothing. Pure.
import { compareGameDates } from "../gameDates.js";
import { drugById, drugWord } from "../drugs.js";
import { BLACK_MARKET, buyFrom, goodsPrice } from "../shop.js";
import { localsAt } from "../space/age/locals.js";
import { longRoads, piratesOn, starSaid } from "../space/age/pirates.js";
import { runsShort, shortSaid } from "../space/age/runsShort.js";
import { COMES_DOWN, lastDown, offFor, withOff } from "../turf/sellers.js";
import { suppliersOf, supplyOf } from "../turf/suppliers.js";
import { SUPPLIERS } from "../turf/supplierList.js";

const cents = (value) => Math.round((Number(value) || 0) * 100) / 100;
// (The same dealer for forty years from the day the city was begun, and then another: nobody deals for ever.)
const YEARS = 40, NTH = 8, yearOf = (date) => Number(String(date).split("-")[0]) || 0;
export const dealerIn = (colony, date) => {
  const since = yearOf(colony.since), from = since + YEARS * Math.max(0, Math.floor((yearOf(date) - since) / YEARS));
  return localsAt(`${colony.place} ${colony.id}`, `${String(from).padStart(4, "0")}-01-01`, NTH).at(-1).who;
};
const sellerIn = (colony, date) => ({ id: colony.id, name: dealerIn(colony, date).name });
export const offHere = (world, colony, date) => offFor(world, sellerIn(colony, date));
/** What they sell him, and for how much: [{ id, name, unit, price, was }]. */
export const wares = (world, colony, date) => BLACK_MARKET.filter((one) => one.shelf === "drugs").map((one) => { const was = goodsPrice(world, one); return { id: one.id, name: one.name, unit: one.unit || "", was, price: cents(was * (1 - offHere(world, colony, date) / 100)) }; });
/** He buys: the shop's own sums, less what they came down. { world, paid, problem } */
export const buyHere = (world, player, { colony, id, date }) => (BLACK_MARKET.some((one) => one.id === id && one.shelf === "drugs") ? buyFrom(world, player, { id, date, off: offHere(world, colony, date), told: `Bought in ${colony.name}: a private order` }) : { world, paid: 0, problem: "They don't sell that." });

// --- What the talk can bring ----------------------------------------------------------------------------------------------------------------------
const LINE = /^\s*\[DEAL\]\s*price\s*:\s*lower\b/i;
export const mayComeDown = (world, colony, date) => { const seller = sellerIn(colony, date), on = lastDown(world, seller); return offFor(world, seller) < COMES_DOWN.most && (!on || compareGameDates(on, date) < 0); };
export const withoutDeals = (records) => (Array.isArray(records) ? records : []).filter((one) => !/^\s*\[DEAL\]/i.test(String(one)));
/** Their answer's line, once a day: the world where they came down, else null. */
export const cameDown = (world, colony, records, date) => (mayComeDown(world, colony, date) && (Array.isArray(records) ? records : []).some((one) => LINE.test(String(one))) ? withOff(world, sellerIn(colony, date), date) : null);
// i18n-ignore: the model's own data, never shown.
export const heardOf = (world, date) => {
  const robbed = piratesOn(world, date), road = robbed?.unsafe[0], short = runsShort(world, date)[0], seller = suppliersOf(world).find((one) => !one.met);
  if (robbed?.base) return "somebody has found where the pirates have their base";
  if (road) return `pirates wait on the road between ${starSaid(road.from)} and ${starSaid(road.to)}, and nobody guards it`;
  if (short) return shortSaid(short).replace(/^Your people/, "his people");
  return seller ? `${seller.name} in ${seller.town} sells ${seller.drugs.map((one) => drugWord(drugById(one))).join(" and ")} by the crate, and is looking for somebody new to deal with` : "";
};
// i18n-ignore: the model's instructions, never shown.
export const dealerBlock = (world, colony, date, { him = "him" } = {}) => {
  const money = (value) => `£${value.toLocaleString("en-GB", { minimumFractionDigits: Number.isInteger(value) ? 0 : 2 })}`, off = offHere(world, colony, date), from = [...new Set(BLACK_MARKET.filter((one) => one.drug).map((one) => supplyOf(world, one.drug).from).filter(Boolean))].map((id) => SUPPLIERS.find((one) => one.id === id).name), heard = heardOf(world, date);
  return [
    `You deal drugs in ${colony.name}, after dark, for cash. Your prices for ${him}: ${wares(world, colony, date).map((one) => `${one.name} ${money(one.price)}${one.unit ? ` (${one.unit})` : ""}`).join(", ")}.${off ? ` That is ${off}% off already, as he is a regular.` : ""} The game sells it and takes the money when he presses Buy. You never name another price, never hand anything over and never say that he has paid.`,
    from.length ? `Some of what you sell comes from people he deals with himself: ${from.join(", ")}.` : "",
    mayComeDown(world, colony, date) ? `If he haggles well, or you have come to like him, you can come down ${COMES_DOWN.each}% on everything from now on: say so, and "records" holds exactly one line, [DEAL] price: lower. Otherwise leave it out, and hold your price.` : `You won't come down any further ${off >= COMES_DOWN.most ? "at all" : "today"}.`,
    heard ? `Something you have heard, and it is true: ${heard}. Tell him only if he asks what is going on or you want to do him a favour.` : "",
    "Never say how a drug is made or moved.",
  ].filter(Boolean).join("\n");
};
