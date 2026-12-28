/*! Open Historia — a save from before a country had its real regions © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Land is held area by area, so nothing anybody holds moves when a country is cut into other regions. What a save has kept of a region by its
// name (what happened there, who fled where, how it voted, who follows a movement) is shared out here over the regions that land is in now, by
// how many of its people live in each. An old region is told by its name alone: no new one has the name of another land's (oldRegions.js). Pure.
import { OLD_REGIONS } from "./oldRegions.js";
import { citiesIn, tableProvince } from "./provinces.js";

let old = null;
const parts = (id) => {
  old ??= new Map(OLD_REGIONS.split(";").filter(Boolean).map((row) => { const [was, ...rest] = row.split("~"), country = was.slice(0, was.indexOf("|")); return [was, rest.map((one) => { const at = one.lastIndexOf(":"); return [`${country}|${one.slice(0, at)}`, Number(one.slice(at + 1))]; })]; }));
  return old.get(id) || null;
};
const isOld = (id) => !tableProvince(id) && parts(id) !== null;
// The region most of an old one is in now; any other as it is.
export const regionNow = (id) => (isOld(id) ? parts(id)[0][0] : id);

// { "<region>": how many }: the same people, where they are now. The very same record where there is nothing old in it.
export const countsNow = (by) => {
  if (!by || !Object.keys(by).some(isOld)) return by;
  const next = {}, add = (id, n) => { next[id] = (next[id] || 0) + n; };
  for (const [id, n] of Object.entries(by)) {
    if (!isOld(id)) { add(id, n); continue; }
    const all = parts(id).reduce((sum, [, people]) => sum + people, 0);
    for (const [to, people] of parts(id)) add(to, (n * people) / all);
  }
  return next;
};
const numbers = (row) => Object.entries(row || {}).filter(([, value]) => typeof value === "number" && Number.isFinite(value));
// A region's figures, { "<region>": { "<figure>": n } }, where each is a measure and not a count: in a new region, what the old ones had there, each
// by how much of its people it brings; `whole`: the old ones there are all there is (a vote), and where they are not the rest had 0 (a change).
const measuresNow = (by, whole) => {
  if (!by || !Object.keys(by).some(isOld)) return by;
  const next = {}, brought = new Map();
  for (const [id, row] of Object.entries(by)) {
    if (!isOld(id)) { next[id] = row; continue; }
    for (const [to, people] of parts(id)) { if (!brought.has(to)) brought.set(to, []); brought.get(to).push([row, people]); }
  }
  for (const [to, rows] of brought) {
    const all = whole ? rows.reduce((sum, [, people]) => sum + people, 0) : Math.max(tableProvince(to).people / 1000, rows.reduce((sum, [, people]) => sum + people, 0)), mix = {};
    for (const [row, people] of rows) for (const [key, value] of numbers(row)) mix[key] = (mix[key] || 0) + (value * people) / all;
    next[to] = { ...Object.fromEntries(Object.entries(rows.sort((a, b) => b[1] - a[1])[0][0] || {}).filter(([, value]) => typeof value !== "number")), ...mix };
  }
  return next;
};
// A city he built stands where it stands: in the region of the old one's whose towns are nearest to it.
const cityHome = (id, city) => {
  const far = (to) => Math.min(...citiesIn(to).map(({ lng, lat }) => Math.hypot((lng - city.lng) * Math.cos((lat * Math.PI) / 180), lat - city.lat)), 1e6);
  return parts(id).map(([to]) => [to, far(to)]).sort((a, b) => a[1] - b[1])[0][0];
};
const COUNTS = ["people", "staff"], MEASURES = ["out", "made", "happy", "damage"], WITHIN = ["fade", "scar", "alone"];
const keptNow = (kept) => {
  if (!kept || !Object.keys(kept).some(isOld)) return kept && Object.fromEntries(Object.entries(kept).map(([id, one]) => [id, placesIn(one)]));
  const next = Object.fromEntries(Object.entries(kept).filter(([id]) => !isOld(id)).map(([id, one]) => [id, placesIn(one)])), was = Object.entries(kept).filter(([id]) => isOld(id));
  const of = (key) => countsNow(Object.fromEntries(was.map(([id, one]) => [id, Number(one?.[key]) || 0])));
  const counts = COUNTS.map((key) => [key, of(key)]), measures = measuresNow(Object.fromEntries(was.map(([id, one]) => [id, Object.fromEntries(MEASURES.map((key) => [key, Number(one?.[key]) || 0]))])), false);
  const within = WITHIN.map((kind) => [kind, measuresNow(Object.fromEntries(was.map(([id, one]) => [id, one?.[kind] || {}])), false)]);
  const put = (to) => (next[to] ??= {});
  for (const [key, by] of counts) for (const [to, n] of Object.entries(by)) put(to)[key] = n;
  for (const [to, row] of Object.entries(measures)) Object.assign(put(to), row);
  for (const [kind, by] of within) for (const [to, row] of Object.entries(by)) put(to)[kind] = row;
  for (const [id, one] of was) {
    const all = parts(id).reduce((sum, [, people]) => sum + people, 0), away = countsNow(one?.away || {});
    // (Those who fled are away from each part of it, by its people; none of them fled to where they came from.)
    for (const [to, people] of parts(id)) for (const [other, n] of Object.entries(away)) if (other !== to) put(to).away = { ...put(to).away, [other]: (put(to).away?.[other] || 0) + (n * people) / all };
    for (const city of one?.cities || []) { const to = put(cityHome(id, city)); to.cities = [...(to.cities || []), { ...city, took: countsNow(city.took) }]; }
    if (one?.log?.length) { const to = put(parts(id)[0][0]); to.log = [...(to.log || []), ...one.log].sort((a, b) => (String(a.date) < String(b.date) ? -1 : 1)); }
    // (`line`, the small graph of its card, is of a region that is no more: it begins again.)
  }
  return next;
};
// (The very same where there is nothing old in it, so that what has been read of it stays read: settledOnce.js.)
const placesIn = (one) => {
  if (!one || (!one.away && !one.cities)) return one;
  const away = countsNow(one.away), cities = one.cities?.map((city) => { const took = city?.took && countsNow(city.took); return took && took !== city.took ? { ...city, took } : city; });
  return away === one.away && !cities?.some((city, at) => city !== one.cities[at]) ? one : { ...one, ...(one.away ? { away } : {}), ...(one.cities ? { cities } : {}) };
};

// world.regions as a save has it (kept.js), with everything in it where it is now.
export const regionsNow = (raw) => {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return raw;
  const plain = (value) => (value && typeof value === "object" && !Array.isArray(value) ? value : null);
  return {
    ...raw, ...(plain(raw.kept) ? { kept: keptNow(raw.kept) } : {}), ...(plain(raw.was) ? { was: measuresNow(raw.was, true) } : {}),
    ...(plain(raw.votes) ? { votes: Object.fromEntries(Object.entries(raw.votes).map(([vote, by]) => [vote, plain(by) ? measuresNow(by, true) : by])) } : {}),
  };
};
