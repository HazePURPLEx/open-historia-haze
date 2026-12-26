/*! Open Historia — what is kept of a province © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// world.regions: only of provinces something has happened to, and how far each has moved from where its country would have it.
//
//   on         the day it was all worked out to
//   countries  { "<country it began in>": { made } }: how far its economy has come since January 2016 (1 is where it was)
//   kept       { "<province id>": { people, out, made, happy, damage, staff, away, cities, log, line } }
//     people   people come or gone, beside the country's own growth
//     out, made, happy   points out of work, % made, points of how happy they are with whoever governs. `fade` and `scar` are the
//              part of each that passes: the news in weeks, a shock in months; `alone` the part the country's own number has not in it
//     damage   0 to 100
//     staff    how many work for him there, as far as it has come in
//     away     { "<province id>": n }: who fled it, and where to; they come home
//     cities   [{ id, name, people, on, lng, lat, took }] built there since the game began, `took` who came from where
//     log      [{ date, stat, by, what }], the last of them
//     line     { on, "<stat>": [value, …] }: each on the 1st of a month from `on`, for the small line on its card
//   was        what the last time skip began from: { "<province id>": { "<stat>": value, holder } }
//   held       [[date, area, who]]: every area that changed hands since the game began, and who had it until that day, the last first to go
//   votes      { "<vote id>": { "<province id>": { "<side>": share } } }: how each province voted
//
// Pure.
import { isGameDate } from "../gameDates.js";
import { regionsNow } from "./moved.js";
import { tableProvince } from "./provinces.js";

export const LOG_MOST = 12, LINE_MOST = 36, HELD_MOST = 1500;
const record = (value) => (value && typeof value === "object" && !Array.isArray(value) ? value : {});
const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const num = (value, least = -1e10, most = 1e10) => (typeof value === "number" && Number.isFinite(value) ? Math.max(least, Math.min(most, value)) : 0);
const some = (row) => Object.fromEntries(Object.entries(row).filter(([, value]) => (typeof value === "number" ? value !== 0 : Array.isArray(value) ? value.length : value && Object.keys(value).length)));

const MOVES = ["out", "made", "happy"], PASSING = ["fade", "scar", "alone"];
export const NOTHING = Object.freeze({ people: 0, out: 0, made: 0, happy: 0, damage: 0, staff: 0, fade: Object.freeze({}), scar: Object.freeze({}), alone: Object.freeze({}), away: Object.freeze({}), cities: Object.freeze([]), log: Object.freeze([]), line: Object.freeze({}) });
const LEAST = { people: [-1e10, 1e10], out: [-100, 100], made: [-95, 900], happy: [-100, 100], damage: [0, 100], staff: [0, 1e9] };
const counts = (raw) => Object.fromEntries(Object.entries(record(raw)).filter(([id, n]) => tableProvince(id) && num(n)).map(([id, n]) => [id, num(n)]));
const lineFrom = (raw) => (isGameDate(raw?.on) ? { on: raw.on, ...Object.fromEntries(Object.entries(record(raw)).filter(([key, points]) => key !== "on" && Array.isArray(points)).map(([key, points]) => [key, points.map((n) => (Number.isFinite(n) ? n : null)).slice(-LINE_MOST)])) } : {});
const keptFrom = (raw) => ({
  ...NOTHING, ...Object.fromEntries(Object.entries(LEAST).map(([key, [least, most]]) => [key, num(raw?.[key], least, most)])),
  ...Object.fromEntries(PASSING.map((kind) => [kind, Object.fromEntries(MOVES.map((key) => [key, num(raw?.[kind]?.[key], ...LEAST[key])]).filter(([, value]) => value))])),
  away: counts(raw?.away),
  cities: list(raw?.cities).filter((city) => clean(city?.name) && isGameDate(city.on)).map((city) => ({ id: clean(city.id), name: clean(city.name), people: num(city.people, 0), on: city.on, lng: num(city.lng, -180, 180), lat: num(city.lat, -90, 90), took: counts(city.took) })),
  log: list(raw?.log).filter((row) => isGameDate(row?.date) && clean(row.stat)).map((row) => ({ date: row.date, stat: clean(row.stat), by: num(row.by), what: clean(row.what) })).slice(-LOG_MOST),
  line: lineFrom(raw?.line),
});
const EMPTY = Object.freeze({ on: "", countries: Object.freeze({}), kept: Object.freeze({}), was: Object.freeze({}), votes: Object.freeze({}), held: Object.freeze([]) });
const read = new WeakMap();
export const regionsOf = (world) => {
  const saved = world?.regions;
  if (!saved || typeof saved !== "object" || Array.isArray(saved)) return EMPTY;
  // (One from before a country had its real regions: what it has of the old ones is where that land is now.)
  const raw = read.has(saved) ? null : regionsNow(saved);
  if (raw) read.set(saved, {
    on: isGameDate(raw.on) ? raw.on : "",
    countries: Object.fromEntries(Object.entries(record(raw.countries)).filter(([, one]) => num(one?.made, 0) > 0).map(([from, one]) => [from, { made: num(one.made, 0.0001, 1e4) }])),
    kept: Object.fromEntries(Object.entries(record(raw.kept)).filter(([id]) => tableProvince(id)).map(([id, one]) => [id, keptFrom(one)])),
    was: record(raw.was), votes: record(raw.votes), held: list(raw.held).filter((row) => Array.isArray(row) && isGameDate(row[0]) && clean(row[1])).slice(-HELD_MOST),
  });
  return read.get(saved);
};
const at = (n, places) => { const by = 10 ** places; return Math.round(n * by) / by; };
const each = (row, places) => Object.fromEntries(Object.entries(row).map(([key, n]) => [key, at(n, places)]).filter(([, n]) => n));
const cut = (one) => ({
  ...one, people: at(one.people, 2), staff: at(one.staff, 2), out: at(one.out, 6), made: at(one.made, 6), happy: at(one.happy, 6), damage: at(one.damage, 6),
  ...Object.fromEntries(PASSING.map((kind) => [kind, each(one[kind], 6)])), away: each(one.away, 2), cities: one.cities.map((city) => ({ ...city, took: each(city.took, 2) })),
});
export const keptOf = (world, id) => regionsOf(world).kept[id] || NOTHING;
// As it is saved: nothing that is nothing. undefined for a world with none of it, so that one saves as it did before.
export const normalizeRegions = (raw) => {
  const { on, countries, kept, was, votes, held } = regionsOf({ regions: raw });
  // (To the hundredth of a person and the millionth of a point: a day loses nothing by it, and a save is half the size.)
  const lean = Object.fromEntries(Object.entries(kept).map(([id, one]) => [id, some(cut(one))]).filter(([, one]) => Object.keys(one).length));
  return on ? { on, ...some({ countries, kept: lean, was, votes, held }) } : undefined;
};
