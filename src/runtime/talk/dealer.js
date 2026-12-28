/*! Open Historia — the dealer in a city of his © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One in each city, there after dark, in a game that has a life of his own to buy things in. What they sell is the black market's drugs, at its price and in cash (shop.js), and it goes where all he buys goes. The
// AI only talks: it never sets a price or hands anything over. All it can do is write one line that says they come down for him; how far is turf/sellers.js's.
//
// What they have heard is something true out of the game's own records, or nothing. Pure.
import { withItemState } from "../belongings.js";
import { keepsCharacter, normalizeCharacter } from "../character.js";
import { addGameDays, compareGameDates } from "../gameDates.js";
import { isActiveFeatureEnabled } from "../gameFeatures.js";
import { personStatRow } from "../person.js";
import { ruleHolds, ruleNumber } from "../rules/numbers.js";
import { drugById, drugWord } from "../drugs.js";
import { BLACK_MARKET, buyFrom, goodsPrice } from "../shop.js";
import { localsAt } from "../space/age/locals.js";
import { longRoads, piratesOn, starSaid } from "../space/age/pirates.js";
import { runsShort, shortSaid } from "../space/age/runsShort.js";
import { comesDown, lastDown, offFor, withOff } from "../turf/sellers.js";
import { suppliersOf, supplyOf } from "../turf/suppliers.js";
import { SUPPLIERS } from "../turf/supplierList.js";

const cents = (value) => Math.round((Number(value) || 0) * 100) / 100;
const NTH = 8, NEXT = 40, yearOf = (date) => Number(String(date).split("-")[0]) || 0, fold = (value) => String(value ?? "").trim().toLowerCase();
/** The one who deals there now, or null: the same for so many years, and then another. Somebody new comes some months after one has died (rules/numbers.js COLONY_PEOPLE). */
export const dealerIn = (world, colony, date) => {
  if (!isActiveFeatureEnabled("personalScreens") && !keepsCharacter(world)) return null;
  const years = Math.max(1, ruleNumber(world, "t-dealer-years")), wait = ruleNumber(world, "t-dealer-new"), since = yearOf(colony.since), from = since + (Number.isFinite(years) ? years * Math.max(0, Math.floor((yearOf(date) - since) / years)) : 0);
  const cards = new Map((world?.circle?.people || []).map((one) => [fold(one?.name), one]));
  for (const { who } of localsAt(`${colony.place} ${colony.id}`, `${String(from).padStart(4, "0")}-01-01`, NTH + NEXT).slice(NTH - 1)) {
    const card = cards.get(fold(who.name)); if (!card || !card.status || card.status === "active" || card.status === "wounded") return who;
    if (!Number.isFinite(wait) || (card.died && compareGameDates(date, addGameDays(card.died, Math.round(wait * 30.44))) < 0)) return null;
  }
  return null;
};
const sellerIn = (world, colony, date) => ({ id: colony.id, name: dealerIn(world, colony, date)?.name || "" });
/** How a sum is written in this game: in the money of his Fortune. */
export const moneyIn = (world) => { const row = personStatRow(world?.person, normalizeCharacter(world?.character).settings.fortuneStat); return (value) => `${row?.prefix || ""}${value.toLocaleString("en-GB", { minimumFractionDigits: Number.isInteger(value) ? 0 : 2 })}${row?.suffix || ""}`; };
export const offHere = (world, colony, date) => offFor(world, sellerIn(world, colony, date));
/** What they sell him, and for how much: [{ id, name, unit, price, was }]. */
export const wares = (world, colony, date) => BLACK_MARKET.filter((one) => one.shelf === "drugs").map((one) => { const was = goodsPrice(world, one); return { id: one.id, name: one.name, unit: one.unit || "", was, price: cents(was * (1 - offHere(world, colony, date) / 100)) }; });
/** He buys: the shop's own sums, less what they came down. { world, paid, problem } */
// (What he is handed there is on him, unless he has some of it at home already: it goes with that, as wherever he buys.)
const inPocket = (was, now, date) => { const had = new Set(normalizeCharacter(was?.character).possessions.map((one) => one.id)), character = normalizeCharacter(now.character), got = character.possessions.find((one) => !had.has(one.id)); return got ? { ...now, character: withItemState(character, got.id, "carried", { date }) } : now; };
export const buyHere = (world, player, { colony, id, date }) => {
  if (!dealerIn(world, colony, date) || !BLACK_MARKET.some((one) => one.id === id && one.shelf === "drugs")) return { world, paid: 0, problem: "They don't sell that." };
  const done = buyFrom(world, player, { id, date, off: offHere(world, colony, date), told: `Bought in ${colony.name}: a private order` }); return done.problem ? done : { ...done, world: inPocket(world, done.world, date) };
};

// --- What the talk can bring ----------------------------------------------------------------------------------------------------------------------
const LINE = /^\s*\[DEAL\]\s*price\s*:\s*lower\b/i;
export const mayComeDown = (world, colony, date) => { const seller = sellerIn(world, colony, date), on = lastDown(world, seller), { each, most } = comesDown(world); return Boolean(seller.name) && each > 0 && offFor(world, seller) < most && (!on || compareGameDates(on, date) < 0); };
export const withoutDeals = (records) => (Array.isArray(records) ? records : []).filter((one) => !/^\s*\[DEAL\]/i.test(String(one)));
/** Their answer's line, once a day: the world where they came down, else null. */
export const cameDown = (world, colony, records, date) => (mayComeDown(world, colony, date) && (Array.isArray(records) ? records : []).some((one) => LINE.test(String(one))) ? withOff(world, sellerIn(world, colony, date), date) : null);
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
  const money = moneyIn(world), { each, most } = comesDown(world), off = offHere(world, colony, date), from = [...new Set(BLACK_MARKET.filter((one) => one.drug).map((one) => supplyOf(world, one.drug).from).filter(Boolean))].map((id) => SUPPLIERS.find((one) => one.id === id).name), heard = heardOf(world, date);
  return [
    `You deal drugs in ${colony.name}, after dark${ruleHolds(world, "n-cash") ? ", for cash" : ""}. Your prices for ${him}: ${wares(world, colony, date).map((one) => `${one.name} ${money(one.price)}${one.unit ? ` (${one.unit})` : ""}`).join(", ")}.${off ? ` That is ${off}% off already, as he is a regular.` : ""} The game sells it and takes the money when he presses Buy. You never name another price, never hand anything over and never say that he has paid.`,
    from.length ? `Some of what you sell comes from people he deals with himself: ${from.join(", ")}.` : "",
    mayComeDown(world, colony, date) ? `If he haggles well, or you have come to like him, you can come down ${Math.min(each, most - off)}% on everything from now on: say so, and "records" holds exactly one line, [DEAL] price: lower. Otherwise leave it out, and hold your price.` : `You won't come down any further ${off >= most || !(each > 0) ? "at all" : "today"}.`,
    heard ? `Something you have heard, and it is true: ${heard}. Tell him only if he asks what is going on or you want to do him a favour.` : "",
    "Never say how a drug is made or moved.",
  ].filter(Boolean).join("\n");
};
