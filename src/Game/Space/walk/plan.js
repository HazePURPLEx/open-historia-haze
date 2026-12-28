/*! Open Historia — the city as somebody walks through it, laid out from its plots © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same city as on the map of space, house for house: where each stands and how high it is comes from the same sums as ground/buildings.js, in metres.
// Pure, and by the plots alone: nothing of it is kept in a save. x east, z south, y up from the paving.
import { besidePlot, cellOf, middleOf } from "../../../runtime/space/age/plots.js";
import { DOMED } from "../ground/kinds.js";
import { domeOf, hash, MIDDLE, PAD, SIZE, tallOf } from "../ground/land.js";
import { makesWay, officeOn } from "../ground/offices.js";

// A plot is 70 metres from its middle to a corner.
export const ACROSS = 70, METRES = ACROSS / SIZE, FLOOR = 3.4, GROUND_FLOOR = 4.6, DOME = 0.8 * ACROSS, DOME_HIGH = 0.66 * ACROSS;
export const plotMiddle = (at) => { const { x, y } = middleOf(at, ACROSS); return { x, z: y }; };
/** From the map's own measure (ground/land.js) to metres here, and back. */
export const toMap = (x, z) => ({ x: x / METRES + MIDDLE.x, y: z / METRES + MIDDLE.y });
export const heightHere = (high) => (high - PAD) * METRES;
export const hexagon = (at, part = 1) => { const { x, z } = plotMiddle(at); return Array.from({ length: 6 }, (_, n) => { const a = (n * Math.PI) / 3; return [x + Math.cos(a) * ACROSS * part, z + Math.sin(a) * ACROSS * part]; }); };

const mixTall = (tall) => 0.36 + (tall - 0.42) * 1.1;
// How high a house may be at x, z from the middle of its plot, with half its width and depth: under a dome it ends a little below that.
const roomFor = (domed, x, z, w, d) => (domed ? 1.5 + DOME_HIGH * Math.sqrt(Math.max(0, 1 - (Math.hypot(Math.abs(x) + w, Math.abs(z) + d) / DOME) ** 2)) - 3.5 : Infinity), floorsIn = (high) => Math.floor((high - GROUND_FLOOR) / FLOOR) + 1;
/** The houses of a plot of homes: [{ x, z, w, d, high, floors, tower, top, luck, look }]; w and d are half its width and depth. */
export const housesOn = (at, { tall, towers, domed = false }) => {
  const mid = plotMiddle(at), n = towers ? 4 : 5, s = 1.36 / n, office = towers ? officeOn(at, tall) : null, out = [];
  for (let i = 0; i < n; i += 1) for (let j = 0; j < n; j += 1) {
    const x = (i + 0.5) * s - 0.68, z = (j + 0.5) * s - 0.68, off = Math.hypot(x, z), a = hash(i + at * 17, j + at * 31, 3), b = hash(i + at * 7, j + at * 13, 8); if (off > 0.72 || a <= 0.1 || makesWay(office, i, j)) continue;
    const high = (towers ? (0.42 + 1.05 * b * b * Math.max(0, 1 - off / 0.9) + 0.3 * b) * mixTall(tall) : (0.16 + 0.22 * b) * (0.6 + 0.4 * tall)) * ACROSS, w = s * 0.33 * ACROSS, d = s * (0.27 + 0.08 * a) * ACROSS, floors = Math.max(2, Math.min(towers ? floorsIn(roomFor(domed, x * ACROSS, z * ACROSS, w, d)) : Infinity, Math.round((high - GROUND_FLOOR) / FLOOR) + 1));
    out.push({ x: mid.x + x * ACROSS, z: mid.z + z * ACROSS, w, d, floors, high: GROUND_FLOOR + (floors - 1) * FLOOR, tower: Boolean(towers), top: towers && b > 0.5 ? Math.max(0, Math.min(2 + Math.round(b * 3), floorsIn(roomFor(domed, x * ACROSS, z * ACROSS, w * 0.62, d * 0.66)) - floors)) : 0, luck: b, look: Math.floor(hash(i, j, at + 90) * 4) });
  }
  return out;
};
/** The glass tower of such a plot (ground/offices.js), in metres: { at, x, z, side, floors, luck }, or null. */
export const officeAt = (at, tall, domed = false) => { const it = officeOn(at, tall), mid = plotMiddle(at), most = it && floorsIn(roomFor(domed, 12, it.z * ACROSS + it.side * 2.4, 8.3, 10.6) - 4.6); return it && { at, x: mid.x + it.x * ACROSS, z: mid.z + it.z * ACROSS, side: it.side, floors: Math.max(4, Math.min(most, Math.round((it.high * ACROSS - GROUND_FLOOR - 4.6) / FLOOR) + 1)), luck: hash(at, 9, 41) }; };
/** Everything a walk is drawn from. `plots`: [{ at, what }]; `bars`: 0 to 1; `towers`: the middle has grown into a city (as ground/scene.js show). */
export const cityOf = ({ plots, bars, towers = false }) => {
  const has = new Map(plots.map((one) => [one.at, one.what])), tall = tallOf(bars), roof = domeOf(bars), wide = plots.length > 40 ? 2 : 1, middle = (at) => towers && cellOf(at).ring <= wide;
  const homes = plots.filter((one) => one.what === "homes").flatMap((one) => housesOn(one.at, { tall, towers: middle(one.at), domed: roof > 0.01 })), offices = plots.filter((one) => one.what === "homes" && middle(one.at)).flatMap((one) => officeAt(one.at, tall, roof > 0.01) || []);
  const domes = roof > 0.01 ? plots.filter((one) => DOMED.includes(one.what)).map((one) => ({ at: one.at, ...plotMiddle(one.at) })) : [], covered = new Set(domes.map((one) => one.at));
  // A way through from each dome to the next one, and a lock out to the street where there is none beside it.
  const ways = domes.flatMap(({ at, x, z }) => besidePlot(at).filter((to) => covered.has(to) && to > at).map((to) => { const b = plotMiddle(to); return { from: at, to, x: (x + b.x) / 2, z: (z + b.z) / 2, turn: Math.atan2(b.z - z, b.x - x) }; }));
  const locks = domes.flatMap(({ at, x, z }) => besidePlot(at).filter((to) => has.has(to) && !covered.has(to)).map((to) => { const b = plotMiddle(to), turn = Math.atan2(b.z - z, b.x - x); return { at, to, x: x + Math.cos(turn) * (DOME + 1.2), z: z + Math.sin(turn) * (DOME + 1.2), turn }; }));
  return { has, plots, bars, tall, roof, homes, offices, domes, ways, locks };
};
