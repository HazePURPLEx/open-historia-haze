/*! Open Historia — rare goods: what he makes and finds far on, and what he does with it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What his worlds give besides what everybody lives by (lines.js). They come on the first of each month, are kept on the record (`wares: { <key>: loads }`), never
// spoil, and are used only where he says so. Every number is on the scenario's Rules & AI page (runtime/rules/numbers.js SPACE_GOODS). Nothing is told to the AI.
//
//   seeds    living seeds, from each world he has made green. Sown on a world that is being made green, a load does so many days of the work there at once
//
// Pure.
import { addGameDays } from "../../gameDates.js";
import { ruleNumber } from "../../rules/numbers.js";
import { placeSaid } from "../places.js";
import { barsOf, daysLeftOf, paceOf, stageOfWorld, withDaysOn } from "./green.js";
import { ageOf, withAge, withAgeOn } from "./record.js";
import { coloniesOf } from "./standing.js";
import { leftWith } from "./theirs.js";

export const WARES = Object.freeze({
  seeds: Object.freeze({ key: "seeds", name: "Living seeds", from: "Each world you make green gives them.", does: "Sow them on the next one, and it turns green sooner." }),
});
// (To the hundredth of a load, so that months added one by one come to the same.)
const near = (value) => Math.round(value * 100) / 100, first = (date) => `${date.slice(0, -2)}01`;
/** How many loads he has of one. */
export const hasOf = (world, key) => { const n = ageOf(world).wares[key]; return Number.isFinite(n) && n > 0 ? n : 0; };
export const loadsSaid = (n) => `${n.toLocaleString("en-GB")} ${n === 1 ? "load" : "loads"}`;

// --- Living seeds -------------------------------------------------------------------------------------------------------------------------------------------
/** The worlds he has made green, with people of his on them, and what each gives a month: [{ place, loads }]. */
export const seedWorlds = (world, date) => {
  const his = new Set(coloniesOf(world, date).filter((one) => !leftWith(world, one.id)).map(({ place }) => place));
  return Object.entries(ageOf(world).worlds).filter(([place, row]) => his.has(place) && (row?.first?.green || row?.first?.earth)).map(([place]) => ({ place, loads: ruleNumber(world, stageOfWorld(barsOf(world, place)).key === "earth" ? "g-seeds-earth" : "g-seeds-green") })).filter(({ loads }) => loads > 0);
};
export const sowDays = (world) => ruleNumber(world, "g-seeds-days");
/** How many whole loads a world can still use, as the work there stands today: 0 where nothing is at work on it. */
export const seedsFor = (world, place, date) => { const each = sowDays(world), days = daysLeftOf(barsOf(world, place), paceOf(world, place, date)); return each > 0 && days ? Math.ceil(days / each) : 0; };
/** So many loads sown on a world. { world, happened } or { world, problem }. */
export const withSown = (world, place, many, when) => {
  const loads = Math.min(Math.floor(Number(many)) || 0, seedsFor(world, place, when.date));
  if (loads < 1) return { world, problem: seedsFor(world, place, when.date) ? "Say how many loads." : `Nothing is at work on ${placeSaid(place)} yet. Seeds only take where something is.` };
  if (loads > hasOf(world, "seeds")) return { world, problem: "You haven't that many." };
  const done = withDaysOn(world, place, paceOf(world, place, when.date), Math.round(loads * sowDays(world)), when.date);
  return { world: withAgeOn(done.world, when.date, (age) => ({ wares: { ...age.wares, seeds: near(age.wares.seeds - loads) } })), happened: done.happened };
};

// --- Its days (parts.js) ------------------------------------------------------------------------------------------------------------------------------------------
// What comes in on the first of a month: { <key>: loads }.
export const comesIn = (world, date) => { const seeds = seedWorlds(world, date).reduce((sum, { loads }) => sum + loads, 0); return seeds ? { seeds } : {}; };
export const waresPart = Object.freeze({
  key: "wares",
  begin: () => ({}),
  // (Only a world that is green gives any, and one that turns green stops the skip by itself: green.js.)
  nextDay: (age, from) => (Object.values(age.worlds).some((row) => row?.first?.green || row?.first?.earth) ? first(addGameDays(first(from), 32)) : ""),
  onDay: (world, day) => {
    const more = day === first(day) ? Object.entries(comesIn(world, day)) : [];
    return { world: more.length ? withAge(world, ({ wares }) => ({ wares: { ...wares, ...Object.fromEntries(more.map(([key, loads]) => [key, near((wares[key] || 0) + loads)])) } })) : world, happened: [] };
  },
  moved: (was, now) => Object.values(WARES).flatMap(({ key, name }) => { const used = near((was.wares[key] || 0) - (now.wares[key] || 0)); return used > 0 ? [`${name}: ${loadsSaid(used)} used`] : []; }),
});
