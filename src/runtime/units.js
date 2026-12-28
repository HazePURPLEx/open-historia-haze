/*! Open Historia — fighters he designs © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "custom units we can make like there should be humans but also other types that we can design ... Enhansed humans / clones / Robots /
// yeah a box where you can put what they are" (HazePURPLEx, 2026-12-23; docs/integration/units/plan.md, step 1). What they are is his own
// words, and no word of his decides anything: what they do in a war comes from the strengths he presses, and each changes something in
// wars.js that he is told while he presses it. Everything at five is allowed. The stronger cost more and take longer, and that is all.
//
//   world.hisUnits   [{ id, name, what, kind, badge, way, good, can, own, since, made: [{ count, ready }] }]
//     what   what they are, in his words        kind   which quick button they began from: a badge, a way and first strengths, no more
//     way    how he gets them (WAYS)            good   { attack, defence, speed, tough, cities, hidden }: 1 to 5, an ordinary soldier 2
//     can    of CAN                             own    what else they can do, in his words: for the story, and in no sum
//     made   each lot of them, and the day it is ready
//
// (world.units is the old game's, on its old map.) What a unit is goes with those of it he sends (hisPart.js `force`), so that a war has
// all it needs in its own record. EVERY SIZE HERE IS A FIRST GUESS. Pure.
import { doorSays } from "./doorsSay.js";
import { addGameDays, compareGameDates, diffGameDays, isGameDate } from "./gameDates.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value, most = 80) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const fold = (value) => clean(value, 200).toLowerCase();
export const UNITS_MOST = 40;
export const COUNT_MOST = 1e7;

export const GOOD = Object.freeze({ attack: "Attack", defence: "Defence", speed: "Speed", tough: "Toughness", cities: "Taking cities", hidden: "Staying hidden" });
export const CAN = Object.freeze({ heal: "Heal", night: "Fight at night", fly: "Fly", water: "Cross water", dig: "Dig in" });
const good = (attack, defence, speed, tough, cities, hidden) => Object.freeze({ attack, defence, speed, tough, cities, hidden });
export const UNIT_KINDS = Object.freeze({
  human: { label: "Human", badge: "infantry", way: "trained", good: good(2, 2, 2, 2, 2, 2) },
  enhanced: { label: "Enhanced human", badge: "enhanced", way: "changed", good: good(4, 3, 4, 4, 3, 2) },
  clone: { label: "Clone", badge: "clone", way: "grown", good: good(3, 3, 2, 3, 3, 2) },
  robot: { label: "Robot", badge: "robot", way: "built", good: good(4, 4, 2, 5, 3, 1) },
  other: { label: "Something else", badge: "special", way: "grown", good: good(3, 3, 3, 3, 3, 3) },
});
// How he gets them: `price`, `keep`, `days`: beside the usual.
export const WAYS = Object.freeze({
  trained: { label: "Trained", price: 1, keep: 1, days: 1 },
  changed: { label: "Changed in your lab", price: 1, keep: 1, days: 1 },
  grown: { label: "Grown in your lab", price: 1, keep: 1, days: 1 },
  built: { label: "Built in your factory", price: 1, keep: 1, days: 1 },
  hired: { label: "Hired", price: 0.25, keep: 4, days: 0.1 },
});

// --- The record ------------------------------------------------------------------------------------------------------------------
const step = (value, or) => { const n = Math.round(Number(value)); return Number.isFinite(n) && n > 0 ? Math.min(5, n) : or; };
const goodOf = (raw, or) => Object.fromEntries(Object.keys(GOOD).map((key) => [key, step(raw?.[key], or[key])]));
const canOf = (raw) => Object.keys(CAN).filter((key) => list(raw).includes(key));
export const LOT_MOST = 1e10; // (many makings can come ready on one day)
const whole = (value) => Math.max(0, Math.min(LOT_MOST, Math.floor(Number(value)) || 0));
export const slugOf = (value) => fold(value).replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "") || "unit";
// (Lots ready on one day are one; and past so many the first two are, by the earlier day, so that none he paid for is lost or late.)
const LOTS = 40;
const asOneLot = (lots, lot) => {
  const same = lots.findIndex((one) => one.ready === lot.ready), all = same >= 0 ? lots.map((one, at) => (at === same ? { ...one, count: one.count + lot.count } : one)) : [...lots, lot];
  if (all.length <= LOTS) return all;
  const [first, second, ...rest] = [...all].sort((a, b) => compareGameDates(a.ready || "0001-01-01", b.ready || "0001-01-01"));
  return [{ count: first.count + second.count, ready: first.ready }, ...rest];
};
export const normalizeUnit = (raw) => {
  const name = clean(raw?.name), kind = Object.hasOwn(UNIT_KINDS, raw?.kind ?? "") ? raw.kind : "other", usual = UNIT_KINDS[kind];
  if (!name) return null;
  return {
    id: clean(raw.id) || `unit-${slugOf(name)}`, name, what: clean(raw.what, 400), kind, badge: clean(raw.badge, 30) || usual.badge, way: Object.hasOwn(WAYS, raw.way ?? "") ? raw.way : usual.way,
    good: goodOf(raw.good, usual.good), can: canOf(raw.can), ...(clean(raw.own, 160) ? { own: clean(raw.own, 160) } : {}), ...(isGameDate(raw.since) ? { since: raw.since } : {}),
    made: list(raw.made).map((lot) => ({ count: whole(lot?.count), ready: isGameDate(lot?.ready) ? lot.ready : "" })).filter((lot) => lot.count).reduce(asOneLot, []),
  };
};
export const normalizeUnits = (raw) => {
  const seen = new Set();
  return list(raw).map(normalizeUnit).filter((unit) => unit && !seen.has(fold(unit.name)) && seen.add(fold(unit.name))).slice(0, UNITS_MOST);
};
export const unitNamed = (units, name) => (clean(name) ? list(units).find((unit) => fold(unit.name) === fold(name) || fold(unit.id) === fold(name)) || null : null);
// How many of a unit there are on a day, and what is still coming: [{ count, ready }]. With no day, all of them.
const isReady = (lot, date) => !lot.ready || !isGameDate(date) || compareGameDates(lot.ready, date) <= 0;
export const readyOf = (unit, date = "") => list(unit?.made).filter((lot) => isReady(lot, date)).reduce((sum, lot) => sum + lot.count, 0);
export const comingOf = (unit, date = "") => list(unit?.made).filter((lot) => !isReady(lot, date));
// What goes with those he sends: { good, can }; {} for whoever isn't a unit of his.
export const makeOf = (raw) => (raw?.good && typeof raw.good === "object" ? { good: goodOf(raw.good, UNIT_KINDS.human.good), can: canOf(raw.can) } : {});

// --- What they do in a war ----------------------------------------------------------------------------------------------------------
const WEIGHS = [0, 0.5, 1, 2, 4, 7.2]; // ordinary soldiers one is worth, by how good it is
const NIGHT = 1.25, DUG_IN = 1.5, FLIES = 1.5; // day and night; behind what it dug; how fast, over the ground
const PACE = [0, 0.8, 1, 1.3, 1.6, 2], CITIES = [0, 0.8, 1, 1.5, 2, 3], WEARS = [0, 1.3, 1, 0.7, 0.45, 0.25], HIDDEN = [0, 0, 0, 7, 14, 30];
export const HEALS = 0.5;              // condition a day got back in a war by those that heal
export const HEALS_HOME = 4;           // and at home, times the usual
// What one of them counts for, in ordinary soldiers, going forward and standing its ground.
export const worthGoing = ({ good: at, can }) => WEIGHS[at.attack] * (can.includes("night") ? NIGHT : 1);
export const worthHolding = ({ good: at, can }) => WEIGHS[at.defence] * (can.includes("night") ? NIGHT : 1) * (can.includes("dig") ? DUG_IN : 1);
// Of a row of what is his in a war (`force` on it): how much it counts for standing, in thousands, where that isn't what it counts for going.
export const holdsOf = (row) => (row?.force?.good ? (row.force.count * worthHolding(row.force)) / 1000 : row?.thousands || 0);
const strength = (table, key) => (row) => table[row?.force?.good?.[key] ?? 2];
export const doesIt = (row, what) => list(row?.force?.can).includes(what);
export const paceOf = (row) => PACE[row?.force?.good?.speed ?? 2] * (doesIt(row, "fly") ? FLIES : 1), cityOf = strength(CITIES, "cities"), wearsOf = strength(WEARS, "tough"), hiddenOf = strength(HIDDEN, "hidden");

// --- What they cost -----------------------------------------------------------------------------------------------------------------
const PRICE = 700, KEEP = 1 / 40, DAYS = 2, ABLE = 2; // for each point of strength; of its price, a month; days for each point; points for each thing it can do
const two = (value) => (value > 0 ? Number(value.toPrecision(2)) : 0);
const pointsOf = ({ good: at, can }) => Object.keys(GOOD).reduce((sum, key) => sum + WEIGHS[at[key]], 0) + can.length * ABLE;
// { each, price, keep (a month), days, going, holding }: of `count` of them. `each`: what one is worth in ordinary soldiers.
export const unitTerms = (unit, count = 1) => {
  const way = WAYS[unit.way] || WAYS.trained, points = pointsOf(unit), usual = two(PRICE * points), one = two(usual * way.price);
  return { each: worthGoing(unit), holds: worthHolding(unit), one, price: one * count, keep: usual * KEEP * way.keep * count, days: Math.max(1, Math.round(DAYS * points * way.days)) };
};
export const readyOn = (unit, date) => (isGameDate(date) ? addGameDays(date, unitTerms(unit).days) : "");
// What keeping all of them comes to a year. `part`: how much of it he pays, less with a woman of his in an army (`keepPart`).
export const keepAYear = (units, date = "", part = 1) => normalizeUnits(units).reduce((sum, unit) => sum + unitTerms(unit, readyOf(unit, date)).keep * 12 * part, 0);
export const keepPart = (world) => 1 - doorSays("armyCheaper", world);
// And over some days, each lot from the day it was ready: [{ name, amount (what goes out), days }].
export const keepFor = (units, from, to, part = 1) => (isGameDate(from) && isGameDate(to) ? normalizeUnits(units).flatMap((unit) => {
  const lots = unit.made.map((lot) => ({ count: lot.count, days: Math.max(0, diffGameDays(lot.ready && compareGameDates(lot.ready, from) > 0 ? lot.ready : from, to) || 0) })).filter((lot) => lot.days);
  const amount = Math.round(lots.reduce((sum, lot) => sum + (unitTerms(unit, lot.count).keep * 12 * part * lot.days) / 365, 0) * 100) / 100;
  return amount ? [{ name: unit.name, amount, days: Math.max(...lots.map((lot) => lot.days)) }] : [];
}) : []);

// --- In words -----------------------------------------------------------------------------------------------------------------------
const TIMES = { 1.3: "a third further", 1.6: "more than half as far again", 2: "twice as far" };
// What the strengths he has pressed will do, a sentence each; nothing for one that is as an ordinary soldier's.
export const unitSays = (unit) => {
  const { good: at, can } = unit, holds = worthHolding(unit), says = [];
  if (holds !== worthGoing(unit)) says.push(`Each is worth ${soldiers(holds)} when they hold ground.`);
  if (at.speed !== 2) says.push(at.speed > 2 ? `The front goes ${TIMES[PACE[at.speed]]} in a day.` : "The front goes a little slower.");
  if (at.tough !== 2) says.push(at.tough > 2 ? `They last ${{ 3: "half as long again", 4: "twice as long", 5: "four times as long" }[at.tough]} in a fight.` : "They wear out a little sooner.");
  if (at.cities !== 2) says.push(at.cities > 2 ? `Capitals and big towns fall ${{ 3: "half as fast again", 4: "twice as fast", 5: "three times as fast" }[at.cities]}.` : "Capitals and big towns take them a little longer.");
  if (at.hidden > 2) says.push(`Nobody finds them for the first ${HIDDEN[at.hidden]} days: nothing wears them, and a country's friends come that much later.`);
  if (can.includes("heal")) says.push("They heal while they fight, and quickly at home.");
  if (can.includes("night")) says.push("They fight day and night, so each counts for a quarter more.");
  if (can.includes("fly")) says.push("They go over the front, half as fast again, and straight for the capital.");
  if (can.includes("water")) says.push("They land in three places at once, twice as fast.");
  if (can.includes("dig")) says.push("Dug in, each holds half as much again.");
  return says;
};
export const soldiers = (value) => { const n = value >= 10 ? Math.round(value) : Math.round(value * 10) / 10; return `${n.toLocaleString("en-GB")} ordinary soldier${n === 1 ? "" : "s"}`; };
