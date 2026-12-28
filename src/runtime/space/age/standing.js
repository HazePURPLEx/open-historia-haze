/*! Open Historia — his colonies as they stand: how large, and what every district does © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The part of colony.js that is only read off the record, by itself so that his ships can ask how many soldiers he has out there (aloft.js), and be asked
// from anywhere in their turn. How a colony grows, earns and is built on is colony.js's, which gives all of this on. Its money was played over twenty years: docs/integration/space-age/numbers.md. Pure.
import { isGameDate } from "../../gameDates.js";
import { clean } from "../atWork.js";
import { districtOf } from "./districts.js";
import { besidePlot, isPlot, standsOn } from "./plots.js";
import { ageOf } from "./record.js";
import { GOODS, goodOf } from "./spots.js";

const list = (value) => (Array.isArray(value) ? value : []);

// What it is, by how many live there. `homes`: how many one district of homes holds; `price`: how much bigger what is built there is. `find`: how much more what is dug up there is worth.
export const STAGES = Object.freeze([
  { key: "camp", name: "Camp", people: 0, rings: 1, homes: 60, price: 1, find: 1, soldiers: 50 },
  { key: "outpost", name: "Outpost", people: 100, rings: 1, homes: 300, price: 1, find: 1, soldiers: 200 },
  { key: "town", name: "Town", people: 1e3, rings: 2, homes: 1.2e4, price: 4, find: 2, soldiers: 1e3 },
  { key: "city", name: "City", people: 5e4, rings: 3, homes: 1.5e6, price: 30, find: 5, soldiers: 1e4 },
  { key: "world", name: "World", people: 1e7, rings: 4, homes: 6e7, price: 300, find: 15, soldiers: 1e5 },
  { key: "homeworld", name: "Homeworld", people: 1e9, rings: 4, homes: 6e7, price: 3000, find: 50, soldiers: 1e6 },
].map(Object.freeze));
export const stageOf = (people) => STAGES.findLast((stage) => people >= stage.people) || STAGES[0];
// What it is for, from a town on: that kind of district does twice as much.
export const CALLINGS = Object.freeze({
  factory: { name: "Factory", what: "works" }, farm: { name: "Farm", what: "farm" }, science: { name: "Science", what: "lab" },
  fortress: { name: "Fortress", what: "garrison" }, paradise: { name: "Paradise", what: "park" }, trade: { name: "Trade", what: "port" },
});
export const TOWN = STAGES.findIndex(({ key }) => key === "town");
export const mayChoose = (colony) => colony.people >= STAGES[TOWN].people;

// --- As it is kept -----------------------------------------------------------------------------------------------------------------------
const read = new WeakMap(), plotted = new WeakMap();
// (Its plots by themselves, so that a month in which only people came leaves them the same list.)
const plotsRead = (raw) => { const all = list(raw); if (plotted.has(all)) return plotted.get(all); const had = new Set(), made = all.filter((one) => { if (had.has(one?.at)) return false; had.add(one?.at); return isPlot(one?.at) && districtOf(one.what) && isGameDate(one.on); }); plotted.set(all, made); plotted.set(made, made); return made; };
export const colonyRow = (raw) => {
  if (read.has(raw)) return read.get(raw);
  const plots = plotsRead(raw.plots), room = Math.max(0, Math.floor(Number(raw.people)) || 0);
  const made = { ...raw, name: clean(raw.name) || "The colony", site: clean(raw.site), calling: CALLINGS[raw.calling] ? raw.calling : "", people: room, bit: Math.max(0, Math.min(999, Math.floor(Number(raw.bit)) || 0)), lands: list(raw.lands).filter((one) => one?.id && isGameDate(one.on)), hungry: Math.max(0, Math.floor(Number(raw.hungry)) || 0), plots, next: list(raw.next).filter((one) => isPlot(one?.at) && districtOf(one.what)), coming: list(raw.coming).filter((one) => isGameDate(one?.on) && one.people > 0) };
  read.set(raw, made); return made;
};
// His colonies that stand on a day (all of them, with no day), each part of a row there.
const dated = new WeakMap(), begins = (one) => { if (!one || typeof one !== "object") return false; if (!dated.has(one)) dated.set(one, isGameDate(one.since)); return dated.get(one); };
const rows = new WeakMap(), rowsOf = (raw) => { if (!rows.has(raw)) rows.set(raw, Object.freeze(raw.filter(begins).map(colonyRow))); return rows.get(raw); };
// (Asked for over and over on one day: the same list is given while neither the colonies nor the day are others.)
const standsOnDay = new WeakMap();
export const coloniesOf = (world, date = "") => {
  const all = rowsOf(ageOf(world).colonies), had = date ? standsOnDay.get(all) : { date, of: all }; if (had?.date === date) return had.of;
  const of = Object.freeze(all.filter((one) => one.since <= date)); standsOnDay.set(all, { date, of }); return of;
};
// (By a list of their ids: every fleet of his is asked where it is by it.)
const named = new WeakMap(), byId = (all) => { if (!named.has(all)) named.set(all, new Map(all.map((one) => [one.id, one]))); return named.get(all); };
export const colonyBy = (world, id) => byId(rowsOf(ageOf(world).colonies)).get(id) || null;

// --- What each district does ------------------------------------------------------------------------------------------------------------------
const BESIDE = 0.25;
// Round another star a colony that has gone on to other lands of its world is still one, with one set of bars: how many times over it has room, makes things and needs them.
export const wideOf = (colony) => (1 + (colony.lands?.length || 0)) * (colony.ring || 1);
// How much a plot does, 1 for a district by itself: a quarter more beside what it is better beside, for a Power district beside it and for the ground, and
// double where the colony is for that.
// (The same plots do the same from the day one of them is ready to the day the next is, however many people come to live there: so it is worked out once
// for those days, and what all of a kind do together with it.)
const doing = new WeakMap(), isFor = (colony) => (colony.calling && mayChoose(colony) ? CALLINGS[colony.calling].what : ""), likes = (colony) => GOODS[goodOf(colony)]?.what || "";
const doesBeside = (own, by, good, calling) => (1 + (districtOf(own).better.some((one) => by.includes(one)) ? BESIDE : 0)) * (1 + (own !== "power" && by.includes("power") ? BESIDE * (good === "power" ? 1 + BESIDE : 1) : 0)) * (1 + (own === good ? BESIDE : 0)) * (calling === own ? 2 : 1);
const doingOn = (colony, date) => {
  const good = likes(colony), calling = isFor(colony), kept = doing.get(colony.plots);
  if (kept && kept.good === good && kept.calling === calling && kept.from <= date && (!kept.to || date < kept.to)) return kept;
  let from = "", to = ""; for (const { on } of colony.plots) if (on <= date) { if (on > from) from = on; } else if (!to || on < to) to = on;
  const all = workedOut(colony, date, good, calling), sums = new Map(); for (const one of all.values()) sums.set(one.what, (sums.get(one.what) || 0) + one.does);
  const made = { good, calling, from, to, all, sums }; doing.set(colony.plots, made); return made;
};
const workedOut = (colony, date, good, calling) => {
  const what = new Map(); for (const plot of colony.plots) { const now = standsOn(plot, date); if (now) what.set(plot.at, now); }
  const all = new Map([...what].map(([at, own]) => [at, { what: own, does: doesBeside(own, besidePlot(at).map((one) => what.get(one)), good, calling) }]));
  return all;
};
// The same for one that isn't there yet, once all that is being built is ready.
export const wouldDoes = (colony, at, what) => doesBeside(what, besidePlot(at).map((one) => colony.plots.find((plot) => plot.at === one)?.what), likes(colony), isFor(colony));
export const standing = (colony, date) => doingOn(colony, date).all;
// { what, does } on one plot, or null.
export const plotOn = (colony, at, date) => standing(colony, date).get(at) || null;
// All of one kind together: 0 for none, 2.25 for one by itself and one beside what it likes.
export const doesOf = (colony, what, date) => doingOn(colony, date).sums.get(what) || 0;
export const soldiersOf = (colony, date) => Math.round(doesOf(colony, "garrison", date) * stageOf(colony.people).soldiers);
