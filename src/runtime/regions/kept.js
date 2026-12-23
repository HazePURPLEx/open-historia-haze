/*! Open Historia — what is kept of a province © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// world.regions: only of provinces something has happened to, and how far each has moved from where its country would have it.
//
//   on         the day it was all worked out to
//   countries  { "<country it began in>": { made } }: how far its economy has come since January 2016 (1 is where it was)
//   kept       { "<province id>": { people, out, made, happy, damage, away, cities, log, line } }
//     people   people come or gone, beside the country's own growth
//     out, made, happy   points out of work, % made, points of how happy they are with whoever governs; `scar` the part of each that heals
//     damage   0 to 100
//     away     who fled it, and will come home
//     cities   [{ id, name, people, on, lng, lat }] built there since the game began
//     log      [{ date, stat, by, what }], the last of them
//     line     { "<stat>": [[date, value], …] } on the 1st of each month, for the small line on its card
//   was        what the last time skip began from: { "<province id>": { "<stat>": value, holder } }
//   votes      { "<vote id>": { "<province id>": { "<side>": share } } }: how each province voted
//
// Pure.
import { isGameDate } from "../gameDates.js";
import { tableProvince } from "./provinces.js";

export const LOG_MOST = 12, LINE_MOST = 34;
const record = (value) => (value && typeof value === "object" && !Array.isArray(value) ? value : {});
const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const num = (value, least = -1e10, most = 1e10) => (typeof value === "number" && Number.isFinite(value) ? Math.max(least, Math.min(most, value)) : 0);
const some = (row) => Object.fromEntries(Object.entries(row).filter(([, value]) => (typeof value === "number" ? value !== 0 : Array.isArray(value) ? value.length : value && Object.keys(value).length)));

export const NOTHING = Object.freeze({ people: 0, out: 0, made: 0, happy: 0, damage: 0, away: 0, scar: Object.freeze({}), cities: Object.freeze([]), log: Object.freeze([]), line: Object.freeze({}) });
const numbers = (raw, keys, least, most) => Object.fromEntries(keys.map((key) => [key, num(raw?.[key], least, most)]).filter(([, value]) => value !== 0));
const keptFrom = (raw) => ({
  ...NOTHING, ...numbers(raw, ["people"]), ...numbers(raw, ["out", "happy"], -100, 100), ...numbers(raw, ["made"], -95, 900), ...numbers(raw, ["damage"], 0, 100), ...numbers(raw, ["away"], 0),
  scar: numbers(raw?.scar, ["out", "made", "happy"], -100, 100),
  cities: list(raw?.cities).filter((city) => clean(city?.name) && isGameDate(city.on)).map((city) => ({ id: clean(city.id), name: clean(city.name), people: num(city.people, 0), on: city.on, lng: num(city.lng, -180, 180), lat: num(city.lat, -90, 90) })),
  log: list(raw?.log).filter((row) => isGameDate(row?.date) && clean(row.stat)).map((row) => ({ date: row.date, stat: clean(row.stat), by: num(row.by), what: clean(row.what) })).slice(-LOG_MOST),
  line: Object.fromEntries(Object.entries(record(raw?.line)).map(([stat, points]) => [stat, list(points).filter((point) => isGameDate(point?.[0]) && Number.isFinite(point[1])).map(([date, value]) => [date, value]).slice(-LINE_MOST)]).filter(([, points]) => points.length)),
});
const EMPTY = Object.freeze({ on: "", countries: Object.freeze({}), kept: Object.freeze({}), was: Object.freeze({}), votes: Object.freeze({}) });
const read = new WeakMap();
export const regionsOf = (world) => {
  const raw = world?.regions;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return EMPTY;
  if (!read.has(raw)) read.set(raw, {
    on: isGameDate(raw.on) ? raw.on : "",
    countries: Object.fromEntries(Object.entries(record(raw.countries)).filter(([, one]) => num(one?.made, 0) > 0).map(([from, one]) => [from, { made: num(one.made, 0.01, 1e4) }])),
    kept: Object.fromEntries(Object.entries(record(raw.kept)).filter(([id]) => tableProvince(id)).map(([id, one]) => [id, keptFrom(one)])),
    was: record(raw.was), votes: record(raw.votes),
  });
  return read.get(raw);
};
export const keptOf = (world, id) => regionsOf(world).kept[id] || NOTHING;
// As it is saved: nothing that is nothing. undefined for a world with none of it, so that one saves as it did before.
export const normalizeRegions = (raw) => {
  const { on, countries, kept, was, votes } = regionsOf({ regions: raw });
  const lean = Object.fromEntries(Object.entries(kept).map(([id, one]) => [id, some(one)]).filter(([, one]) => Object.keys(one).length));
  return on ? { on, ...some({ countries, kept: lean, was, votes }) } : undefined;
};
