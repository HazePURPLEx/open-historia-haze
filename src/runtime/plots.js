/*! Open Historia — the plots he buys on the Atlas: prices, building and rent © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A plot is land between real streets (Game/PoliticalMap/plots). What one costs, what is built on it, how long that takes and what it brings are
// worked out here, as the owner agreed (28 December 2026, docs/integration/atlas-plots/buying-plots.md). Every number of it is a rule on the
// scenario's Rules & AI page (rules/numbers.js, PLOT_NUMBERS), his to change. Every owner sells, and there is no most of plots or floors.
//
// world.plots: [{ id, name, place: province id, rings: its outline in the map's kilometres, m2, floor: square metres of floor on it, open: whether
//   it is open country, high: how many floors the tallest there has, paid, since, use: what stands on it of his, "" for what was there, floors, units, build: null or { use, floors, cost, days,
//   spent, done: days of work paid for, began } }]
//
// The AI is told nothing of it. Pure.
import { purseOf, withMoneyIn } from "./character.js";
import { diffGameDays, isGameDate } from "./gameDates.js";
import { figuresOf } from "./regions/figures.js";
import { citiesIn, tableProvince } from "./regions/provinces.js";
import { ruleNumber } from "./rules/numbers.js";
import { payFor } from "./turf/ground.js";

export const PLOT_USES = Object.freeze({ homes: Object.freeze({ name: "Homes" }), offices: Object.freeze({ name: "Offices" }) });
// (Where nobody has counted what people make, in the province or its country: about what the world makes, in pounds.)
const MADE_ANYWHERE = 7600;
const PEOPLE_A_HOME = 2.3, MONTH = 365.25 / 12, EARTH = 6371, FLOORS_MOST = 1000;
// How far a city goes from its middle: 25 km for nine million people, by the root of how many they are.
const EDGE_KM = 25 / Math.sqrt(9e6), BIG = 1e6;

const list = (value) => (Array.isArray(value) ? value : []);
const text = (value, most = 160) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const num = (value, least = 0, most = 1e15) => { const n = Number(value); return Number.isFinite(n) ? Math.max(least, Math.min(most, n)) : least; };
const known = (value) => (Object.hasOwn(PLOT_USES, value) ? value : "");

const buildFrom = (raw) => (raw && known(raw.use) && isGameDate(raw.began) ? { use: raw.use, floors: num(Math.round(raw.floors), 1, FLOORS_MOST), cost: num(raw.cost), days: num(raw.days, 1), spent: num(raw.spent), done: num(raw.done), began: raw.began } : null);
export const plotsKept = (value) => list(value).filter((one) => text(one?.id) && list(one.rings).length && one.rings.every((ring) => Array.isArray(ring) && ring.length >= 8 && ring.every(Number.isFinite)) && isGameDate(one.since)).map((one) => ({
  id: text(one.id), name: text(one.name), place: text(one.place, 60), rings: one.rings, m2: num(one.m2, 1), floor: num(one.floor), open: Boolean(one.open), high: num(Math.round(one.high), 0, FLOORS_MOST), paid: num(one.paid), since: one.since,
  use: known(one.use), floors: num(one.floors), units: num(one.units), build: buildFrom(one.build),
}));
export const plotsOf = (world) => plotsKept(world?.plots);

const WORLD_KM = 2 * Math.PI * 6378.137;
// Where a plot is, by the middle of its outline: { lng, lat }.
export const spotOf = ({ rings }) => {
  const xs = rings[0].filter((_, at) => at % 2 === 0), ys = rings[0].filter((_, at) => at % 2), mid = (values) => (Math.min(...values) + Math.max(...values)) / 2;
  return { lng: (mid(xs) / WORLD_KM) * 360, lat: ((2 * Math.atan(Math.exp(-mid(ys) / 6378.137)) - Math.PI / 2) * 180) / Math.PI };
};
const apart = (a, b) => {
  const rad = Math.PI / 180, h = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
  return 2 * EARTH * Math.asin(Math.min(1, Math.sqrt(h)));
};
// How much of the middle of a city a spot has: 1 in the middle of one of a million or more, 0 at its edge and beyond.
export const middleOf = (place, spot) => citiesIn(place).reduce((most, city) => {
  const people = Number(city.people) || 0, edge = EDGE_KM * Math.sqrt(people);
  return edge ? Math.max(most, Math.min(1, people / BIG) * Math.max(0, 1 - apart(spot, city) / edge)) : most;
}, 0);

// What a square metre costs where a plot is ({ place, rings }): { floor: of buildings, ground, open: of open country, build: to put up }.
export const ratesAt = (world, { place, rings }, date = "") => {
  const from = tableProvince(place)?.from, all = from ? figuresOf(world, from, date) : null, made = Number(all?.at.get(place)?.made || all?.made) || MADE_ANYWHERE;
  const floor = ((made * ruleNumber(world, "n-plot-floor")) / 100) * (1 + (middleOf(place, spotOf({ rings })) * ruleNumber(world, "n-plot-middle")) / 100);
  return { floor, ground: (floor * ruleNumber(world, "n-plot-ground")) / 100, open: (floor * ruleNumber(world, "n-plot-open")) / 1000, build: (made * ruleNumber(world, "n-plot-build")) / 1000 };
};
const round = (value) => { const step = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, value))) - 2); return Math.round(value / step) * step; };
// What a plot costs, or brings if he sells it as it was bought: its floors, and the ground under and around them.
export const plotPrice = ({ floor, m2, open }, rates) => round(floor * rates.floor + m2 * (open ? rates.open : rates.ground));
// What would stand on it: { floor: square metres, units: homes, people, cost, days, worth, rent: a year }.
export const plotPlan = (world, { m2 }, rates, { use, floors }) => {
  const floor = (m2 * ruleNumber(world, "n-plot-cover") * floors) / 100, homes = floor / Math.max(1, ruleNumber(world, "n-plot-home")), worth = round((floor * ruleNumber(world, "n-plot-usable") * rates.floor) / 100), units = use === "homes" ? Math.max(1, Math.round(homes)) : 0;
  const each = ruleNumber(world, "n-plot-more");
  return { floor, units, people: Math.round(units * PEOPLE_A_HOME), cost: round(floor * rates.build), days: Math.max(1, Math.round((ruleNumber(world, "n-plot-months") + (each ? homes / each : 0)) * MONTH)), worth, rent: rentOf(world, worth) };
};
const rentOf = (world, worth) => (worth * ruleNumber(world, "n-plot-rent")) / 100;
// What one of his is worth today, and what it brings a year. Nothing comes in from one being built on.
export const plotWorth = (world, plot, rates) => (plot.use ? round(plot.floor * rates.floor * (ruleNumber(world, "n-plot-usable") / 100)) : plotPrice(plot, rates));
export const plotRent = (world, plot, rates) => (plot.build || !plot.floor ? 0 : rentOf(world, plot.use ? plotWorth(world, plot, rates) : plot.floor * rates.floor));

// Into his bank, or his pocket where the game keeps no bank of his.
const paidIn = (world, player, sum) => withMoneyIn(world, player, { ...sum, cash: purseOf(world, player).bank === null }).world;
const putRow = (world, row) => ({ ...world, plots: plotsOf(world).map((one) => (one.id === row.id ? row : one)) });
const findRow = (world, id) => plotsOf(world).find((one) => one.id === id) || null;

// Bought, out of his cash and then his bank. `land`: { id, name, place, rings, m2, floor, open }. { world, problem, id }
export const buyPlot = (world, player, land, date) => {
  const price = plotPrice(land, ratesAt(world, land, date)), have = plotsOf(world);
  let id = text(land.id);
  for (let n = 2; have.some((one) => one.id === id); n += 1) id = `${text(land.id)}#${n}`;
  const [row] = plotsKept([{ ...land, id, paid: price, since: date, use: "", floors: 0, units: 0, build: null }]);
  if (!row) return { world, problem: "This plot can't be bought.", id: "" };
  const paid = price ? payFor(world, player, { amount: price, text: `Bought land: ${row.name}`, date }) : { world, problem: "" };
  return paid.problem ? { world, problem: paid.problem, id: "" } : { world: { ...paid.world, plots: [...have, row] }, problem: "", id };
};
// Building begun: what stands there goes. It is paid for as it goes up.
export const buildOn = (world, id, { use, floors }, date) => {
  const row = findRow(world, id), high = Math.round(Number(floors));
  if (!row || !known(use) || row.build || !(high >= 1)) return { world, problem: row?.build ? "It's being built on already." : "Say how many floors." };
  const plan = plotPlan(world, row, ratesAt(world, row, date), { use, floors: Math.min(FLOORS_MOST, high) });
  return { world: putRow(world, { ...row, floor: 0, use: "", floors: 0, units: 0, build: { use, floors: Math.min(FLOORS_MOST, high), cost: plan.cost, days: plan.days, spent: 0, done: 0, began: date } }), problem: "" };
};
// Sold for what it is worth. One being built on brings what its ground does and what has been spent.
export const saleOf = (world, plot, rates) => (plot.build ? plotPrice(plot, rates) + plot.build.spent : plotWorth(world, plot, rates));
export const sellPlot = (world, player, id, date) => {
  const row = findRow(world, id);
  if (!row) return { world, problem: "" };
  const without = { ...world, plots: plotsOf(world).filter((one) => one.id !== id) };
  return { world: paidIn(without, player, { amount: saleOf(world, row, ratesAt(world, row, date)), text: `Sold land: ${row.name}`, date }), problem: "" };
};

// The days between two dates, over all he has: the builders paid and the buildings that go up, and the rent.
// { world, done: [names of what is ready], waiting: [names that ran out of money] }
export const settlePlots = (world, player, from, to) => {
  const days = isGameDate(from) && isGameDate(to) ? diffGameDays(from, to) : 0, done = [], waiting = [];
  if (!(days > 0) || !list(world?.plots).length) return { world, done, waiting };
  let next = world, rent = 0;
  // (The rent first: it can pay the builders.)
  const rows = plotsOf(world), ratesFor = new Map(rows.map((row) => [row.id, ratesAt(world, row, to)]));
  for (const row of rows) rent += (plotRent(world, row, ratesFor.get(row.id)) * days) / 365;
  if (rent >= 1) next = paidIn(next, player, { amount: Math.round(rent), text: "Rent from your plots", date: to });
  let late = 0;
  for (const row of rows) {
    const { build } = row;
    if (!build) continue;
    const wanted = Math.min(days, build.days - build.done), due = (build.cost * wanted) / build.days, purse = purseOf(next, player), has = Math.max(0, purse.cash + (Number(purse.bank) || 0)), amount = Math.round(Math.min(due, has));
    const paid = amount ? payFor(next, player, { amount, text: `Building: ${row.name}`, date: to }) : { world: next, problem: "" }, spent = paid.problem ? 0 : amount, worked = due ? wanted * Math.min(1, spent / due) : wanted;
    if (due - spent >= 1) waiting.push(row.name);
    next = paid.problem ? next : paid.world;
    const at = build.done + (due - spent < 1 ? wanted : worked);
    if (at < build.days - 0.001) { next = putRow(next, { ...row, build: { ...build, spent: build.spent + spent, done: at } }); continue; }
    const rates = ratesFor.get(row.id), plan = plotPlan(next, row, rates, build), ready = { ...row, use: build.use, floors: build.floors, floor: plan.floor, units: plan.units, build: null };
    next = putRow(next, ready); done.push(row.name);
    late += (plotRent(next, ready, rates) * (days - wanted)) / 365;
  }
  if (late >= 1) next = paidIn(next, player, { amount: Math.round(late), text: "Rent from your plots", date: to });
  return { world: next, done, waiting };
};

// What a change to them was, in plain words, for the history of changes (recordChanges.js).
export const plotsMoved = (before, after) => {
  const was = plotsKept(before), now = plotsKept(after);
  return [
    ...now.filter((one) => !was.some((old) => old.id === one.id)).map((one) => `Bought a plot: ${one.name}`),
    ...was.filter((old) => !now.some((one) => one.id === old.id)).map((old) => `Sold a plot: ${old.name}`),
    ...now.flatMap((one) => { const old = was.find((row) => row.id === one.id); return !old ? [] : one.build && !old.build ? [`Building ${PLOT_USES[one.build.use].name.toLowerCase()}: ${one.name}`] : old.build && !one.build ? [`Ready: ${one.name}`] : []; }),
  ];
};
