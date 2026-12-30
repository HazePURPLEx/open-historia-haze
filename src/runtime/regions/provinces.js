/*! Open Historia — the world's provinces © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The map he plays on is made of provinces (docs/integration/the-map/README.md; HazePURPLEx, 2026-12-23: "i want the game to be built
// around this"). A province is a name and a list of the map's own areas (provinceTable.js). Who holds it is never kept here: it is
// read from the world, area by area, so whatever takes land, a war, an Action or a treaty, shows at once.
//
//   provincesOf(world)      [{ id, country, name, areas, holder, near, km2, parts? }], the same list, and the same province, until
//                           something in it changes; [] on a map these provinces are not made for
//   provinceAt(areaId)      the id of the province an area is in, or ""
//   placeNamed(name, in)    { id, area } for a province, a city or an area by its own name; null for no such place
//
// `id` is "<country>|<name>" as the table has it and never changes. `country` is whose it lawfully is now, `holder` who holds it: the
// one with most of its people. `parts` only where more than one holds some of it: [{ holder, areas }]. Pure.
import { AREA_NAMES, CITY_AREAS, PROVINCE_TABLE, TOWN_AREAS } from "./provinceTable.js";
import { realNames } from "./real.js";

const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLowerCase();

let made = null;
const table = () => {
  if (made) return made;
  const all = [], byId = new Map(), byArea = new Map(), people = new Map(), wide = new Map();
  for (const [country, rows] of Object.entries(PROVINCE_TABLE)) for (const row of rows.split(";")) {
    const [name, areas, counted, near, km2, across] = row.split("~"), ids = areas.split(","), each = counted.split(",").map((n) => Number(n) * 1000);
    const one = { id: `${country}|${name}`, from: country, name, areas: Object.freeze(ids), near, km2: Number(km2), people: each.reduce((sum, n) => sum + n, 0) };
    all.push(one); byId.set(one.id, one);
    ids.forEach((id, at) => { byArea.set(id, one.id); people.set(id, each[at]); wide.set(id, Number(across.split(",")[at])); });
  }
  for (const one of all) one.near = Object.freeze(one.near ? one.near.split(",").map((n) => all[Number(n)].id) : []);
  return (made = { all: Object.freeze(all.map(Object.freeze)), byId, byArea, people, wide });
};
// The table's own: { id, from, name, areas, near, km2, people } with `from` the country it began in and `people` its people in 2016.
export const provinceTable = () => table().all;
export const tableProvince = (id) => table().byId.get(id) || null;
export const provinceAt = (area) => table().byArea.get(String(area)) || "";
export const widthAt = (area) => table().wide.get(String(area)) || 20;
export const peopleAt = (area) => table().people.get(String(area)) || 0;

// Another scenario may have a map of its own, whose areas are not these: told by nearly all of them being somebody's.
const known = new WeakMap();
export const mapKnown = (world) => {
  const owners = world?.regionOwnershipOverrides;
  if (!owners || typeof owners !== "object") return false;
  if (!known.has(owners)) { let had = 0; for (const id of table().byArea.keys()) if (owners[id]) had += 1; known.set(owners, had >= table().byArea.size * 0.95); }
  return known.get(owners);
};

// Who has most of a province's people, of what `of(area)` says.
const mostOf = (areas, of) => {
  const by = new Map();
  for (const area of areas) { const who = of(area); if (who) by.set(who, (by.get(who) || 0) + peopleAt(area) + 1); }
  let best = "", most = 0;
  for (const [who, n] of by) if (n > most || (n === most && who < best)) { best = who; most = n; }
  return { best, by };
};
let last = { owners: null, sovereigns: null, renames: null, list: Object.freeze([]) };
export const provincesOf = (world) => {
  if (!mapKnown(world)) return Object.freeze([]);
  const owners = world.regionOwnershipOverrides, sovereigns = world.regionSovereigntyOverrides || null, renames = world.regionRenames || null;
  if (last.owners === owners && last.sovereigns === sovereigns && last.renames === renames) return last.list;
  const before = last.list;
  let same = before.length > 0;
  const list = table().all.map((one, at) => {
    const held = mostOf(one.areas, (area) => owners[area]), lawful = sovereigns && one.areas.some((area) => sovereigns[area]) ? mostOf(one.areas, (area) => sovereigns[area] || owners[area]) : held;
    const parts = held.by.size > 1 ? [...held.by.keys()].map((holder) => ({ holder, areas: one.areas.filter((area) => owners[area] === holder) })) : null;
    const was = before[at], name = clean(renames?.[fold(one.name)]) || one.name;
    if (was && was.name === name && was.holder === held.best && was.country === lawful.best && JSON.stringify(was.parts || null) === JSON.stringify(parts)) return was;
    same = false;
    return Object.freeze({ id: one.id, country: lawful.best, name, areas: one.areas, holder: held.best, near: one.near, km2: one.km2, ...(parts ? { parts } : {}) });
  });
  last = { owners, sovereigns, renames, list: same ? before : Object.freeze(list) };
  return last.list;
};
// (Tests alone.)
export const forgetProvinces = () => { last = { owners: null, sovereigns: null, renames: null, list: Object.freeze([]) }; };

// --- A place by its name -----------------------------------------------------------------------------------------------------
let names = null;
const named = () => {
  if (names) return names;
  const said = new Map(), provinces = new Map(), cities = new Map(), areas = new Map(), towns = new Map(), put = (into, name, found) => { const key = fold(name); if (!into.has(key)) into.set(key, []); into.get(key).push(found); };
  for (const [name, id] of realNames()) put(said, name, { id, area: "" });
  for (const one of table().all) put(provinces, one.name, { id: one.id, area: "" });
  for (const row of CITY_AREAS.split(";")) { const [name, area, , , people] = row.split("~"); if (provinceAt(area)) put(cities, name, { id: provinceAt(area), area, people: Number(people) * 1000 }); }
  for (const row of AREA_NAMES.split(";")) { const [area, name] = row.split("~"); put(areas, name, { id: provinceAt(area), area }); }
  for (const row of TOWN_AREAS.split(";")) { const [name, area] = row.split("~"); put(towns, name, { id: provinceAt(area), area }); }
  return (names = [provinces, said, cities, areas, towns]);
};
// The city that has its province's own name (Berlin, Moscow, New York), "" where it has none.
export const cityLike = (id) => {
  const name = tableProvince(id)?.name || "", own = [name, ...realNames().filter(([, of]) => of === id).map(([said]) => said)];
  return own.some((one) => listed(named()[2], one).some((city) => city.id === id)) ? name : "";
};
// The whole name, never a part of one. `country`: whose it is, where two go by the same name; else the one with more people: a
// province's or a city's own, and of a place nobody has counted a hundredth of its province's ("Vancouver" is not the one by Portland).
export const placeNamed = (name, country = "") => {
  const key = fold(name), from = (id) => fold(id.split("|")[0]);
  if (!key) return null;
  const known = named().flatMap((kind) => kind.get(key) || []);
  // ("the North East" is the province North East. A town is never meant so: the Strand is a street.)
  const found = (known.length || !key.startsWith("the ") ? known : named().slice(0, 2).flatMap((kind) => kind.get(key.slice(4)) || [])).filter((one) => !country || from(one.id) === fold(country));
  // (In one country a province goes before a city, and a city before an area. Between countries, the one with more people.)
  const first = found.filter((one, at) => found.findIndex((other) => from(other.id) === from(one.id)) === at);
  const live = (one) => one.people || tableProvince(one.id).people * (one.area ? 0.01 : 1), best = first.sort((a, b) => live(b) - live(a))[0];
  return best ? { id: best.id, area: best.area } : null;
};
// What a list has by a name, with its accents or without: "São Paulo" is Sao Paulo in most of them.
const listed = (kind, name) => kind.get(fold(name)) || kind.get(fold(name).normalize("NFD").replace(/\p{M}/gu, "")) || [];
// A place as somebody of a country means it: a province, or a town by its whole name or the one there whose name begins with it
// ("Newcastle", of Newcastle upon Tyne), whichever has more people. { id, people } or null, `people` 0 where nobody has counted.
export const placeWithin = (name, country) => {
  const key = fold(name), here = (one) => fold(one.id.split("|")[0]) === fold(country);
  if (!key || !country) return null;
  const [provinces, said, cities, areas, towns] = named(), whole = [provinces, said].flatMap((kind) => listed(kind, name)).find(here);
  if (whole) return { id: whole.id, people: tableProvince(whole.id).people };
  const own = listed(cities, name).filter(here), longer = [...cities].filter(([city]) => city.startsWith(`${key} `) || city.startsWith(`${key}-`)).flatMap(([, rows]) => rows).filter(here);
  const best = [...own, ...(longer.length === 1 ? longer : [])].sort((a, b) => (b.people || 0) - (a.people || 0))[0] || [areas, towns].flatMap((kind) => listed(kind, name)).find(here);
  return best ? { id: best.id, people: best.people || 0 } : null;
};
// The same for anywhere in the world: a city of `least` people or more, the biggest of its name, or a province no other shares its name
// with. A small town is nobody's first thought ("Lancaster", in California), so it is left to whoever says its country. { id, people } or null.
export const placeAbroad = (name, least = 300000) => {
  const [provinces, said, cities] = named();
  if (!fold(name)) return null;
  const big = listed(cities, name).filter((one) => one.people >= least).sort((a, b) => b.people - a.people)[0];
  if (big) return { id: big.id, people: big.people };
  const ids = new Set([provinces, said].flatMap((kind) => listed(kind, name)).map(({ id }) => id)), only = ids.size === 1 ? tableProvince([...ids][0]) : null;
  return only && { id: only.id, people: only.people };
};
// Whether any place of the world's own has that name.
export const isPlaceName = (name) => named().some((kind) => listed(kind, name).length > 0);
// The cities the map draws in a province, the biggest first: [{ name, area, lng, lat, people }], `people` null where nobody has counted.
let towns = null;
export const citiesIn = (id) => {
  if (!towns) {
    towns = new Map();
    for (const row of CITY_AREAS.split(";")) { const [name, area, lng, lat, people] = row.split("~"), at = provinceAt(area); if (!towns.has(at)) towns.set(at, []); towns.get(at).push({ name: name.replace(/ (\([^)]+\)|CA|AR|AU|UK|FR)$/, ""), area, lng: Number(lng), lat: Number(lat), people: Number(people) * 1000 || null }); }
    for (const list of towns.values()) list.sort((a, b) => (b.people || 0) - (a.people || 0));
  }
  return towns.get(id) || [];
};
