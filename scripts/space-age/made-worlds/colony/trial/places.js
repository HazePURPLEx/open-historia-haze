/*! Open Historia — the trial of a colony one walks in: where a building can stand, and why not elsewhere © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. Pure. A building stands wherever there is room for it, turned however he likes. It is refused only for what is really in its way, and he is told what that is.
import { away, awayFrom, covers, gap, placed } from "../plan/boxes.js";
import { HALF, lineOf, nearestOn, pathsOf, whyNotWay } from "../plan/ways.js";
import { footing, LANE, level, LOCK, OUT, PAD, FAR } from "./ground.js";

// town.py's ROADS: half their width, and their line.
export const ROADS = [[1.9, [[16, 36], [17, 30], [14.2, 25], [13.8, 16], [13.7, 6], [13.4, -8], [13.7, -24], [13.4, -40], [11, -53], [6, -62], [3, -74]]], [2, [[14.5, 30.5], [21, 30.5], [24.5, 26.8], [30, 25.8], [47, 24.8], [54, 18], [56, 0], [56.5, -20], [56, -34], [59, -42]]], [2.3, [[47, -28], [52, -36], [52, -60], [50, -84], [42, -106], [36, -118]]], [2.3, [[52, -70], [62, -92], [70, -116], [78, -138]]], [2, [[56, -30], [70, -34], [84, -46], [88, -56]]], [1.8, [[14, 22], [5, 21.5], [-6, 22], [-13, 20.5], [-20.3, 12], [-20.5, -12], [-19, -30], [-20.5, -46], [-20, -58]]], [1.3, [[-20.5, -3], [-32, -4], [-41, -7]]], [1.3, [[-20.5, 10], [-30, 14], [-37, 15.5]]], [1.3, [[-20.5, -44], [-28, -49], [-32.5, -51]]], [1.3, [[-20, -58], [-19, -72], [-21, -82]]], [1.7, [[3, -74], [-6, -70], [-20, -58]]], [2.2, [[-13, 20.5], [-30, 30], [-52, 44], [-86, 56], [-130, 62]]], [2, [[36, -118], [52, -122], [70, -134], [78, -138]]], [1.2, [[5, 30], [2, 24], [0, 18]]]];
// The slabs that are laid there from the first (town.py's `way`).
const SLABS = [[[5.4, 30.2], [3.2, 26.5], [0.9, 22], [0, 18.7]], [[1.4, 20.2], [5.5, 22], [10.4, 21.2], [12.6, 16.5], [12.9, 8]], [[12.9, 8], [12.6, -6], [12.9, -20], [12.7, -34], [12.9, -45]], [[9.8, 29.8], [15, 26.8], [20.5, 27]]];
/** Everything of the town's own a path may end at: { line, half }. */
export const GOALS = [...ROADS.map(([half, line]) => ({ line: lineOf(line), half })), ...SLABS.map((line) => ({ line: lineOf(line), half: 0.8 }))];
export const TOWN = Object.freeze({ x: 0, z: (LOCK + FAR) / 2, turn: 0, wide: 2 * OUT, long: LOCK - FAR });
const FRONT = { x: 0, z: LOCK + 3, turn: 0, wide: 4, long: 5 }, FURTHEST = 55, NEXT = 1.5, DOOR = { wide: 2.4, long: 3 }, STEEP = 0.8, SEES = 30, ROUND = 104, WIDE = 2 * ROUND + 1;
/** The ground before a building's door, which has to stay open. */
const before = (site) => ({ ...placed(site, 0, (site.long + DOOR.long) / 2), turn: site.turn, ...DOOR });
/** From the lowest to the highest of the ground under it. `high(x, z)`: how high the ground is. */
export const slope = (site, high = level) => { let low = Infinity, top = -Infinity; for (let a = -1; a <= 1; a += 0.25) for (let b = -1; b <= 1; b += 0.25) { const on = placed(site, (a * site.wide) / 2, (b * site.long) / 2), h = high(on.x, on.z); low = Math.min(low, h); top = Math.max(top, h); } return top - low; };

/** `free(x, z, r)`: whether anything stands there that can't simply be cleared away. `high`: the ground. `ways()`: the roads and paths he drew, { kind, line }. */
export const createPlaces = ({ free, high = level, ways = () => [] }) => {
  // (Every metre of the ground: whether somebody can stand there. Worked out once, for the town itself never changes.)
  const open = new Uint8Array(WIDE * WIDE), cell = (x, z) => (Math.round(x) + ROUND) * WIDE + Math.round(z) + ROUND; for (let x = -ROUND; x <= ROUND; x += 1) for (let z = -ROUND; z <= ROUND; z += 1) open[cell(x, z)] = Math.hypot(x, z) < ROUND && away(TOWN, x, z) > 0.3 && free(x, z, 0.35) ? 1 : 0;
  const seen = new Uint8Array(WIDE * WIDE), queue = new Int32Array(WIDE * WIDE);
  /** Where one can walk to from the landing place, with these buildings there. */
  const walks = (sites) => {
    seen.set(open); for (const site of sites) { const r = Math.hypot(site.wide, site.long) / 2 + 1; for (let x = Math.ceil(site.x - r); x <= site.x + r; x += 1) for (let z = Math.ceil(site.z - r); z <= site.z + r; z += 1) if (Math.abs(x) <= ROUND && Math.abs(z) <= ROUND && covers(site, x, z, 0.35)) seen[cell(x, z)] = 0; }
    let from = 0, to = 1; queue[0] = cell(5, 27); seen[queue[0]] = 2; while (from < to) { const one = queue[from]; from += 1; for (const next of [one - 1, one + 1, one - WIDE, one + WIDE]) if (seen[next] === 1) { seen[next] = 2; queue[to] = next; to += 1; } }
    return (x, z) => { for (let a = -1; a <= 1; a += 1) for (let b = -1; b <= 1; b += 1) if (seen[cell(x + a, z + b)] === 2) return true; return false; };
  };
  const clear = (box, more = 0) => { const a0 = box.wide / 2 + more, b0 = box.long / 2 + more, na = Math.ceil(a0 / 0.45), nb = Math.ceil(b0 / 0.45); for (let a = -na; a <= na; a += 1) for (let b = -nb; b <= nb; b += 1) { const on = placed(box, (a * a0) / na, (b * b0) / nb); if (!free(on.x, on.z, 0.3)) return false; } return true; };
  /** Why it can't stand there, or "". `sites`: those that stand, each with its `name` and `stands`, "glasshouse" and "stands". */
  const why = (site, sites, him) => {
    if (gap(site, TOWN) < 1) return "The town stands here."; const on = sites.find((one) => gap(site, one) < NEXT); if (on) return on.town ? "A house stands here." : `Your ${on.name} ${on.stands} here.`;
    if (away(site, PAD.x, PAD.z) < 9) return "Ships land here."; if (gap(site, TOWN) > FURTHEST) return "This is too far from the town."; if (him && covers(site, him.x, him.z, 0.8)) return "You stand in the way. Step back.";
    if (ROADS.some(([half, line]) => awayFrom(site, line) < half)) return "A road runs here."; const drawn = ways().find(({ kind, line }) => awayFrom(site, line) < HALF[kind]); if (drawn) return `Your ${drawn.kind} runs here.`; if (awayFrom(site, LANE) < 1.2) return "People walk here, from the door to the ships."; if (gap(site, FRONT) < 0.1) return "It would stand before the town's door.";
    const shut = sites.find((one) => gap(site, before(one)) < 0.1); if (shut) return `It would stand before the door of ${shut.town ? "a" : "your"} ${shut.name}.`; if (slope(site, high) > STEEP) return "The ground is too steep here."; if (!clear(site)) return "Something large stands here.";
    const door = before(site); if (gap(door, TOWN) < 0.1 || sites.some((one) => gap(door, one) < 0.1) || !clear(door)) return "Its door needs room. Turn it.";
    const to = walks([...sites, site]), doors = [site, ...sites].map((one) => placed(one, 0, one.long / 2 + 2)); return doors.every(({ x, z }) => to(x, z)) && to(0, LOCK + 3) ? "" : "It would shut off the way for people.";
  };
  let last = "", kept = ""; const judged = (site, sites, him) => { site.y = footing(site); const key = `${site.x.toFixed(2)},${site.z.toFixed(2)},${site.turn.toFixed(3)},${site.wide},${sites.length},${Boolean(him)},${ways().map(({ line }) => `${line.length}:${line[0]}`).join()}`; if (key !== last) { kept = why(site, sites, him); last = key; } site.why = kept; return site; };
  return {
    why,
    /** The path from each door to the nearest road or path: [{ at, line }]. `sites`: as they were built; `all`: with those that are still being built. */
    paths(sites, all = sites) { return pathsOf(sites, { all, goals: [...GOALS, ...ways().map(({ kind, line }) => ({ line, half: HALF[kind] }))], open: (x, z) => { const a = Math.round(x), b = Math.round(z); return Math.abs(a) <= ROUND && Math.abs(b) <= ROUND && open[cell(a, b)] === 1 && Math.hypot(x - PAD.x, z - PAD.z) > 9.2; } }); },
    /** Why a road or path can't run along these points, or "". */
    wayWhy(kind, points, sites) { return whyNotWay(kind, points, { sites, town: TOWN, pad: { ...PAD, r: 8.4 }, free, round: ROUND, there: (x, z) => GOALS.some(({ line, half }) => nearestOn(line, x, z).far < half) }); },
    /** The same from above: where he points. */
    points({ x, z }, size, turn, sites) { return judged({ x, z, turn, ...size }, sites, null); },
    /** Where the building in his hand stands: where he looks on the ground, no nearer than he has room and no further than he can judge. `him`: { x, z, turn, up, eye }. `size`: { wide, long }. */
    looks(him, size, turn, sites) {
      const near = Math.hypot(size.wide, size.long) / 2 + 2.5, far = Math.min(SEES, Math.max(near, him.up < -0.02 ? him.eye / Math.tan(-him.up) : SEES)), site = { x: him.x + Math.sin(him.turn) * far, z: him.z - Math.cos(him.turn) * far, turn, ...size }; return judged(site, sites, him);
    },
    /** Whether the machine has room for its legs beside it, along its whole length and a little further. */
    rigs(site, sites) { return [-1, 1].every((side) => { const strip = { ...placed(site, side * 8.4, 0), turn: site.turn, wide: 1.6, long: site.long + 3 }; return gap(strip, TOWN) > 0 && sites.every((one) => gap(strip, one) > 0) && clear(strip); }); },
  };
};
