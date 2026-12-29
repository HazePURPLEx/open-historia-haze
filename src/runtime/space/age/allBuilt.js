/*! Open Historia — all he is building in space, finished at once © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For Dev mode (runtime/devMode.js) alone: ships in the yards, districts, gates, great works, stations and superweapons that are under way are ready on the day given, and nothing
// more is paid for them. What is flying goes on flying. Each is finished the way its own part finishes it, so all that comes of it comes of it here too. Pure.
import { withFinished } from "./fleets.js";
import { ageOf, withAge } from "./record.js";
import { withStationsOpen } from "./stations.js";
import { withAllFinished } from "./weapons.js";
import { withWorksFinished } from "./works.js";

const later = (on, date) => Boolean(on) && on > date;
const withDistricts = (world, date) => (ageOf(world).colonies.some(({ plots }) => (plots || []).some(({ on }) => later(on, date))) ? withAge(world, ({ colonies }) => ({ colonies: colonies.map((one) => ({ ...one, plots: (one.plots || []).map((plot) => { if (!later(plot.on, date)) return plot; const { was: _was, ...ready } = plot; return { ...ready, on: date }; }) })) })) : world);
const withGates = (world, date) => (Object.values(ageOf(world).stars).some(({ gate }) => later(gate, date)) ? withAge(world, ({ stars }) => ({ stars: Object.fromEntries(Object.entries(stars).map(([key, row]) => [key, later(row.gate, date) ? { ...row, gate: date } : row])) })) : world);
const withYards = (world, date) => (ageOf(world).yards.length ? withFinished(withAge(world, ({ yards }) => ({ yards: yards.map((one) => ({ ...one, on: date })) })), date).world : world);

export const withAllBuilt = (world, date) => (world?.hisSpace?.age && date ? [withYards, withDistricts, withGates, withWorksFinished, withAllFinished, withStationsOpen].reduce((next, finish) => finish(next, date), world) : world);
