/*! Open Historia — what he has, earns and pays in space, beside his money of home © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For Business, Money (Game/GameUI/business/MoneyUpThere.jsx): his credits, and a month of everything up there, each thing of his on one line whatever it earns and costs. There are two purses and neither ever
// pays for the other (money.js), so nothing here adds them up: what is paid in credits is one list, and what space brings and costs him at home another. Read off the same rows a day is paid by. Nothing is told to
// the AI. Pure.
import { monthOn } from "../program.js";
import { normalizeSpace } from "../atWork.js";
import { creditsOf, hasTwoPurses } from "./credits.js";
import { factionName, factionsOf } from "./factions.js";
import { fleetsOf } from "./fleets.js";
import { POWERS } from "./others.js";
import { KINDS } from "./programmes.js";
import { coloniesOf } from "./standing.js";
import { stationsOn } from "./stations.js";

const MADE = ":made";
// What each row is of: { id, name, to }, `to` being its card on the map of space (Game/Space/openSpace.js), or "science" for what is found on the Earth.
const knownOf = (world, date) => {
  const all = new Map(), put = (id, name, to) => all.set(id, { id, name, to });
  for (const one of stationsOn(world, date)) put(one.id, one.name, { place: one.place });
  for (const one of normalizeSpace(world?.hisSpace).bases) put(one.id, one.name, { place: one.place });
  for (const one of coloniesOf(world, date)) put(one.id, one.name, { place: { colony: one.id, place: one.place, level: 1 } });
  for (const one of fleetsOf(world)) put(one.id, one.name, { place: "fleets", craft: one.id });
  for (const one of factionsOf(world)) put(one.id, factionName(world, one), { factions: true, craft: one.id });
  for (const id of Object.keys(POWERS)) put(id, POWERS[id].name, { place: "peoples", craft: id });
  return all;
};
const idOf = (row) => row.colony || row.fleet || row.faction || row.base || (row.key.endsWith(MADE) ? row.key.slice(0, -MADE.length) : row.key);
const elsewhere = ({ key, sale }) => (key === "tree" ? { tree: true } : key === "tree-earth" ? "science" : sale || key.startsWith("deal:") || key.startsWith("fuel:") ? { others: true } : key === "galaxy" ? { level: 4 } : { place: key === "internet" || key === "weather" || key === "business" ? "orbit" : { star: "sun", level: 2 } });
// What is the same with one country after another is one line too, with how many they are: the power and the fuel he sells, and each kind of deal.
const MANY = [["power", (row) => row.sale, (n) => `Power for ${n} countries`], ["fuel", (row) => row.key.startsWith("fuel:"), (n) => `Starlight fuel for ${n} countries`]];
const manyOf = (row) => { const kind = row.key.startsWith("deal:") && KINDS[row.key.slice(5)]; if (kind) return [row.key, (n) => `${kind.label}, for ${n} countries`]; const its = MANY.find(([, is]) => is(row)); return its ? [its[0], its[2]] : null; };
const sumOf = (rows, known) => {
  const all = new Map();
  for (const row of rows) { const many = manyOf(row), id = many ? many[0] : idOf(row), its = known.get(id), had = all.get(id); if (!had) { all.set(id, { id, name: its?.name || row.name, to: its?.to || elsewhere(row), amount: row.amount, n: 1 }); continue; } had.amount += row.amount; had.n += 1; if (many) had.name = many[1](had.n); }
  const kept = [...all.values()].map(({ n: _n, ...one }) => one).filter(({ amount }) => Math.round(amount) !== 0).sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount) || a.name.localeCompare(b.name));
  return { rows: kept, month: rows.reduce((sum, { amount }) => sum + amount, 0) };
};

/** { credits, space: { rows, month }, home: { rows, month } }: `credits` whole ones, or null where one purse pays for all of it; the rows of `space` in thousandths of a credit a month and those of `home` in his money of home, the largest first. */
export const moneyUpThere = (world, player, date) => {
  const two = hasTwoPurses(world, player), month = world?.hisSpace && date ? monthOn(world, date) : [], known = month.length ? knownOf(world, date) : new Map();
  return { credits: two && world?.hisSpace?.age ? creditsOf(world) : null, space: sumOf(month.filter((row) => !row.home), known), home: sumOf(month.filter((row) => row.home), known) };
};
/** Whether his money has a part for space: something there earns or costs, or he holds credits. */
export const hasMoneyUpThere = (world, player, date) => { const now = moneyUpThere(world, player, date); return now.credits > 0 || now.space.rows.length + now.home.rows.length > 0; };
