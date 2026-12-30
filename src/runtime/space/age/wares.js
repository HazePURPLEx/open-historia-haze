/*! Open Historia — rare goods: what he makes and finds far on, and what he does with it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What his worlds give besides what everybody lives by (lines.js). They come on the first of each month, are kept on the record (`wares: { <key>: loads }`), never
// spoil, and are used only where he says so. Every number is on the scenario's Rules & AI page (runtime/rules/numbers.js SPACE_GOODS). Nothing is told to the AI.
//
//   seeds    living seeds, from each world he has made green. Sown on a world that is being made green, a load does so many days of the work there at once
//   crystals black hole crystals, from the works he builds beside a black hole in a region his people are in (`crystals: { <hole>: { on } }`). A load does so
//            many days of research at once, in all he has under way
//
// Pure.
import { addGameDays } from "../../gameDates.js";
import { ruleNumber } from "../../rules/numbers.js";
import { placeSaid } from "../places.js";
import { payCredits } from "./credits.js";
import { barsOf, daysLeftOf, isHollow, isShaded, paceOf, stageOfWorld, withDaysOn } from "./green.js";
import { holeNamed, HOLES } from "./holes.js";
import { exoticAt, seedsAt } from "./exoticGifts.js";
import { ageOf, withAge, withAgeOn } from "./record.js";
import { coloniesOf } from "./standing.js";
import { leftWith } from "./theirs.js";
import { daysToFirst, withDaysFound } from "./tree.js";

export const WARES = Object.freeze({
  seeds: Object.freeze({ key: "seeds", name: "Living seeds", from: "Each world you make green gives them.", does: "Sow them on the next one, and it turns green sooner." }),
  crystals: Object.freeze({ key: "crystals", name: "Black hole crystals", from: "Works beside a black hole grow them.", does: "Use them on your research, and it goes faster." }),
  feast: Object.freeze({ key: "feast", name: "Feast food", from: "Made from food your colonies have to spare.", does: "Send some to people who want something of their own, and they like you better." }),
  fuel: Object.freeze({ key: "fuel", name: "Starlight fuel", from: "Made from fuel your colonies have to spare.", does: "Countries that want space ships of their own buy it, and come to need you." }),
});
// (To the hundredth of a load, so that months added one by one come to the same.)
export const near = (value) => Math.round(value * 100) / 100;
const first = (date) => `${date.slice(0, -2)}01`;
/** How many loads he has of one. */
export const hasOf = (world, key) => { const n = ageOf(world).wares[key]; return Number.isFinite(n) && n > 0 ? n : 0; };
export const loadsSaid = (n) => `${n.toLocaleString("en-GB")} ${n === 1 ? "load" : "loads"}`;

// --- Living seeds -------------------------------------------------------------------------------------------------------------------------------------------
/** The worlds he has made green, with people of his on them, but for those that are frozen or without their heart (weapons.js), and what each gives a month: [{ place, loads }]. */
export const seedWorlds = (world, date) => {
  const his = new Set(coloniesOf(world, date).filter((one) => !leftWith(world, one.id)).map(({ place }) => place));
  // (And where the light is alive, from the day people of his live there: exoticGifts.js.)
  const { worlds } = ageOf(world), made = (place) => (!(worlds[place]?.first?.green || worlds[place]?.first?.earth) ? 0 : ruleNumber(world, stageOfWorld(barsOf(world, place)).key === "earth" ? "g-seeds-earth" : "g-seeds-green"));
  return [...his].filter((place) => !isHollow(world, place) && !isShaded(world, place)).map((place) => ({ place, loads: made(place) + seedsAt(world, place) })).filter(({ loads }) => loads > 0);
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

// --- Black hole crystals ------------------------------------------------------------------------------------------------------------------------------------
// Whether his people are in the region a black hole is in, and still his.
export const nearHole = (world, hole) => Boolean(ageOf(world).regions[hole?.region]) && !leftWith(world, `r${hole.region}`);
/** The black holes his people are near: [{ hole, on: the day his works there were built, or "", loads: what they grow a month, or would }]. */
export const holesNear = (world) => HOLES.filter((hole) => nearHole(world, hole)).map((hole) => ({ hole, on: ageOf(world).crystals[hole.key]?.on || "", loads: ruleNumber(world, hole.great ? "g-crystals-great" : "g-crystals-each") }));
export const crystalPrice = (world) => Math.round(ruleNumber(world, "g-crystals-cost") * 1e9);
export const withCrystalWorks = (world, player, key, when) => {
  const hole = holeNamed(key); if (!hole) return { world, problem: "Choose a black hole." };
  if (ageOf(world).crystals[key]) return { world, problem: "You have works there already." };
  if (!nearHole(world, hole)) return { world, problem: "Your people have to be in its region of the galaxy first." };
  const paid = payCredits(world, player, crystalPrice(world), `Crystal works at ${hole.name}`, when.date);
  return paid.problem ? { world, problem: paid.problem } : { world: withAgeOn(paid.world, when.date, (age) => ({ crystals: { ...age.crystals, [key]: { on: when.date } } })) };
};
export const crystalDays = (world) => ruleNumber(world, "g-crystals-days");
/** How many loads bring the first find of all that is under way: 0 where nothing is. */
export const crystalsFor = (world, player, date) => { const each = crystalDays(world), days = daysToFirst(world, player, date); return each > 0 && days ? Math.ceil(days / each) : 0; };
/** So many loads used on his research. { world, happened } or { world, problem }. */
export const withCrystals = (world, player, many, when) => {
  const wants = crystalsFor(world, player, when.date), loads = Math.min(Math.floor(Number(many)) || 0, wants);
  if (loads < 1) return { world, problem: wants ? "Say how many loads." : "Nothing is under way to use them on." };
  if (loads > hasOf(world, "crystals")) return { world, problem: "You haven't that many." };
  const done = withDaysFound(world, player, Math.round(loads * crystalDays(world)), when.date);
  return { world: withAgeOn(done.world, when.date, (age) => ({ wares: { ...age.wares, crystals: near(age.wares.crystals - loads) } })), happened: done.happened };
};

// --- Its days (parts.js) ------------------------------------------------------------------------------------------------------------------------------------------
// What comes in on the first of a month: { <key>: loads }.
export const comesIn = (world, date) => {
  const seeds = seedWorlds(world, date).reduce((sum, { loads }) => sum + loads, 0), crystals = holesNear(world).reduce((sum, { on, loads }) => sum + (on ? loads : 0), 0);
  return { ...(seeds ? { seeds } : {}), ...(crystals ? { crystals } : {}) };
};
export const waresPart = Object.freeze({
  key: "wares",
  begin: () => ({}),
  // (Only a world that is green gives any, and one that turns green stops the skip by itself: green.js.)
  nextDay: (age, from) => (Object.keys(age.crystals).length || age.colonies.some((one) => exoticAt(one.place) === "living") || Object.values(age.worlds).some((row) => row?.first?.green || row?.first?.earth) ? first(addGameDays(first(from), 32)) : ""),
  onDay: (world, day) => {
    const more = day === first(day) ? Object.entries(comesIn(world, day)) : [];
    return { world: more.length ? withAge(world, ({ wares }) => ({ wares: { ...wares, ...Object.fromEntries(more.map(([key, loads]) => [key, near((wares[key] || 0) + loads)])) } })) : world, happened: [] };
  },
  moved: (was, now) => [
    ...Object.keys(now.crystals).filter((key) => !was.crystals[key]).map((key) => `Crystal works built at ${holeNamed(key)?.name}`),
    ...Object.values(WARES).flatMap(({ key, name }) => { const used = near((was.wares[key] || 0) - (now.wares[key] || 0)); return used > 0 ? [`${name}: ${loadsSaid(used)} used`] : []; }),
  ],
});
