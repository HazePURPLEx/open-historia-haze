/*! Open Historia — made worlds: the trains of a city, for whoever rides in one © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure, and the same sums as city.js `createLanes`: all trains of a line halt together after each `every` metres. So a halt is a place on the line that never moves, and one waits less than a round for the next train.
import { lineOf } from "../city.js";

/** `tram`: one of a city's `trams`; `stations`: [{ id, name, at: [x, z] }]: each belongs to the halt nearest to it. */
export const createLine = (tram, stations) => {
  const line = lineOf(tram.along), { every, speed, halts = 0, from: start = 0 } = tram, many = Math.max(1, Math.floor(line.long / every)), round = every / speed, p = [0, 0, 0, 0], ends = Array.from({ length: many }, (_, k) => { line.at((k * every + start) % line.long, p); return { s: k * every + start, x: p[0], y: p[1], z: p[2], turn: p[3] }; });
  const stops = stations.map((one) => { const halt = ends.reduce((a, b) => (Math.hypot(a.x - one.at[0], a.z - one.at[1]) <= Math.hypot(b.x - one.at[0], b.z - one.at[1]) ? a : b)); return { ...one, halt, s: halt.s, n: Math.round((halt.s - start) / every) }; }).sort((a, b) => a.s - b.s);
  /** Where the round is: { legs: rounds gone, rest: 0 to 1 of the way to the next halt, left: seconds until they halt, stays: seconds they still stand (0 while they go) }. */
  const now = (seconds) => { const legs = seconds / round, whole = Math.floor(legs), part = legs - whole, goes = 1 / (1 + halts), rest = Math.min(1, part / goes); return { legs: whole, rest, left: part < goes ? (goes - part) * round : 0, stays: part >= goes ? (1 - part) * round : 0 }; };
  const eased = (t) => t * t * (3 - 2 * t);
  return {
    line, round, many, stops, now, by: (id) => stops.find((one) => one.id === id) || null,
    /** Where train `k` is: [x, y, z, turn], and `s` along the line. */
    at(k, seconds, to = [0, 0, 0, 0], ahead = 0) { const { legs, rest } = now(seconds), s = (((start + k * every + (legs + eased(rest)) * every) % (many * every)) + many * every) % (many * every); line.at(s + ahead, to); to.s = s; return to; },
    /** Those one sees: a line with `seen` runs in a tunnel before and after that. */ all(seconds) { const [from, to] = tram.seen || [0, Infinity]; return Array.from({ length: many }, (_, k) => { const p = this.at(k, seconds), [x, , z, turn] = p; return p.s >= from && p.s <= to ? [x, z, turn] : null; }).filter(Boolean); },
    /** How long a train is, from its middle. */ half: Math.max(0, ...(tram.cars || []).map(([, ahead]) => ahead)) + 10,
    /** The train that stands at a station now, or is the next to: { k, wait: seconds until it halts there, stays }. Trains go one way along the line and begin again at its far end. */
    next(id, seconds) { const { n } = this.by(id), { legs, left, stays } = now(seconds), k = (((n - legs - 1) % many) + many) % many; return { k, wait: left, stays }; },
    /** The stations train `k` comes to after the one he is at, in order, with the seconds until each. */
    ahead(k, seconds) { const { legs, left, stays } = now(seconds), goes = round / (1 + halts), here = (k + legs + (left > 0 ? 0 : 1)) % many; return stops.map((one) => { const gone = (((one.n - here) % many) + many) % many; return { one, halts: gone, in: (gone - 1) * round + (left > 0 ? left : stays + goes) }; }).filter((row) => row.halts > 0).sort((a, b) => a.halts - b.halts); },
  };
};
