/*! Open Historia — where everything in a colony stands, for a colony of any size, from what a save already holds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A proposal, not part of the game yet. Pure sums. A save keeps a number for each building (plots.js): 0 is the middle, the others lie round it, and who touches whom counts for what they do.
// So each number is one lot of ground, always the same one whatever the colony grows to, and lots that touch by their numbers lie beside each other here too. Nothing new has to be saved.
// (Metres; x to the right, z towards whoever comes down. The street under glass runs away from him, its airlock looks at him: colony/town.py.)
import { besidePlot, cellOf, cornersOf, isPlot, middleOf, PLOTS_MOST } from "../../../../../src/runtime/space/age/plots.js";

export const STREET = Object.freeze({ half: 9.6, from: 16.6, to: -48 }), PAD = Object.freeze({ x: 8, z: 38, r: 8.4 }), APART = 66, ROUND = 23, DOOR = Object.freeze({ x: 0, z: 21 });
const MID = (STREET.from + STREET.to) / 2, SIZE = APART / Math.sqrt(3), LONGER = 22, BEND = 5;
/** What people live and work in stands under one roof with the street; the rest stands outside. Wide and long, in metres. */
export const KINDS = Object.freeze({ homes: { roof: true, wide: 26, long: 34 }, park: { roof: true, wide: 30, long: 30 }, lab: { roof: true, wide: 24, long: 26 }, works: { roof: true, wide: 28, long: 34 }, water: { roof: false, wide: 24, long: 24 }, farm: { roof: false, wide: 26, long: 34 }, power: { roof: false, wide: 34, long: 28 }, mine: { roof: false, wide: 30, long: 30 }, shipyard: { roof: false, wide: 28, long: 36 }, port: { roof: false, wide: 32, long: 32 }, garrison: { roof: false, wide: 26, long: 30 }, air: { roof: false, wide: 24, long: 28 } });
const ANY = Object.freeze({ roof: false, wide: 26, long: 30 }), kindOf = (what) => KINDS[what] || ANY;

// --- The lots ---------------------------------------------------------------------------------------------------------------------------------
// (Bent a little, by the world's own number, so that no rows show. The middle is longer than a lot: those before and behind it stand further off.)
const bent = (x, z, seed) => ({ x: x + BEND * Math.sin(z * 0.021 + seed * 1.7) + 2 * Math.sin(x * 0.043 + seed), z: z + BEND * Math.sin(x * 0.019 + seed * 2.3) + 2 * Math.sin(z * 0.037 - seed) });
const placed = (x, y, seed) => { const to = bent(x, y, seed % 97); return { x: to.x, z: MID + to.z + LONGER * Math.max(-1, Math.min(1, y / APART)) }; };
export const lotOf = (at, seed = 0) => { if (!isPlot(at)) return null; if (!at) return { x: 0, z: MID }; const { x, y } = middleOf(at, SIZE); return placed(x, y, seed); };
/** The number of the lot he stands on or looks at, or -1: how a spot chosen on foot becomes what a save keeps. */
export const lotAt = (x, z, seed = 0) => { if (Math.abs(x) < STREET.half + 5 && z < DOOR.z && z > STREET.to - 6) return 0; let best = -1, near = ROUND + 10; for (let at = 1; at < PLOTS_MOST; at += 1) { const lot = lotOf(at, seed), far = Math.hypot(lot.x - x, lot.z - z); if (far < near) { best = at; near = far; } } return best; };

// --- The roads --------------------------------------------------------------------------------------------------------------------------------
// They run between the lots, along their edges, as streets do, and each lot has its one way to the airlock: the shortest. It never changes either.
// (Every corner of a lot once, and which ones an edge joins. The one before the airlock is left out: there the two corners beside it lead to the door.)
const CORNERS = [], AT = new Map(), JOINS = [], OWN = Array.from({ length: PLOTS_MOST }, (_, at) => { const mid = middleOf(at, SIZE); return cornersOf(SIZE).map(({ x, y }) => { const key = `${Math.round(mid.x + x)},${Math.round(mid.y + y)}`; if (!AT.has(key)) { AT.set(key, CORNERS.length); CORNERS.push({ x: mid.x + x, y: mid.y + y }); JOINS.push(new Set()); } return AT.get(key); }); });
OWN.forEach((all) => all.forEach((one, n) => { const next = all[(n + 1) % 6]; JOINS[one].add(next); JOINS[next].add(one); }));
const FRONT = OWN[0].filter((one) => CORNERS[one].y > 1), long = (a, b) => Math.hypot(a.x - b.x, a.y - b.y); JOINS[FRONT[0]].delete(FRONT[1]); JOINS[FRONT[1]].delete(FRONT[0]);
const COST = CORNERS.map(() => Infinity), NEXT = CORNERS.map(() => -1); { const open = [...FRONT]; FRONT.forEach((one) => { COST[one] = 0; }); while (open.length) { open.sort((a, b) => COST[a] - COST[b]); const one = open.shift(); for (const to of JOINS[one]) { const cost = COST[one] + long(CORNERS[one], CORNERS[to]) + 0.01; if (cost < COST[to] - 1e-6) { COST[to] = cost; NEXT[to] = one; open.push(to); } } } }
const BEGINS = OWN.map((all) => all.reduce((best, one) => (COST[one] < COST[best] - 1e-6 ? one : best)));

// --- Under one roof -----------------------------------------------------------------------------------------------------------------------------
const cross = (a, b, c, d) => { const side = (p, q, r) => (q.x - p.x) * (r.z - p.z) - (q.z - p.z) * (r.x - p.x); return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0; };
const meet = (a, b, c, d) => { const by = (b.x - a.x) * (d.z - c.z) - (b.z - a.z) * (d.x - c.x), t = ((c.x - a.x) * (d.z - c.z) - (c.z - a.z) * (d.x - c.x)) / by; return { x: a.x + t * (b.x - a.x), z: a.z + t * (b.z - a.z) }; };
const toward = (from, to, far) => { const d = Math.hypot(to.x - from.x, to.z - from.z) || 1; return { x: from.x + ((to.x - from.x) * far) / d, z: from.z + ((to.z - from.z) * far) / d }; };
const wallNear = (lot) => (Math.abs(lot.x) < STREET.half && lot.z < STREET.to ? { x: lot.x, z: STREET.to } : { x: Math.sign(lot.x || 1) * STREET.half, z: Math.max(STREET.to + 4, Math.min(STREET.from - 8, lot.z)) });
// Which ones hang together with the street, each by the one it was joined to: in the order in which they were built, so that a street once there stays. The one before the airlock can't be: there one comes in.
const joined = (rows) => {
  const to = new Map([[0, -1]]), waits = [...rows].filter(({ at, what }) => at && at !== plotBefore && kindOf(what).roof).sort((a, b) => (a.since < b.since ? -1 : a.since > b.since ? 1 : a.at - b.at)), had = [];
  for (const one of waits) { had.push(one.at); for (let more = true; more;) { more = false; for (const at of had) { if (to.has(at)) continue; const over = besidePlot(at).filter((other) => to.has(other)).sort((a, b) => cellOf(a).ring - cellOf(b).ring || a - b)[0]; if (over !== undefined) { to.set(at, over); more = true; } } } }
  to.delete(0); return to;
};
const plotBefore = Array.from({ length: 6 }, (_, n) => n + 1).find((at) => { const { x, y } = middleOf(at); return Math.abs(x) < 1e-6 && y > 0; });

/** `plots`: a save's rows { at, what, since, on, was }. `date`: the day. `seed`: the world's number.
 *  Gives { stands: [{ at, what, x, z, turn, wide, long, roof, building, was }], glass: [{ at, over, line }], roads: [{ at, line }], under: [{ x, z }], round }: `glass` the streets under glass from one building to another,
 *  `roads` from each other building to the airlock, `under` where a road goes beneath such a street, `round` how far from the middle anything stands. */
export const townPlan = ({ plots = [] } = {}, date = "", seed = 0) => {
  const rows = plots.filter(({ at }) => isPlot(at)), links = joined(rows), corner = (one) => placed(CORNERS[one].x, CORNERS[one].y, seed);
  const glass = [...links].map(([at, over]) => { const own = lotOf(at, seed), other = over ? lotOf(over, seed) : wallNear(own); return { at, over, line: [toward(own, other, ROUND - 9), over ? toward(other, own, ROUND - 9) : other] }; });
  // (Each looks at the corner where its road begins, or with a side of its own along it.)
  const stands = rows.map(({ at, what, on, was }) => { const lot = lotOf(at, seed), kind = kindOf(what), to = at ? corner(BEGINS[at]) : { x: 0, z: 99 }; return { at, what, ...lot, turn: Math.atan2(to.x - lot.x, to.z - lot.z), wide: kind.wide, long: kind.long, roof: !at || links.has(at), building: on > date, was: on > date ? was || "" : "" }; });
  const roads = stands.filter(({ roof }) => !roof).map(({ at }) => { const line = []; for (let one = BEGINS[at]; one >= 0; one = NEXT[one]) line.push(corner(one)); return { at, line: [toward(lotOf(at, seed), line[0], ROUND), ...line, { ...DOOR }] }; });
  const under = new Map(); for (const { line } of roads) for (let n = 1; n < line.length; n += 1) for (const { line: [a, b] } of glass) if (cross(line[n - 1], line[n], a, b)) { const at = meet(line[n - 1], line[n], a, b); under.set(`${at.x.toFixed(1)},${at.z.toFixed(1)}`, at); }
  return { stands, glass, roads, under: [...under.values()], round: Math.max(60, ...stands.map(({ x, z }) => Math.hypot(x, z) + ROUND)) };
};
