/*! Open Historia — the city as somebody walks through it, laid out from its plots © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same city as on the map of space, house for house: where each stands and how high it is comes from the same sums as ground/buildings.js, in metres.
// Pure, and by the plots alone: nothing of it is kept in a save. x east, z south, y up from the paving.
import { besidePlot, middleOf } from "../../../runtime/space/age/plots.js";
import { DOMED } from "../ground/kinds.js";
import { domeOf, hash, MIDDLE, PAD, SIZE, tallOf } from "../ground/land.js";
import { homesOn, isGreen, quartersOf } from "../ground/houses.js";
import { officeOn } from "../ground/offices.js";

// A plot is 70 metres from its middle to a corner.
export const ACROSS = 70, METRES = ACROSS / SIZE, FLOOR = 3.4, GROUND_FLOOR = 4.6, DOME = 0.8 * ACROSS, DOME_HIGH = 0.66 * ACROSS;
/** The plots nobody has paved. */
export const BARE = Object.freeze(["mine", "site", "camp"]);
export const plotMiddle = (at) => { const { x, y } = middleOf(at, ACROSS); return { x, z: y }; };
/** From the map's own measure (ground/land.js) to metres here, and back. */
export const toMap = (x, z) => ({ x: x / METRES + MIDDLE.x, y: z / METRES + MIDDLE.y });
export const heightHere = (high) => (high - PAD) * METRES;
export const hexagon = (at, part = 1) => { const { x, z } = plotMiddle(at); return Array.from({ length: 6 }, (_, n) => { const a = (n * Math.PI) / 3; return [x + Math.cos(a) * ACROSS * part, z + Math.sin(a) * ACROSS * part]; }); };

// How high a house may be at x, z from the middle of its plot, with half its width and depth: under a dome it ends a little below that.
const roomFor = (domed, x, z, w, d) => (domed ? 1.5 + DOME_HIGH * Math.sqrt(Math.max(0, 1 - (Math.hypot(Math.abs(x) + w, Math.abs(z) + d) / DOME) ** 2)) - 3.5 : Infinity), floorsIn = (high) => Math.floor((high - GROUND_FLOOR) / FLOOR) + 1;
/** The houses of a plot of homes (ground/houses.js), in metres: [{ x, z, w, d, high, floors, tower, top, luck, look, kind, lies }]; w and d are half its width and depth, `top` the floors of a smaller part on it, `room` the metres free above it. */
export const housesOn = (at, { domed = false, ...how }) => {
  const { towers } = how;
  const mid = plotMiddle(at);
  return homesOn(at, how).map((one) => {
    const x = one.x * ACROSS, z = one.z * ACROSS, w = one.w * ACROSS, d = one.d * ACROSS, b = one.luck, estate = one.kind === "estate" || ["seat", "bloom"].includes(one.kind), most = (k, m) => (towers ? floorsIn(roomFor(domed, x, z, w * k, d * m)) : Infinity), floors = one.kind === "hall" || one.kind === "glasshouse" ? 1 : Math.max(2, Math.min(most(1, 1), Math.round((one.high * ACROSS - GROUND_FLOOR) / FLOOR) + 1));
    return { x: mid.x + x, z: mid.z + z, w, d, floors, high: GROUND_FLOOR + (floors - 1) * FLOOR, tower: Boolean(towers), top: towers && !estate && b > 0.5 ? Math.max(0, Math.min(2 + Math.round(b * 3), most(0.62, 0.66) - floors)) : 0, luck: b, look: one.look, kind: one.kind, lies: one.lies, room: domed ? Math.max(0, roomFor(domed, x, z, w * 0.62, d * 0.66) - GROUND_FLOOR - (floors - 1) * FLOOR) : 99 };
  });
};
/** The glass tower of such a plot (ground/offices.js), in metres: { at, x, z, side, floors, luck }, or null. */
export const officeAt = (at, tall, domed = false) => { const it = officeOn(at, tall), mid = plotMiddle(at), most = it && floorsIn(roomFor(domed, 12, it.z * ACROSS + it.side * 2.4, 8.3, 10.6) - 4.6); return it && { at, x: mid.x + it.x * ACROSS, z: mid.z + it.z * ACROSS, side: it.side, floors: Math.max(4, Math.min(most, Math.round((it.high * ACROSS - GROUND_FLOOR - 4.6) / FLOOR) + 1)), luck: hash(at, 9, 41) }; };
/** Everything a walk is drawn from. `plots`: [{ at, what }]; `bars`: 0 to 1; `towers`: the middle has grown into a city (as ground/scene.js show). */
export const cityOf = ({ plots, bars, towers = false }) => {
  const has = new Map(plots.map((one) => [one.at, one.what])), tall = tallOf(bars), roof = domeOf(bars), quarters = quartersOf(plots, { towers, tall, life: bars.life }), rows = plots.filter((one) => one.what === "homes").map((one) => ({ at: one.at, how: quarters.get(one.at) || { towers: false } })), only = (key) => rows.find(({ how }) => how[key])?.at ?? -1;
  const homes = rows.flatMap(({ at, how }) => housesOn(at, { ...how, tall, domed: roof > 0.01 })), offices = rows.filter(({ how }) => how.towers && !how.great && !how.nights && !how.blooms && !how.estates).flatMap(({ at }) => officeAt(at, tall, roof > 0.01) || []);
  const domes = roof > 0.01 ? plots.filter((one) => DOMED.includes(one.what)).map((one) => ({ at: one.at, ...plotMiddle(one.at) })) : [], covered = new Set(domes.map((one) => one.at));
  // A way through from each dome to the next one, and a lock out to the street where there is none beside it.
  const ways = domes.flatMap(({ at, x, z }) => besidePlot(at).filter((to) => covered.has(to) && to > at).map((to) => { const b = plotMiddle(to); return { from: at, to, x: (x + b.x) / 2, z: (z + b.z) / 2, turn: Math.atan2(b.z - z, b.x - x) }; }));
  const locks = domes.flatMap(({ at, x, z }) => besidePlot(at).filter((to) => has.has(to) && !covered.has(to)).map((to) => { const b = plotMiddle(to), turn = Math.atan2(b.z - z, b.x - x); return { at, to, x: x + Math.cos(turn) * (DOME + 1.2), z: z + Math.sin(turn) * (DOME + 1.2), turn }; }));
  return { has, plots, bars, tall, roof, homes, offices, /** Whether it is a great city. */ grown: Boolean(towers), /** Whether wind wheels stand on its plots of power. */ windy: isGreen(tall, bars.life), /** The plots of homes that lie in a park of their own. */ greens: rows.filter(({ how }) => how.green).map((one) => one.at), /** The plots that are one estate each; that of the night quarter and that of the gardens, or -1. */ estates: rows.filter(({ how }) => how.estates).map((one) => one.at), night: only("nights"), garden: only("blooms"), domes, ways, locks };
};
