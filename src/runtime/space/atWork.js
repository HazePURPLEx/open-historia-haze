/*! Open Historia — what he has in space, as it is kept, and what it does for him on Earth © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Currently we have satellites, Mars and Moon, they are barely used" (HazePURPLEx, 2026-12-24). `world.hisSpace` is what he has put up there
// himself, by a press on the Space screen (Game/Space/). What the story builds for him stays where it always was, a structure on the map
// (`world.markers`, markerFamily.js), and is his here too, by its owner's name and its kind.
//
//   site      where his rockets leave from: { name, lng, lat, own }
//   craft     [{ id, name, kind, job, count, from, engine, to, left, due, people, back: { left, due } }]
//               kind   "satellites" (that many, one job), "probe", "crew"
//               left, due   the day it goes up (which may be ahead: it waits for the planets to line up) and the day it is there
//   bases     [{ id, name, place, site, land, left, since, people, engine, adds: [{ what, count, left, on }], marker, closed }]
//               adds   what was sent after it: a part (PARTS) or "people"; `marker`: one the story built, which he runs; `colony`,
//               `handed`: the colony it has grown into, and from which day (age/carry.js): from then on all it is and does is the colony's
//   jobs      { <a story satellite's id>: { job, since } }
//   business  { since }: others' things on his rockets          on   the last day it was all worked out to
//   age       the space age: his tree, ships, colonies and all that comes after (age/record.js). Not there while there is none of it
//
// Where everything is on a day is worked out from those dates each time, and never kept: so it is the same however the time is cut.
// Nothing of it is told to the AI. Pure.
import { quickerAt } from "../nature/asked.js";
import { isGameDate } from "../gameDates.js";
import { isSpaceStation, spaceBodyOf } from "../markerFamily.js";
import { JOBS, PARTS, PLACES } from "./places.js";
import { ENGINES } from "./orbits.js";
import { normalizeAge } from "./age/record.js";
import { standsOn } from "./age/plots.js";
import { GOODS } from "./age/spots.js";

const list = (value) => (Array.isArray(value) ? value : []);
export const clean = (value, most = 80) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
// (The same few hundred names over and over, for every country of every day of a skip: each is folded once.)
const folded = new Map();
export const fold = (value) => {
  if (typeof value !== "string") return clean(value, 200).toLowerCase();
  let said = folded.get(value);
  if (said === undefined) { if (folded.size > 5000) folded.clear(); folded.set(value, (said = clean(value, 200).toLowerCase())); }
  return said;
};
const day = (value) => (isGameDate(value) ? value : "");
const whole = (value, most) => Math.max(0, Math.min(most, Math.floor(Number(value)) || 0));
const spot = (raw) => (raw && Number.isFinite(Number(raw.lng)) && Number.isFinite(Number(raw.lat)) && raw.lng !== null && raw.lat !== null ? { name: clean(raw.name), lng: Math.round(Number(raw.lng) * 1e4) / 1e4, lat: Math.round(Number(raw.lat) * 1e4) / 1e4, ...(raw.own ? { own: true } : {}) } : null);
export const CRAFT_MOST = 400;

const craftOf = (raw) => {
  const id = clean(raw?.id), name = clean(raw?.name), kind = ["satellites", "probe", "crew"].includes(raw?.kind) ? raw.kind : "", left = day(raw?.left), due = day(raw?.due), to = PLACES[raw?.to] ? raw.to : "";
  if (!id || !name || !kind || !left || !due || !to) return null;
  const back = day(raw.back?.left) && day(raw.back?.due) ? { left: raw.back.left, due: raw.back.due, engine: ENGINES[raw.back.engine] ? raw.back.engine : "rocket" } : null;
  return { id, name, kind, ...(kind === "satellites" ? { job: JOBS[raw.job] ? raw.job : "internet", count: Math.max(1, whole(raw.count, 1000)) } : {}), to, engine: ENGINES[raw.engine] ? raw.engine : "rocket", from: spot(raw.from), left, due, ...(whole(raw.people, 1000) ? { people: whole(raw.people, 1000) } : {}), ...(raw.all && kind !== "satellites" ? { all: true } : {}), ...(back ? { back } : {}) };
};
const addOf = (raw) => (PARTS[raw?.what] || raw?.what === "people") && day(raw.on) ? { what: raw.what, count: Math.max(1, whole(raw.count, 1e5)), left: day(raw.left) || raw.on, on: raw.on } : null;
const baseOf = (raw) => {
  const id = clean(raw?.id), name = clean(raw?.name), since = day(raw?.since);
  if (!id || !name || !since || !PLACES[raw?.place]) return null;
  return { id, name, place: raw.place, site: clean(raw.site) || PLACES[raw.place].lands, left: day(raw.left) || since, since, people: whole(raw.people, 1e6), engine: ENGINES[raw.engine] ? raw.engine : "rocket", adds: list(raw.adds).map(addOf).filter(Boolean), ...(raw.all ? { all: true } : {}), ...(spot(raw.from) ? { from: spot(raw.from) } : {}), ...(clean(raw.marker) ? { marker: clean(raw.marker) } : {}), ...(day(raw.closed) ? { closed: raw.closed } : {}), ...(GOODS[raw.good] ? { good: raw.good } : {}), ...(clean(raw.land) ? { land: clean(raw.land) } : {}), ...(clean(raw.colony) && day(raw.handed) ? { colony: clean(raw.colony), handed: raw.handed } : {}) };
};
const unique = (rows) => { const seen = new Set(); return rows.filter((one) => one && !seen.has(one.id) && seen.add(one.id)); };
const seen = new WeakMap();
export const normalizeSpace = (raw) => {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return { site: null, craft: [], bases: [], jobs: {}, business: null, on: "" };
  if (!seen.has(raw)) { const age = normalizeAge(raw.age); seen.set(raw, { site: spot(raw.site), craft: unique(list(raw.craft).map(craftOf)).slice(-CRAFT_MOST), bases: unique(list(raw.bases).map(baseOf)).slice(0, 60), jobs: Object.fromEntries(Object.entries(raw.jobs && typeof raw.jobs === "object" ? raw.jobs : {}).filter(([id, one]) => clean(id) && JOBS[one?.job]).map(([id, one]) => [id, { job: one.job, since: day(one.since) }])), business: day(raw.business?.since) ? { since: raw.business.since } : null, on: day(raw.on), ...(Number.isFinite(raw.purse) && raw.purse >= 0 ? { purse: raw.purse } : {}), ...(age ? { age } : {}) }); }
  return seen.get(raw);
};
// The record with its space age changed (or gone: null), as read already: the ships and bases beside it are not read over again.
export const spaceWithAge = (raw, change) => { const { age: _was, ...space } = normalizeSpace(raw), made = { ...space, ...(change ? { age: change } : {}) }; seen.set(made, made); return made; };
export const hasSpace = (world) => { const { craft, bases, jobs, business, age } = normalizeSpace(world?.hisSpace); return Boolean(craft.length || bases.length || Object.keys(jobs).length || business || age); };

// --- What the story put up for him -----------------------------------------------------------------------------------------------------
const UP = new Set(["", "active", "damaged"]);
// His structures in space on the map: [{ marker, place, station }].
export const storySpace = (world, player) => (fold(player) ? list(world?.markers).flatMap((marker) => {
  const body = fold(marker?.ownerCode) === fold(player) && UP.has(fold(marker?.status)) ? spaceBodyOf(marker) : "";
  return body && clean(marker?.name) ? [{ marker, place: body, station: isSpaceStation(marker) }] : [];
}) : []);
const markerUp = (world, id) => list(world?.markers).some((marker) => (clean(marker?.id) || clean(marker?.name)) === id && UP.has(fold(marker?.status)));

// --- Counted -------------------------------------------------------------------------------------------------------------------------
const by = (date, on) => !date || !on || on <= date; // (dates of one length compare as they are written: a game's are all YYYY-MM-DD)
// How many of his satellites do each job on a day: { internet, watch, phones, weather }.
export const satellitesOn = (world, date = "") => {
  const { craft, jobs, on } = normalizeSpace(world?.hisSpace), now = date || on, all = Object.fromEntries(Object.keys(JOBS).map((job) => [job, 0]));
  for (const one of craft) if (one.kind === "satellites" && by(now, one.due)) all[one.job] += one.count;
  for (const [id, one] of Object.entries(jobs)) if (by(now, one.since) && markerUp(world, id)) all[one.job] += 1;
  return all;
};
// What a base is on a day: { people, parts: { homes: 2, farm: 1 … }, room }, or null where it isn't there yet, or is shut.
export const baseOn = (base, date) => {
  if (!by(date, base.since) || (base.closed && by(date, base.closed))) return null;
  const come = base.adds.filter((one) => by(date, one.on)), parts = {};
  for (const one of come) if (one.what !== "people") parts[one.what] = (parts[one.what] || 0) + one.count;
  return { people: base.people + come.filter((one) => one.what === "people").reduce((sum, one) => sum + one.count, 0), parts, room: ROOM_AT_FIRST + (parts.homes || 0) * 10 };
};
export const ROOM_AT_FIRST = 6;
// Whether what a base earns, costs and does is its colony's by a day, and no longer counted here.
export const handedOver = (base, date) => Boolean(base?.colony) && by(date, base.handed);

// --- What it does for him on Earth (techAtWork.js) -----------------------------------------------------------------------------------------
// EVERY SIZE HERE IS A FIRST GUESS. A satellite each time does a little less than the one before it, up to `most`.
const upTo = (most, half, count) => (most * count) / (count + half);
const BETTER = 1.5;
export const MOST = Object.freeze({ growth: 0.25, costs: 0.08, soldiers: 0.25, learning: 0.2 });
export const spaceAtWork = (world, date = "", { better = false } = {}) => {
  const space = normalizeSpace(world?.hisSpace);
  if (!space.craft.length && !space.bases.length && !Object.keys(space.jobs).length && !space.age?.colonies) return null;
  const now = date || space.on, sats = satellitesOn(world, now), each = better ? BETTER : 1;
  const labs = space.bases.filter((base) => !handedOver(base, now) && baseOn(base, now)?.parts.lab).length + colonyLabs(space).filter(({ plot, from }) => by(now, from) && standsOn(plot, now) === "lab").reduce((sum, { place }) => sum + quickerAt(world, place), 0);
  return { growth: upTo(MOST.growth, 20, sats.phones * each), costs: upTo(MOST.costs, 20, sats.weather * each), soldiers: upTo(MOST.soldiers, 20, sats.watch * each), learning: Math.min(MOST.learning, labs * 0.04) };
};
// The laboratories of his colonies, by the plots they stand on (age/colony.js), and the days within a period, its first and last apart, on which one opens.
// (Those of a colony that has gone its own way work for it alone, age/theirs.js.)
const gone = (space, id) => list(space.age?.factions).some((one) => one.left && list(one.of).includes(id));
const labPlots = new WeakMap(), labsIn = (plots) => { if (!labPlots.has(plots)) labPlots.set(plots, plots.filter((plot) => day(plot?.on) && (plot.what === "lab" || plot.was === "lab"))); return labPlots.get(plots); };
const colonyLabs = (space) => list(space.age?.colonies).filter((one) => !gone(space, one?.id)).flatMap((one) => { const from = space.bases.find((base) => base.colony === one?.id)?.handed || one?.since; return labsIn(list(one?.plots)).map((plot) => ({ plot, from, place: one?.place })); });
export const labsOpening = (world, from, to) => { const space = normalizeSpace(world?.hisSpace), days = space.bases.flatMap((base) => base.adds.filter((one) => one.what === "lab").map((one) => (one.on > base.since ? one.on : base.since)).filter((date) => !handedOver(base, date))).concat(colonyLabs(space).filter(({ plot, from }) => plot.what === "lab" && plot.on > from).map(({ plot }) => plot.on)); return [...new Set(days)].filter((date) => date > from && date < to).sort(); };
