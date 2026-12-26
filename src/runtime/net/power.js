/*! Open Historia — a country's power, once it is his © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// (docs/integration/the-net/plan.md, "What he can do".) Controlled, he says which of its cities have light: each he leaves dark does to the country what all of
// it dark does, by how many of its people live there. Siphoned, his companies there cost less to run. What the country dark does to it is numbers.js LOWERS. Pure.
import { countryNow } from "../countryNow.js";
import { citiesIn, provinceTable, provincesOf, tableProvince } from "../regions/provinces.js";
import { fold } from "./kept.js";
import { LOWERS, POWER } from "./numbers.js";
import { putTo } from "./running.js";

// The provinces a country has now; in a game whose map isn't the world's, those the world's map gives it.
const provincesIn = (world, country) => {
  const known = provincesOf(world), names = new Map(), own = (name) => { if (!names.has(name)) names.set(name, fold(name) === fold(country) || fold(countryNow(world, name)) === fold(country)); return names.get(name); };
  return known.length ? known.filter((one) => own(one.holder)).map((one) => one.id) : provinceTable().filter((one) => own(one.from)).map((one) => one.id);
};
// Its cities, the biggest first: [{ name, people }], and how many live in the country in all.
const read = new WeakMap();
const placesIn = (world, country) => {
  const of = provincesOf(world), key = JSON.stringify([country, countryNow(world, country)]);
  if (!read.has(of)) read.set(of, new Map());
  const kept = read.get(of);
  if (!kept.has(key)) {
    const ids = provincesIn(world, country), by = new Map();
    // (Two of one name in a country are one to him.)
    for (const city of ids.flatMap(citiesIn)) by.set(city.name, (by.get(city.name) || 0) + (city.people || 0));
    kept.set(key, { cities: [...by].map(([name, people]) => ({ name, people })).sort((a, b) => b.people - a.people || (a.name < b.name ? -1 : 1)), people: ids.reduce((sum, id) => sum + (tableProvince(id)?.people || 0), 0) });
  }
  return kept.get(key);
};
export const citiesOf = (world, country) => placesIn(world, country).cities;
// How much of a country is dark with those cities dark, 0 to 1, by its people.
export const darkShare = (world, country, names) => {
  const { cities, people } = placesIn(world, country), dark = new Set(names.map(fold));
  return people ? Math.min(1, cities.reduce((sum, city) => sum + (dark.has(fold(city.name)) ? city.people : 0), 0) / people) : 0;
};

// What his companies are spared where the power is his, for each of them there: { "<venture id>": part }. Nothing where there is none.
export const powersCompanies = (world) => {
  const free = new Set(putTo(world, "power", "siphon").map(fold));
  if (!free.size) return {};
  const home = world?.person?.home || "";
  return Object.fromEntries((world?.ventures?.ventures || []).filter((venture) => free.has(fold(countryNow(world, venture?.country || home)))).map((venture) => [venture.id, POWER.spares]));
};

export const power = Object.freeze({
  lowers: (world, { country, use, at }) => {
    const share = use === "control" ? darkShare(world, country, at) : 0;
    return share ? Object.fromEntries(Object.entries(LOWERS.power.chaos).map(([part, by]) => [part, Math.round(by * share * 100) / 100])) : LOWERS.power[use] || {};
  },
});
