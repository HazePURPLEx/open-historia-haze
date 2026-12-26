/*! Open Historia — the places the AI is told of © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Three places of his country at the most, a line each, and only where there is something to say: where people work for him, where a war or
// bombs have been, and where something moved lately (docs/integration/regions/plan.md, "What the AI is sent"). Nothing where there is
// none. Never what only he sees (his/): that he is behind a thing, or how many follow him there, is not in it.
// While he leads a country its places are told too, wherever he lives and also where a country's own are otherwise not told (real.js toldOf).
// However many he leads, three lines at the most between them all, those with the most to say, and between two alike each country in turn. Pure.
import { compareGameDates, addGameDays } from "../gameDates.js";
import { dayOf, figuresOf } from "./figures.js";
import { fromOf, staffBy } from "./days.js";
import { countriesHeLeads } from "../leadersChanged.js";
import { keptOf, regionsOf } from "./kept.js";
import { mapKnown, tableProvince } from "./provinces.js";
import { realCountry, toldOf } from "./real.js";
import { REGION_STATS } from "./stats.js";
import { list } from "./words.js";

const MOST = 3, LATELY = 120;
// The places of a country that there is something to say of, the most first: [{ id, from, by: how much, at: 0 for its first, text() }].
// i18n-ignore: the model's own data.
const placesOf = (world, from, country, on) => {
  const staff = staffBy(world, country), since = addGameDays(on, -LATELY), figures = figuresOf(world, from, on);
  const moved = (id) => list(keptOf(world, id).log).filter((row) => row.what && compareGameDates(row.date, since) >= 0);
  const ids = Object.keys(regionsOf(world).kept).concat(Object.keys(staff)).filter((id, at, all) => all.indexOf(id) === at && tableProvince(id)?.from === from && figures.at.get(id)?.out !== null);
  const weigh = (id) => (staff[id] ? 4 : 0) + (keptOf(world, id).damage >= 5 ? 5 : 0) + Math.min(3, moved(id).length);
  return ids.map((id) => ({ id, from, by: weigh(id), text: () => {
    const here = figures.at.get(id), last = moved(id).at(-1);
    const facts = REGION_STATS.filter((stat) => stat.tell).flatMap((stat) => { const value = stat.of(here); return Number.isFinite(value) ? [stat.tell(value)] : []; });
    return `${tableProvince(id).name}: ${[...facts, here.backs[0] ? `backs the ${here.backs[0].name}` : ""].filter(Boolean).join(", ")}${last ? `. Lately: ${last.what.slice(0, 60)}` : ""}.`;
  } })).filter((one) => one.by > 0).sort((a, b) => b.by - a.by || (a.id < b.id ? -1 : 1)).map((one, at) => ({ ...one, at }));
};
const most = (places) => places.sort((a, b) => b.by - a.by || a.at - b.at).slice(0, MOST);
const block = (name, places) => (places.length ? [`[Regions${name}] ${places.map((one) => one.text()).join(" ")}`] : []);
// `player`: who he is, for the countries he leads. (One he doesn't live in is named: a Limburg is in two of them. That he leads it isn't said.)
export const skipRegionsBlock = (world, country, { date = "", player = "" } = {}) => {
  if (!mapKnown(world)) return "";
  const on = dayOf(world, date), home = fromOf(world, country), told = Boolean(home) && toldOf(home);
  const led = new Map(countriesHeLeads(world, player).map((name) => [fromOf(world, name), name]).filter(([from]) => realCountry(from) && !(told && from === home)));
  const theirs = most([...led].flatMap(([from, name]) => placesOf(world, from, name, on)));
  return [...(told ? block("", most(placesOf(world, home, country, on))) : []),
    ...[...led].flatMap(([from, name]) => block(from === home ? "" : `: ${name}`, theirs.filter((one) => one.from === from)))].join("\n");
};
export const advisorRegionsBlock = skipRegionsBlock;
