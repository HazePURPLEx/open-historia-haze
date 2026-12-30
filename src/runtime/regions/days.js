/*! Open Historia — a province's days © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What moves a province by itself, a day at a time, in the one loop (countryDays.js), so that one long skip and the same days in short
// ones come to the same (docs/integration/regions/plan.md, "What moves one", "Built to last", "Wars and damage on it"):
//
//   the country     its people grow and its numbers move, and every province with it: figures.js, nothing is kept of it here
//   the news        a line about one place alone: `in: Yorkshire` (regionPushOf). His Action sets anything to what it says
//   who works for him there    jobs go to those out of work, then to people who move in
//   a new city      its people come, half from the rest of the country; taken away again, they go back where they were
//   a strike        damage by what got through, once; a war fought there, a little every day
//   damage          fewer jobs, less made, people leave for next door. It is rebuilt over years, and they come home
//   a vote          whoever lost it there is less happy with whoever governs, for a year or two
//
// EVERY SIZE IS A FIRST GUESS. No chance in it. Pure.
import { sameThrough } from "../settledOnce.js";
import { normalizeSums } from "../countrySums.js";
import { addGameDays, compareGameDates, diffGameDays, isGameDate } from "../gameDates.js";
import { kindFamily, markerFamilyOf } from "../markerFamily.js";
import { landOf, provinceOfBranch } from "../ventureAbroad.js";
import { normalizeFight } from "../warFight.js";
import { liveWars } from "../wars.js";
import { countryNowOf, figuresOf, madeAfter, madeBy, provincesFrom } from "./figures.js";
import { HELD_MOST, LINE_MOST, LOG_MOST, NOTHING, normalizeRegions, regionsOf } from "./kept.js";
import { citiesIn, mapKnown, placeNamed, provinceAt, provincesOf, tableProvince } from "./provinces.js";
import { realCountry, realProvince } from "./real.js";
import { REGION_STATS, statOf } from "./stats.js";
import { voteByProvince } from "./votesHere.js";
import { clean, fold, list } from "./words.js";

const MONTH = 30.44;
const FADES = 45, HEALS = 200, HAPPY_HEALS = 260;   // days for half of it to pass
const WAR_A_DAY = 0.3, UNREST_A_DAY = 2.5 / MONTH, WAR_MOST = 85; // damage from two armies on it, and from a war with no front (warRecord.js, zones)
const REBUILT = 1.6;                                // damage a month made good
const FLEE = 0.012, FLEE_MOST = 0.9;                // of its people, how many leave a war in a month, and how many ever would
const HOME = 0.08, HOME_AT = 45;                    // of those away, how many come home in a month, once it is less damaged than this
const HIRES = 60;                                   // days for two thirds of a change in his staff to come in
const LOST = 0.25, LOST_MOST = 8;                   // of how far a place was on the losing side of a vote, how much less happy it is
const ELSEWHERE = 0.5;                              // of a new city's people, how many come from the rest of the country
const GOT_AWAY = 0.5;                               // of a city's people, how many got away when it was destroyed
// How much damage one of each does where it lands, in a province of ORDINARY km2; and how many of its people a nuclear one kills.
const HITS = { "silo missile": 45, "submarine missile": 45, "nuclear bomber": 45, "missile strike": 2, "bombing run": 4, "orbital beam": 12, "chemical missile": 3, "incendiary missile": 3, "white phosphorus": 2, "drone strike": 0.6, "drone swarm": 0.25, "gravity bomb": 6, "laser strike": 2, "titan strike": 15, "reality tear": 30, "emp burst": 1 };
const NUCLEAR = new Set(["silo missile", "submarine missile", "nuclear bomber"]), KILLS = 0.08, ORDINARY = 15000;

const near = (id) => tableProvince(id)?.near || [];
const left = (n, half) => n * 0.5 ** (1 / half);
const tidy = (n) => (Math.abs(n) < 1e-9 ? 0 : n);

// The country a name is of, as the table has the provinces it began with.
export const fromOf = (world, country) => {
  const all = provincesOf(world), wanted = fold(country);
  if (provincesFrom(country).length && fold(countryNowOf(world, country)) === wanted) return country;
  for (const from of new Set(all.filter((one) => fold(one.country) === wanted).map((one) => tableProvince(one.id).from))) if (fold(countryNowOf(world, from)) === wanted) return from;
  return "";
};
// The countries whose provinces are followed every day: his home, where its provinces have figures of their own.
const followed = (world) => { const from = fromOf(world, world?.person?.home); return from && realCountry(from) ? [from] : []; };

// --- Changing what is kept ---------------------------------------------------------------------------------------------------
const OWN = Symbol("own");
const edit = (state, id, change) => {
  if (!tableProvince(id)) return state;
  const was = state.kept[id] || NOTHING;
  const now = { ...was, ...change(was) };
  // (One day goes over its provinces many times: on its own copy, and nothing has read of it yet.)
  if (state[OWN]) { state.kept[id] = now; return state; }
  return { ...state, kept: { ...state.kept, [id]: now } };
};
const noted = (one, row) => [...one.log, row].slice(-LOG_MOST);
// So many people move from one place to others, or the other way for less than none: nobody is lost on the way.
const between = (state, id, to, n) => {
  const all = Object.values(to).reduce((sum, share) => sum + share, 0);
  if (!all || !n) return state;
  let next = edit(state, id, (one) => ({ people: one.people - n }));
  for (const [other, share] of Object.entries(to)) next = edit(next, other, (one) => ({ people: one.people + (n * share) / all }));
  return next;
};
const flee = (state, id, n, atWar) => {
  if (n <= 0) return state;
  const own = near(id).filter((one) => !atWar.has(one) && (state.kept[one]?.damage || 0) < HOME_AT), country = tableProvince(id).from;
  const home = own.filter((one) => tableProvince(one).from === country), to = home.length ? home : own;
  if (!to.length) return state;
  const share = Object.fromEntries(to.map((one) => [one, 1]));
  return edit(between(state, id, share, n), id, (one) => ({ away: to.reduce((all, other) => ({ ...all, [other]: (all[other] || 0) + n / to.length }), one.away) }));
};

// --- A line about one place ---------------------------------------------------------------------------------------------------
// "part: jobs | in: Yorkshire | way: down | size: large | …" as a push of the province's own: { push } or { problem }. `part` is one of
// the country's fifteen numbers or one of the province's own (stats.js). `his`: an Action of his, whose figure is the figure.
const partOf = (part) => {
  const wanted = fold(part), own = REGION_STATS.find((stat) => fold(stat.key) === wanted || fold(stat.name) === wanted || fold(stat.button) === wanted);
  if (own) return { stat: own, turned: false };
  const stat = REGION_STATS.find((one) => list(one.parts).includes(wanted));
  return stat ? { stat, turned: Boolean(stat.worse) } : null;
};
const figureOf = (text) => {
  const found = /^[£$€]?\s*(\d[\d,]*(?:\.\d+)?)\s*(m|million|k|thousand)?\s*%?$/i.exec(clean(text));
  return found ? Number(found[1].replace(/,/g, "")) * ({ m: 1e6, million: 1e6, k: 1e3, thousand: 1e3 }[fold(found[2])] || 1) : null;
};
export const regionPushOf = (world, row, { country = "", his = false, date = "" } = {}) => {
  const from = fromOf(world, country) || undefined, place = placeNamed(row?.in, from) || placeNamed(clean(row?.in).split(",")[0], from);
  if (!place) return { problem: `"${clean(row?.in) || "?"}" isn't a place on the map in ${country}, so nothing moved there.` };
  const part = partOf(row.part), name = tableProvince(place.id).name;
  if (!part) return { problem: `${name} has no number called "${clean(row.part) || "?"}", so nothing moved.` };
  const to = his ? figureOf(row.to) : null, push = { region: place.id, stat: part.stat.key, what: clean(row.why), date };
  // (A figure is the province's own only for one of its own numbers: "jobs to: 80" is out of a hundred, and here nothing is.)
  if (to !== null && !list(part.stat.parts).includes(fold(row.part))) return { push: { ...push, to } };
  if (!["up", "down"].includes(row.way) || !part.stat.sizes?.[row.size]) return { problem: `How much ${name}'s ${row.part} moved couldn't be read, so it didn't.` };
  return { push: { ...push, way: part.turned ? (row.way === "up" ? "down" : "up") : row.way, size: row.size, kind: ["fades", "heals", "lasts"].includes(fold(row.lasts)) ? fold(row.lasts) : his ? "lasts" : "fades" } };
};
// How much of its country a province is, by people: how much of a line about it alone the whole country feels.
export const shareOf = (world, id, date = "") => { const all = figuresOf(world, tableProvince(id)?.from || "", date), one = all.at.get(id); return one && all.people ? one.people / all.people : 0; };

const pushed = (world, state, push, date) => {
  const stat = statOf(push.stat), id = push.region;
  if (!stat || !tableProvince(id)) return state;
  const now = stat.of(figuresOf({ ...world, regions: state }, tableProvince(id).from, date).at.get(id)) ?? 0;
  const by = Number.isFinite(push.to) ? push.to - now : (push.way === "down" ? -1 : 1) * stat.sizes[push.size];
  const row = { date, stat: stat.key, by: Math.round(by * 100) / 100, what: push.what || (Number.isFinite(push.to) ? "Your Action" : "") };
  if (stat.key === "people") return edit(state, id, (one) => ({ people: one.people + by, log: noted(one, row) }));
  if (stat.key === "damage") return edit(state, id, (one) => ({ damage: Math.max(0, Math.min(100, one.damage + by)), log: noted(one, row) }));
  // (Set to a figure, it is that, and the others stay as they are: the country's own number was not moved with it.)
  const reach = (n) => { const after = edit(state, id, (one) => ({ [stat.key]: one[stat.key] + n, alone: { ...one.alone, [stat.key]: (one.alone[stat.key] || 0) + n } })); return stat.of(figuresOf({ ...world, regions: after }, tableProvince(id).from, date).at.get(id)) ?? 0; };
  let n = by;
  if (Number.isFinite(push.to)) for (let turn = 0; turn < 12; turn += 1) { const miss = push.to - reach(n), slope = reach(n + 1) - reach(n); if (Math.abs(miss) < 1e-6 || !slope) break; n += miss / slope; }
  return edit(state, id, (one) => ({
    [stat.key]: one[stat.key] + n, log: noted(one, row),
    ...(Number.isFinite(push.to) ? { alone: { ...one.alone, [stat.key]: (one.alone[stat.key] || 0) + n } } : push.kind === "fades" ? { fade: { ...one.fade, [stat.key]: (one.fade[stat.key] || 0) + n } } : push.kind === "heals" ? { scar: { ...one.scar, [stat.key]: (one.scar[stat.key] || 0) + n } } : {}),
  }));
};

// --- Cities and strikes, from what the turn did to the world -----------------------------------------------------------------
// What a skip's events built, took away, renamed the size of and bombed: [{ do, date, … }], each once, on its event's day.
// `locate(lng, lat)` is the area a spot is in, or "".
export const regionOpsOf = (before, after, { events = [], to = "", locate = null, start = null } = {}) => {
  const day = new Map(list(events).map((event) => [event?.id, isGameDate(event?.date) ? event.date : to])), ops = [];
  const dayOf = (one) => list(one?.sourceEventIds).map((id) => day.get(id)).filter(Boolean).at(-1) || (isGameDate(one?.updatedDate) ? one.updatedDate : to);
  // (A city by its kind or its family, or anything an event says people live in.)
  const isCity = (marker) => Boolean(marker) && !marker.surface && (markerFamilyOf(marker) === "settlement" || kindFamily(marker.kind) === "settlement" || Number(after?.cityPopulations?.[fold(marker.name)] ?? before?.cityPopulations?.[fold(marker.name)]) > 0);
  const had = new Map(list(before?.markers).map((marker) => [marker.id, marker])), has = new Map(list(after?.markers).map((marker) => [marker.id, marker]));
  const living = (name) => { const n = Number(after?.cityPopulations?.[fold(name)]); return n > 0 ? n : 0; }, was = (name) => { const n = Number(before?.cityPopulations?.[fold(name)]); return n > 0 ? n : cityPeople(name); };
  // (Where its people came from, where the event says so: a country's name.)
  const sizes = list(events).flatMap((event) => list(event?.impacts?.markerOps).filter((op) => clean(op?.op) === "population" && clean(op.name)).map((op) => ({ name: clean(op.name), people: Number(op.population), moved: clean(op.moved), date: isGameDate(event.date) ? event.date : to })));
  const cameFrom = (name) => { const moved = sizes.findLast((size) => fold(size.name) === fold(name))?.moved; return moved ? { moved } : {}; };
  for (const marker of has.values()) {
    if (!isCity(marker)) continue;
    const old = had.get(marker.id), area = locate?.(marker.lng, marker.lat) || placeNamed(marker.name)?.area || "";
    if (!old && area) ops.push({ do: "city", date: isGameDate(marker.foundedAt) && !day.size ? marker.foundedAt : dayOf(marker), id: marker.id, name: marker.name, people: living(marker.name), area, lng: marker.lng, lat: marker.lat, ...cameFrom(marker.name) });
    else if (old && old.status !== "destroyed" && marker.status === "destroyed") ops.push({ do: "destroyed", date: dayOf(marker), id: marker.id });
  }
  for (const marker of had.values()) if (isCity(marker) && !has.has(marker.id)) ops.push({ do: "gone", date: to, id: marker.id });
  // The size of a city, as an event says it: told by the operation itself, as the map's own cities also grow with their country.
  for (const { name, people, date, moved } of sizes) if (people >= 0) ops.push({ do: "size", date, name, people, from: was(name), ...(moved ? { moved } : {}) });
  // Land that changed hands with no war to say on which day (`start`: the world the days are begun from, as the turn left it).
  const told = new Map(list(events).flatMap((event) => ["regionControlOps", "regionTransfers"].flatMap((key) => list(event?.impacts?.[key]).map((op) => [clean(op?.regionId), isGameDate(event?.date) ? event.date : to]))));
  for (const { area, who } of changedHands(before, start)) ops.push({ do: "held", date: told.get(area) || to, area, who });
  const struck = new Set(list(before?.strikes).map((strike) => strike.id));
  for (const strike of list(after?.strikes)) {
    const hits = (strike.count || 1) - (strike.down || 0);
    if (struck.has(strike.id) || !(hits > 0) || !HITS[strike.weapon]) continue;
    const placed = Number.isFinite(strike.to?.lng) && Number.isFinite(strike.to?.lat), id = provinceAt((placed && locate?.(strike.to.lng, strike.to.lat)) || "") || placeNamed(strike.to?.name)?.id || "";
    if (id) ops.push({ do: "strike", date: isGameDate(strike.date) ? strike.date : to, id: strike.id, region: id, weapon: strike.weapon, hits, by: clean(strike.owner) });
  }
  return ops;
};
// How many lived in one of the map's own cities as it was made.
const cityPeople = (name) => { const place = placeNamed(name); return (place && citiesIn(place.id).find((city) => fold(city.name) === fold(name))?.people) || 0; };
const cityOf = (state, name) => { for (const [id, one] of Object.entries(state.kept)) { const city = one.cities.find((each) => each.id === name || fold(each.name) === fold(name)); if (city) return { id, city }; } return null; };
// A city's people come, `n` of them, from the rest of its country by how many live there, half of them where nobody said (`moved`: where
// from); and go back the same way for less than none.
const peopled = (world, state, id, cityId, n, date, moved = "") => {
  const elsewhere = !moved ? ELSEWHERE : fromOf(world, moved) === tableProvince(id).from ? 1 : 0;
  const all = figuresOf({ ...world, regions: state }, tableProvince(id).from, date), others = [...all.at].filter(([other]) => other !== id), sum = others.reduce((total, [, one]) => total + one.people, 0);
  const took = Object.fromEntries(others.map(([other, one]) => [other, sum ? (n * elsewhere * one.people) / sum : 0]).filter(([, count]) => Math.abs(count) >= 1));
  let next = edit(state, id, (one) => ({ people: one.people + n, cities: one.cities.map((city) => (city.id === cityId ? { ...city, people: city.people + n, took: Object.fromEntries([...new Set([...Object.keys(city.took), ...Object.keys(took)])].map((other) => [other, (city.took[other] || 0) + (took[other] || 0)])) } : city)) }));
  for (const [other, count] of Object.entries(took)) next = edit(next, other, (one) => ({ people: one.people - count }));
  return next;
};
const counted = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)} million` : Math.round(n).toLocaleString("en-GB"));
const DID = {
  city: (world, state, op, date) => {
    const id = provinceAt(op.area);
    if (!id || cityOf(state, op.id)) return state;
    const next = edit(state, id, (one) => ({ cities: [...one.cities, { id: op.id, name: op.name, people: 0, on: date, lng: op.lng, lat: op.lat, took: {} }], log: noted(one, { date, stat: "people", by: op.people, what: op.people ? `${op.name} was built for ${counted(op.people)}` : `${op.name} was built` }) }));
    return op.people ? peopled(world, next, id, op.id, op.people, date, op.moved) : next;
  },
  size: (world, state, op, date) => {
    const built = cityOf(state, op.name);
    if (built) return peopled(world, state, built.id, built.city.id, op.people - built.city.people, date, op.moved);
    // (One of the map's own: by how much the game had it change. Its first size here is only written down.)
    const place = op.from > 0 ? placeNamed(op.name) : null;
    return place ? edit(state, place.id, (one) => ({ people: one.people + op.people - op.from, log: noted(one, { date, stat: "people", by: op.people - op.from, what: `${op.name} ${op.people > op.from ? "grew" : "shrank"} to ${counted(op.people)}` }) })) : state;
  },
  gone: (world, state, op) => {
    const found = cityOf(state, op.id);
    if (!found) return state;
    let next = edit(state, found.id, (one) => ({ people: one.people - found.city.people, cities: one.cities.filter((city) => city.id !== op.id) }));
    for (const [other, n] of Object.entries(found.city.took)) next = edit(next, other, (one) => ({ people: one.people + n }));
    return next;
  },
  destroyed: (world, state, op, date, atWar) => {
    const found = cityOf(state, op.id);
    if (!found) return state;
    const { id, city } = found, dead = city.people * (1 - GOT_AWAY);
    const next = edit(state, id, (one) => ({ people: one.people - dead, cities: one.cities.filter((each) => each.id !== op.id), log: noted(one, { date, stat: "people", by: -city.people, what: `${city.name} was destroyed` }) }));
    return flee(next, id, city.people - dead, atWar);
  },
  strike: (world, state, op, date, atWar) => {
    const table = tableProvince(op.region), here = figuresOf({ ...world, regions: state }, table.from, date).at.get(op.region), was = state.kept[op.region]?.damage || 0;
    const by = Math.min(100 - was, HITS[op.weapon] * op.hits * Math.max(0.25, Math.min(2.5, Math.sqrt(ORDINARY / table.km2)))), dead = NUCLEAR.has(op.weapon) ? here.people * Math.min(0.9, KILLS * op.hits) : 0;
    const what = `${op.weapon.replace(/^./, (first) => first.toUpperCase())}${op.by ? ` by ${op.by}` : ""}`;
    const next = edit(state, op.region, (one) => ({ damage: was + by, people: one.people - dead, log: noted(one, { date, stat: "damage", by: Math.round(by * 10) / 10, what }) }));
    return flee(next, op.region, (here.people - dead) * (by / 100) * 0.12, atWar);
  },
};

// --- Where his people work ----------------------------------------------------------------------------------------------------
const placeIn = (text, country) => [clean(text), ...clean(text).split(/[,;]/).map(clean)].map((part) => placeNamed(part, country)).find(Boolean) || null;
// How many of his staff are in each province, by where each company is based; one that nobody has said is in the capital.
export const staffBy = (world, country) => {
  const from = fromOf(world, country), real = realCountry(from), by = {}, based = new Map(list(world?.character?.businesses).map((one) => [fold(one?.name), one?.location]));
  if (!real) return by;
  for (const venture of list(world?.ventures?.ventures)) {
    const staff = venture?.stage === "closed" || venture?.aiRun ? 0 : Math.max(0, Number(venture?.staff) || 0);
    if (!staff || fold(landOf(venture, world?.person?.home)) !== fold(country)) continue;
    if (venture.country) { const at = provinceOfBranch(venture); if (at) { by[at] = (by[at] || 0) + staff; continue; } }
    const place = placeIn(based.get(fold(venture.name)) || based.get(fold(venture.owner)), from), id = place?.id || `${from}|${real.capital}`;
    by[id] = (by[id] || 0) + staff;
  }
  return by;
};

// --- Who held what ---------------------------------------------------------------------------------------------------------------
// The areas somebody else holds now than before: [{ area, who }], `who` had it.
const changedHands = (before, after) => {
  const was = before?.regionOwnershipOverrides, now = after?.regionOwnershipOverrides;
  if (!was || !now || was === now) return [];
  return Object.keys(now).filter((area) => was[area] && was[area] !== now[area]).map((area) => ({ area, who: was[area] }));
};
// The world with every area in the hands it was in on an earlier day, for the map to go back to. (Whose each lawfully is stays as now.)
export const worldOn = (world, date) => {
  const { held } = regionsOf(world), owners = { ...world?.regionOwnershipOverrides };
  if (!isGameDate(date) || !held.some(([day]) => compareGameDates(day, date) > 0)) return world;
  for (let at = held.length - 1; at >= 0; at -= 1) if (compareGameDates(held[at][0], date) > 0) owners[held[at][1]] = held[at][2];
  return { ...world, regionOwnershipOverrides: owners };
};

// --- The day --------------------------------------------------------------------------------------------------------------------
// The provinces a war is fought in on a day, and how much damage that does there: a Map of id to so much.
const fightingIn = (world) => {
  const at = new Map(), put = (area, by) => { const id = provinceAt(area); if (id) at.set(id, Math.max(at.get(id) || 0, by)); };
  for (const war of liveWars(world)) if (war.status === "active") {
    for (const area of list(war.zones)) put(area, UNREST_A_DAY);
    for (const area of Object.keys(normalizeFight(war.fight)?.going || {})) put(area, WAR_A_DAY);
  }
  return at;
};
const valuesOf = (figures, id) => Object.fromEntries(REGION_STATS.flatMap((stat) => { const value = stat.of(figures.at.get(id)) ?? (stat.bar ? 0 : null); return Number.isFinite(value) ? [[stat.key, value]] : []; }));
const awake = (world, state) => [...new Set([...followed(world).flatMap((from) => provincesFrom(from).filter((one) => realProvince(one.id)).map((one) => one.id)), ...Object.keys(state.kept)])].sort();
const short = (key, value) => (value === null || value === undefined ? null : key === "people" ? Math.round(value / 1000) * 1000 : key === "out" ? Math.round(value * 10) / 10 : Math.round(value));

// Everything of it one day on. `staff`: how many work for him in each province, as things stand. `ops`: regionOpsOf's of that day.
const countriesAfter = (world, state) => {
  const countries = { ...state.countries };
  for (const { country } of normalizeSums(world.countrySums)) {
    const from = fromOf(world, country), sums = world.countrySums.find((entry) => entry.country === country);
    if (from) countries[from] = { made: madeAfter(countries[from]?.made ?? madeBy(world, from, state.on), sums.now.growth, from) };
  }
  return countries;
};
const nextDay = (state, countries, atWar, staff) => {
  let next = { ...state, countries, kept: { ...state.kept }, [OWN]: true };
  for (const id of new Set([...Object.keys(state.kept), ...atWar.keys(), ...Object.keys(staff)])) {
    const one = next.kept[id] || NOTHING, change = {};
    // What passes, passes.
    for (const [kind, half] of [["fade", () => FADES], ["scar", (key) => (key === "happy" ? HAPPY_HEALS : HEALS)]]) for (const [key, n] of Object.entries(one[kind])) {
      const now = Math.abs(n) < 0.005 ? 0 : left(n, half(key));
      change[key] = tidy((change[key] ?? one[key]) - n + now); change[kind] = { ...(change[kind] || one[kind]), [key]: now };
    }
    const wanted = staff[id] || 0;
    if (one.staff || wanted) change.staff = Math.abs(wanted - one.staff) < 0.5 ? wanted : one.staff + (wanted - one.staff) / HIRES;
    change.damage = atWar.has(id) ? Math.max(one.damage, Math.min(WAR_MOST, one.damage + atWar.get(id))) : Math.max(0, one.damage - REBUILT / MONTH);
    // (One of which nothing passes is left as it is.)
    if (!next.kept[id] || Object.keys(change).some((key) => !Object.is(change[key], one[key]))) next = edit(next, id, () => change);
    if (atWar.has(id)) {
      const gone = Object.values(one.away).reduce((sum, n) => sum + n, 0), all = (tableProvince(id).people || 0) * FLEE_MOST - gone;
      next = flee(next, id, (Math.max(0, all) * FLEE) / MONTH, atWar);
    } else if (change.damage < HOME_AT && Object.keys(one.away).length) {
      const back = Object.fromEntries(Object.entries(one.away).map(([other, n]) => [other, n < 20 ? n : (n * HOME) / MONTH])), all = Object.values(back).reduce((sum, n) => sum + n, 0);
      next = edit(between(next, id, back, -all), id, (each) => ({ away: Object.fromEntries(Object.entries(each.away).map(([other, n]) => [other, n - back[other]]).filter(([, n]) => n > 0.5)) }));
    }
  }
  const { [OWN]: _own, ...done } = next;
  return done;
};
// How a vote settled that day went in each province, and what it leaves behind.
// `before`: those of a game from before its provinces were followed, by how much of it has healed since.
const settledOn = (world, state, date, { before = false } = {}) => {
  let next = state;
  for (const vote of list(world?.votes)) {
    if (!vote?.result || next.votes[vote.id] || (before ? compareGameDates(vote.result.date, date) > 0 : vote.result.date !== date)) continue;
    const heals = before ? 0.5 ** ((diffGameDays(vote.result.date, date) || 0) / HAPPY_HEALS) : 1;
    for (const from of followed(world)) {
      const here = voteByProvince(world, { ...vote, sides: Object.keys(vote.result.shares).map((name) => ({ name })), pushes: list(vote.pushes) }, from);
      if (!here || here.only) continue;
      next = { ...next, votes: { ...next.votes, [vote.id]: Object.fromEntries([...here.at].map(([id, shares]) => [id, Object.fromEntries(shares.map(({ name, share }) => [name, Math.round(share * 10) / 10]))])) } };
      for (const [id, shares] of here.at) {
        const won = shares.find((side) => side.name === vote.result.side)?.share ?? 0, best = Math.max(...shares.map((side) => side.share)), by = -Math.min(LOST_MOST, (best - won) * LOST) * heals;
        if (by < -0.05) next = edit(next, id, (one) => ({ happy: one.happy + by, scar: { ...one.scar, happy: (one.scar.happy || 0) + by }, log: noted(one, { date, stat: "happy", by: Math.round(by * 10) / 10, what: `${list(vote.race?.sides).find((side) => side.name === vote.result.side)?.short || vote.result.side} won, and most here voted the other way` }) }));
      }
    }
  }
  return next;
};
// (A copy, as what is read of a state is kept for as long as it is the same one: none is ever changed in place.)
const asKept = (raw) => ({ ...raw, countries: { ...raw.countries }, kept: { ...raw.kept }, votes: { ...raw.votes }, held: [...raw.held] });
// The step of the loop (countryDays.js), after the wars, the country's numbers and the votes.
export const regionsDay = (state, { date, from, given, before = state.world, dayCache }) => {
  const { world } = state;
  if (!mapKnown(world) || !clean(world?.person?.home)) return state;
  const atWar = fightingIn(world), ops = list(given?.regions), pushes = ops.filter((op) => op.region && op.stat), done = ops.filter((op) => DID[op.do]);
  // (Nobody's provinces are followed and nothing has touched any: a world played for another country, with no war.)
  if (!world.regions && !followed(world).length && !atWar.size && !ops.length) return state;
  const prior = regionsOf(world);
  const staff = staffBy(world, world.person.home), counted = given?.staff?.at(-1), sum = Object.values(staff).reduce((total, n) => total + n, 0);
  // (How many work for him that day, where the books of the period said so: spread as they are now.)
  if (counted && sum) for (const id of Object.keys(staff)) staff[id] = (staff[id] * Math.max(0, Number(counted.staff) || 0)) / sum;
  // On an ordinary single day only these inputs reach nextDay and the
  // daily rounding below. Compare the full previous record and preserve
  // the order of the fighting areas (people can flee to a neighbour).
  // Anything else that writes a province always takes the full path.
  if (dayCache?.regions && prior.on && date !== from && !date.endsWith("-01")
    && !ops.length && before?.regionOwnershipOverrides === world.regionOwnershipOverrides
    && !list(world.votes).some((vote) => vote?.result?.date === date)
    && addGameDays(prior.on, 1) === date) {
    const countries = countriesAfter(world, prior);
    const inputs = { countries, staff, fighting: [...atWar], prior };
    const cached = dayCache.regions.get(date);
    if (cached && sameThrough(cached.inputs, inputs)) return { ...state, world: { ...world, regions: cached.regions } };
    const regions = normalizeRegions({ ...nextDay(prior, countries, atWar, staff), on: date });
    dayCache.regions.set(date, { inputs, regions });
    return { ...state, world: { ...world, regions } };
  }
  let next = asKept(prior);
  if (!next.on) {
    const countries = normalizeSums(world.countrySums).map((entry) => fromOf(world, entry.country)).filter(Boolean);
    next = { ...next, on: date, countries: Object.fromEntries(countries.map((own) => [own, { made: madeBy(world, own, date) }])) };
    next = settledOn(world, next, date, { before: true });
  } else for (let at = next.on; compareGameDates(date, at) > 0;) { at = addGameDays(at, 1); next = { ...nextDay(next, countriesAfter(world, next), atWar, staff), on: at }; }
  const lost = [...changedHands(before, world), ...ops.filter((op) => op.do === "held")].map(({ area, who }) => [date, area, who]);
  if (lost.length) next = { ...next, held: [...next.held, ...lost].slice(-HELD_MOST) };
  for (const op of done) next = DID[op.do](world, next, op, date, atWar);
  for (const push of pushes) next = pushed(world, next, push, date);
  next = settledOn(world, next, date);
  const seen = () => { const known = new Map(), at = { ...world, regions: next }; return (id) => { const own = tableProvince(id).from; if (!known.has(own)) known.set(own, figuresOf(at, own, date)); return valuesOf(known.get(own), id); }; };
  if (date.endsWith("-01")) {
    const now = seen();
    for (const id of awake(world, next)) {
      const values = now(id);
      next = edit(next, id, (one) => ({ line: lined(one.line, date, values) }));
    }
  }
  if (date === from) {
    const now = seen(), holders = new Map(provincesOf(world).map((one) => [one.id, one.holder])), was = Object.fromEntries(awake(world, next).map((id) => [id, { ...Object.fromEntries(Object.entries(now(id)).map(([key, value]) => [key, Math.round(value * 100) / 100])), holder: holders.get(id) }]));
    next = { ...next, was };
  }
  const saved = normalizeRegions(next);
  return { ...state, world: { ...world, regions: saved } };
};
const months = (day, n) => { const [year, month] = day.split("-").map(Number), at = year * 12 + (month - 1) + n; return `${String(Math.floor(at / 12)).padStart(4, "0")}-${String((at % 12) + 1).padStart(2, "0")}-01`; };
const lined = (line, date, values) => {
  const keys = REGION_STATS.filter((stat) => stat.card && !stat.bar).map((stat) => stat.key), had = line.on ? Math.max(...keys.map((key) => line[key]?.length || 0)) : 0;
  // (The day a skip begins on is the one the last ended on.)
  if (had && compareGameDates(months(line.on, had - 1), date) >= 0) return line;
  const cut = Math.max(0, had + 1 - LINE_MOST);
  return { on: line.on ? months(line.on, cut) : date, ...Object.fromEntries(keys.map((key) => [key, [...(line[key] || []), short(key, values[key])].slice(cut)]).filter(([, points]) => points.some((value) => value !== null))) };
};

// --- From the chat ---------------------------------------------------------------------------------------------------------------
// Pushes his chat made, on the day it is.
export const withRegionPushes = (world, pushes, date) => {
  if (!list(pushes).length || !mapKnown(world) || !isGameDate(date)) return world;
  return regionsDay({ world }, { date, from: "", given: { regions: list(pushes) } }).world;
};
// What a change to them moved, for its undo (recordChanges.js): each province as it was, null for one with nothing kept then.
export const regionsMoved = (before, after) => {
  const was = regionsOf({ regions: before }).kept, now = regionsOf({ regions: after }).kept;
  return Object.fromEntries([...new Set([...Object.keys(was), ...Object.keys(now)])].filter((id) => JSON.stringify(was[id]) !== JSON.stringify(now[id])).map((id) => [id, was[id] || null]));
};
export const withRegionsBack = (now, moved) => {
  const state = regionsOf({ regions: now }), kept = { ...state.kept };
  for (const [id, one] of Object.entries(moved || {})) if (one) kept[id] = one; else delete kept[id];
  return normalizeRegions({ ...state, kept });
};

// --- For those who follow him (his/faith.js) ----------------------------------------------------------------------------------
// How far a province was on the losing side of the last vote that was counted there, in points; 0 for one that won or never voted.
export const leanOf = (world, id) => {
  const { votes } = regionsOf(world), over = list(world?.votes).filter((vote) => vote?.result && votes[vote.id]?.[id]).sort((a, b) => compareGameDates(a.result.date, b.result.date)).at(-1);
  if (!over) return 0;
  const shares = votes[over.id][id];
  return Math.max(0, Math.max(...Object.values(shares)) - (shares[over.result.side] || 0));
};
export const faithMap = (world, date) => {
  const known = new Map(), one = (id) => {
    const table = tableProvince(id);
    if (!table) return undefined;
    if (!known.has(table.from)) known.set(table.from, figuresOf(world, table.from, date));
    return { people: known.get(table.from).at.get(id).people, lean: leanOf(world, id), near: table.near };
  };
  return { provinces: { get: one, has: (id) => Boolean(tableProvince(id)) }, find: (name) => placeIn(name, "")?.id || "" };
};

