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
const read = new WeakMap();
export const colonyRow = (raw) => {
  if (read.has(raw)) return read.get(raw);
  const plots = list(raw.plots).filter((one, n, all) => isPlot(one?.at) && districtOf(one.what) && isGameDate(one.on) && all.findIndex((other) => other?.at === one.at) === n), room = Math.max(0, Math.floor(Number(raw.people)) || 0);
  const made = { ...raw, name: clean(raw.name) || "The colony", site: clean(raw.site), run: clean(raw.run), calling: CALLINGS[raw.calling] ? raw.calling : "", own: raw.own !== false, people: room, bit: Math.max(0, Math.min(999, Math.floor(Number(raw.bit)) || 0)), plots, next: list(raw.next).filter((one) => isPlot(one?.at) && districtOf(one.what)), coming: list(raw.coming).filter((one) => isGameDate(one?.on) && one.people > 0) };
  read.set(raw, made); return made;
};
// His colonies that stand on a day (all of them, with no day), each part of a row there.
export const coloniesOf = (world, date = "") => ageOf(world).colonies.filter((one) => one && isGameDate(one.since) && (!date || one.since <= date)).map(colonyRow);
export const colonyBy = (world, id) => coloniesOf(world).find((one) => one.id === id) || null;

// --- What each district does ------------------------------------------------------------------------------------------------------------------
const BESIDE = 0.25;
// How much a plot does, 1 for a district by itself: a quarter more beside what it is better beside, for a Power district beside it and for the ground, and
// double where the colony is for that.
const doing = new WeakMap();
export const standing = (colony, date) => {
  const kept = doing.get(colony); if (kept?.date === date) return kept.all;
  const what = new Map(), good = GOODS[goodOf(colony)]?.what || ""; for (const plot of colony.plots) { const now = standsOn(plot, date); if (now) what.set(plot.at, now); }
  const all = new Map([...what].map(([at, own]) => { const by = besidePlot(at).map((one) => what.get(one)), { better } = districtOf(own); return [at, { what: own, does: (1 + (better.some((one) => by.includes(one)) ? BESIDE : 0)) * (1 + (own !== "power" && by.includes("power") ? BESIDE * (good === "power" ? 1 + BESIDE : 1) : 0)) * (1 + (own === good ? BESIDE : 0)) * (colony.calling && CALLINGS[colony.calling].what === own && mayChoose(colony) ? 2 : 1) }]; }));
  doing.set(colony, { date, all }); return all;
};
// { what, does } on one plot, or null.
export const plotOn = (colony, at, date) => standing(colony, date).get(at) || null;
// All of one kind together: 0 for none, 2.25 for one by itself and one beside what it likes.
export const doesOf = (colony, what, date) => [...standing(colony, date).values()].reduce((sum, one) => sum + (one.what === what ? one.does : 0), 0);
export const soldiersOf = (colony, date) => Math.round(doesOf(colony, "garrison", date) * stageOf(colony.people).soldiers);
