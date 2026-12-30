/*! Open Historia — buying and selling by the load, wherever a ship can dock and there is a market © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The goods are the lines everybody in space lives by (lines.js) and those of goods.js. What he buys goes into the hold of the ship he flies (hold.js) and is paid in credits
// (credits.js). A place sells what its world is rich in, cheaper, and pays well for what it hasn't got; so there is always something worth taking somewhere else. Anything
// else he has aboard it takes at the usual price.
//
//   age.markets   { <place>: { on, moved: { <good>: loads } } }: how far his own trade has moved a price there, more than nothing after he bought and less after he sold
//
// Each load he buys makes the next one dearer and each he sells makes it cheaper, by the same part, so that buying and selling again at one place brings nothing. It wears off by
// itself. Every number is the Rules & AI page's (rules/numbers.js STATION_NUMBERS). Nothing is told to the AI. Pure.
import { ruleNumber } from "../../rules/numbers.js";
import { diffGameDays } from "../../gameDates.js";
import { pay } from "../program.js";
import { withMoneyIn } from "../purse.js";
import { creditsOf, creditsSaid, creditWorth, withCreditsIn, withCreditsOut } from "./credits.js";
import { holdOf, holdRoom, withLoaded, withUnloaded } from "./hold.js";
import { lineStage, starAt } from "./economy.js";
import { GOODS, goodBy } from "./goods.js";
import { goodAt, LINES, richOf, sortOf } from "./lines.js";
import { placesNow } from "./law.js";
import { ageOf, withAgeOn } from "./record.js";
import { shipWithHim } from "./shipStays.js";
import { doesAt } from "./stations.js";
import { pickOf } from "./waits.js";

const LIVED_BY = LINES.filter((line) => !line.stays), lineOf = (key) => LIVED_BY.find((one) => one.key === key);
export const TRADED = Object.freeze([...LIVED_BY.map(({ key }) => key), ...Object.keys(GOODS)]);
const placeAtId = (world, at, date) => (at === "earth" ? { id: at, world: "earth" } : placesNow(world, date).find(({ id }) => id === at) || null);
// What a place is, for `rich` and `wants` of goods.js: the ground of its world, "earth", and "lair" where pirates live.
const tagsOf = (place) => [place.world === "earth" ? "earth" : sortOf(place.world), ...(place.kind === "band" ? ["lair"] : [])];
// How a place stands to a good: "cheap", "dear" or "".
const standsTo = (place, key) => {
  if (lineOf(key)) { const rich = richOf(place.world)?.[key] ?? 1; return rich > 1.5 ? "cheap" : rich < 0.67 ? "dear" : ""; }
  const { rich, wants } = GOODS[key], tags = tagsOf(place); return tags.some((one) => rich.includes(one)) ? "cheap" : tags.some((one) => wants.includes(one)) ? "dear" : "";
};
export const tradeName = (world, key, date) => { const line = lineOf(key); return line ? goodAt(line, lineStage(world, line, date)) : goodBy(key)?.name || key; };
const usual = (world, key, date) => { const line = lineOf(key); return line ? ruleNumber(world, "s-load-credits") * 1.5 ** lineStage(world, line, date) : GOODS[key].price; };
// How many loads his trade there still weighs on a good: half of it is gone after so many days.
const movedNow = (world, at, key, date) => {
  const row = ageOf(world).markets[at], was = Number(row?.moved?.[key]) || 0, half = ruleNumber(world, "s-back"); if (!was || !row.on) return 0;
  return half > 0 ? was * 0.5 ** (Math.max(0, diffGameDays(row.on, date) || 0) / half) : 0;
};
// (Two places on the same kind of ground don't ask quite the same: up to so many hundredths more or less, always the same ones.)
const differs = (world, at, key) => { const most = Math.round(ruleNumber(world, "s-differs")); return 1 + (pickOf(`price ${at} ${key}`, 2 * most + 1) - most) / 100; };
const stillPrice = (world, place, key, date) => { const how = standsTo(place, key); return (usual(world, key, date) * differs(world, place.id, key) * (how === "cheap" ? ruleNumber(world, "s-cheap") : how === "dear" ? ruleNumber(world, "s-dear") : 100)) / 100; };
const step = (world) => 1 + ruleNumber(world, "s-moves") / 100;
const each = (still, by, moved) => Math.max(1, Math.round(still * by ** moved));
/** What the next load costs there on a day, in credits, or null where nobody trades in it. `at`: the id of a place. */
export const priceAt = (world, at, key, date) => { const place = TRADED.includes(key) ? placeAtId(world, at, date) : null; return place ? each(stillPrice(world, place, key, date), step(world), movedNow(world, at, key, date)) : null; };
// What so many loads come to, one after the other. (The load he sells brings what it would cost to buy it back.)
const summed = (world, at, key, many, date, sells) => {
  const place = placeAtId(world, at, date), still = stillPrice(world, place, key, date), by = step(world), from = movedNow(world, at, key, date); let sum = 0;
  for (let n = 0; n < many; n += 1) sum += each(still, by, sells ? from - n - 1 : from + n);
  return sum;
};
export const costOf = (world, at, key, many, date) => summed(world, at, key, many, date, false);
export const bringsOf = (world, at, key, many, date) => summed(world, at, key, many, date, true);
/** The market of a place: [{ key, name, kind, price: what the next load costs, usual, brings: what the first he sells brings, has: loads of his own in the ship, paid: what he gave for one of them, spent: for all, how: "cheap", "dear" or "" , sells: whether it can be bought there }]. */
export const marketAt = (world, at, date) => {
  const place = placeAtId(world, at, date); if (!place) return [];
  return TRADED.map((key) => {
    const how = standsTo(place, key), his = holdOf(world).filter((one) => one.key === key && !one.job), has = his.reduce((sum, { many }) => sum + many, 0), paid = his.reduce((sum, one) => sum + (one.credits || 0), 0);
    return { key, name: tradeName(world, key, date), kind: goodBy(key)?.kind || "lived", price: priceAt(world, at, key, date), usual: Math.round(usual(world, key, date)), brings: bringsOf(world, at, key, 1, date), has, paid: has ? Math.round(paid / has) : 0, spent: paid, how, cheap: how === "cheap", dear: how === "dear", sells: Boolean(lineOf(key)) || how === "cheap" };
  }).filter((one) => one.sells || one.how || one.has);
};
const shutAt = (world, at, date) => (!doesAt(world, at, date).includes("market") ? "Nobody trades here." : ageOf(world).pilot && !shipWithHim(world, date) ? "Your ship isn't here." : "");
const loadsSaid = (many, name) => `${many} ${many === 1 ? "load" : "loads"} of ${name.toLowerCase()}`;
// (What has worn off is let go, so that a place he hasn't been to for long is no row any more.)
const withMoved = (world, at, key, by, when) => {
  const { moved = {} } = ageOf(world).markets[at] || {}, now = Object.fromEntries([...new Set([...Object.keys(moved), key])].map((one) => [one, Math.round((movedNow(world, at, one, when.date) + (one === key ? by : 0)) * 100) / 100]).filter(([, value]) => Math.abs(value) >= 0.05));
  return withAgeOn(world, when.date, ({ markets }) => { const { [at]: _was, ...rest } = markets; return { markets: Object.keys(now).length ? { ...rest, [at]: { on: when.date, moved: now } } : rest }; });
};
/** So many loads into his ship. { world, cost } or { world, problem }. */
export const withBought = (world, { at, key, many }, when) => {
  const loads = Math.floor(Number(many) || 0), shut = shutAt(world, at, when.date), row = shut ? null : marketAt(world, at, when.date).find((one) => one.key === key); if (!row?.sells) return { world, problem: shut || "Nobody sells that here." }; if (loads < 1) return { world, problem: "Choose how much." };
  if (loads > holdRoom(world)) return { world, problem: withLoaded(world, { key, many: loads }).problem };
  const cost = costOf(world, at, key, loads, when.date), paid = withCreditsOut(world, cost); if (paid.problem) return { world, problem: paid.problem };
  const aboard = withLoaded(paid.world, { key, many: loads, from: at, credits: cost }); return aboard.problem ? { world, problem: aboard.problem } : { world: withMoved(aboard.world, at, key, loads, when), cost };
};
/** So many of his own loads out of it. What he carries for somebody else is not his to sell. { world, many, brings } or { world, problem }. */
export const withSold = (world, { at, key, many }, when) => {
  const shut = shutAt(world, at, when.date); if (shut || priceAt(world, at, key, when.date) === null) return { world, problem: shut || "Nobody buys that here." };
  const gone = withUnloaded(world, (one) => one.key === key && !one.job, Math.floor(Number(many) || 0)); if (!gone.many) return { world, problem: "You have none of it with you." };
  const brings = bringsOf(world, at, key, gone.many, when.date); return { world: withMoved(withCreditsIn(gone.world, brings), at, key, -gone.many, when), many: gone.many, brings };
};
/** How many loads he could buy at most: by his credits, and by the room in his ship. */
export const mostOf = (world, at, key, date) => {
  const room = Math.min(holdRoom(world), 1000), has = creditsOf(world), place = placeAtId(world, at, date); if (!place || !TRADED.includes(key)) return 0;
  const still = stillPrice(world, place, key, date), by = step(world), from = movedNow(world, at, key, date); let sum = 0, n = 0;
  while (n < room) { sum += each(still, by, from + n); if (sum > has) break; n += 1; }
  return n;
};

// --- Changing money -----------------------------------------------------------------------------------------------------------------------------------------
/** Money of home into credits (`many` of them), or with `back` credits into money of home, wherever there is a market. { world } or { world, problem }. */
export const withChanged = (world, player, { at, many, back = false }, when) => {
  const credits = Math.floor(Number(many) || 0), money = credits * creditWorth(world); if (!doesAt(world, at, when.date).includes("market")) return { world, problem: "Nobody changes money here." }; if (credits < 1) return { world, problem: "Choose how much." };
  if (back) { const out = withCreditsOut(world, credits); return out.problem ? { world, problem: `You have ${creditsSaid(creditsOf(world))}.` } : { world: withMoneyIn(out.world, player, { amount: money, text: `${creditsSaid(credits)} changed`, date: when.date }).world }; }
  const paid = pay(world, player, money, `${creditsSaid(credits)} for the markets in space`, when.date); return paid.problem ? { world, problem: paid.problem } : { world: withCreditsIn(paid.world, credits) };
};

/** The markets that pay well for a good, his own star's first and then by name, `here` left out: [{ id, name }]. */
export const wantedAt = (world, key, here, date) => {
  if (!TRADED.includes(key)) return []; const star = starAt(placeAtId(world, here, date)?.world || "earth");
  return placesNow(world, date).filter((one) => one.id !== here && standsTo(one, key) === "dear" && doesAt(world, one.id, date).includes("market")).sort((a, b) => Number(starAt(b.world) === star) - Number(starAt(a.world) === star) || a.name.localeCompare(b.name)).map(({ id, name }) => ({ id, name }));
};
