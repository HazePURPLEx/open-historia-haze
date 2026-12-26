/*! Open Historia — how the Architect's web stands on its page and on the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The page draws the web a country at a time (docs/integration/the-architect/plan.md, "His page"): the classes he uses across, the levels up,
// his women where he has put them, and a line from each to whoever she introduced. No empty places are shown. All of it is worked out here
// from the records (theWeb.js), and nothing is saved. Pure.
import { normalizeHousehold } from "./household.js";
import { countryNamed } from "./regions/whereSaid.js";
import { areaById } from "./turf/areas.js";
import { DOORS, HIS, INSIDE, LEVELS, LOCAL, NATIONAL, REGIONAL, WORLD, classOf, doorsAtWork, openDoors, webGate, womenOf } from "./theWeb.js";

const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLowerCase();
export const NO_PLACE = "";
// The country she is shown in, by the name it has now where the game knows it: "" for one he gave no place.
const landOf = (her) => countryNamed(her.place.country) || her.place.country || NO_PLACE;
// "Hackney", "Leeds", "Yorkshire" or "France": the nearest thing said of where she is.
export const placeSaid = ({ country = "", province = "", area = "", town = "" } = {}) => areaById(area)?.name || town || province.split("|")[1] || country;
// What there is on it: [{ country, count }], the one with most first, and whoever has no place last.
export const countriesOf = (world) => {
  const by = new Map();
  for (const her of womenOf(world)) by.set(landOf(her), (by.get(landOf(her)) || 0) + 1);
  return [...by].map(([country, count]) => ({ country, count })).sort((a, b) => Number(!a.country) - Number(!b.country) || b.count - a.count || a.country.localeCompare(b.country));
};
// "his" once she is his, "works" once she does something for him, else "after".
export const standingOf = (her) => (her.step >= INSIDE ? "works" : her.step >= HIS ? "his" : "after");
// One country as the page draws it: { classes: [{ id, name, own }], rows: [{ level, cells: { [class id]: [her] } | null, all: [her] }], lines: [{ from, to, on }] }.
// The levels from the world down, only those with somebody on them. Whoever is nobody special stands in the last row, under no class.
export const shapeOf = (world, country) => {
  const women = womenOf(world).filter((her) => landOf(her) === country), plain = (her) => !her.class || !her.level, classed = women.filter((her) => !plain(her));
  const order = Object.keys(DOORS), used = [...new Set(classed.map((her) => her.class))].map((id) => classOf(world, id)).filter(Boolean).map((one) => ({ id: one.id, name: one.name, own: !Object.hasOwn(DOORS, one.id), helps: one.helps }));
  const classes = used.sort((a, b) => Number(a.own) - Number(b.own) || order.indexOf(a.id) - order.indexOf(b.id) || a.name.localeCompare(b.name)), byName = (a, b) => b.step - a.step || a.name.localeCompare(b.name);
  const rows = [WORLD, NATIONAL, REGIONAL, LOCAL].map((level) => { const all = classed.filter((her) => her.level === level).sort(byName); return { level, name: LEVELS[level], all, cells: Object.fromEntries(classes.map((one) => [one.id, all.filter((her) => her.class === one.id)])) }; }).filter((row) => row.all.length);
  const nobody = women.filter(plain).sort(byName);
  if (nobody.length) rows.push({ level: 0, name: LEVELS[0], all: nobody, cells: null });
  const here = new Set(women.map((her) => her.id));
  return { classes, rows, lines: women.filter((her) => her.by && here.has(her.by)).map((her) => ({ from: her.by, to: her.id, on: her.step >= HIS })) };
};
// Everybody on it as a list, by what he sorts them by: door, place, step or name.
export const SORTS = Object.freeze(["step", "door", "place", "name"]);
export const listOf = (world, by = "step") => {
  const name = (her) => classOf(world, her.class)?.name || "", key = { door: (her) => `${name(her) ? 0 : 1}${name(her)}|${9 - her.level}`, place: (her) => `${landOf(her) ? 0 : 1}${landOf(her)}|${placeSaid(her.place)}`, step: (her) => `${9 - her.step}`, name: () => "" }[by] || (() => "");
  return [...womenOf(world)].sort((a, b) => key(a).localeCompare(key(b)) || a.name.localeCompare(b.name));
};
// Those who are his by his own records and not on the web: they join it with one press.
export const couldJoin = (world, { date = "" } = {}) => {
  const h = normalizeHousehold(world?.household), on = new Set(womenOf(world).map((her) => fold(her.name)));
  const names = [...h.lovers.filter((one) => ["ongoing", "paused"].includes(one.status)), ...h.girlfriends, ...h.brides].map((one) => clean(one.name)).filter((name) => name && !on.has(fold(name)));
  return [...new Map(names.map((name) => [fold(name), name])).values()].filter((name) => webGate(world, name, { date }).ok).sort((a, b) => a.localeCompare(b));
};
// How many doors work for him in a province: a woman of the town or borough counts for the province she is in. For the map's button.
export const doorsIn = (world, id) => {
  const country = clean(id).split("|")[0], open = new Set(Object.keys(doorsAtWork(world, { country, province: id })));
  for (const one of openDoors(world)) if (one.level === LOCAL && one.place.province === id) open.add(one.door);
  return open.size;
};
