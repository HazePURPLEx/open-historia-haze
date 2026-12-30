/*! Open Historia — what lies and grows on open ground, wherever somebody walks © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The land outside a city has no end, so nothing on it is made beforehand. Each kind of thing has a net of squares over the whole world, and what stands in a
// square comes from the square's own number: the same each time he comes by. Only the squares round him are worked out, a few milliseconds of them at a
// time, and those far behind him are let go. Pure: no picture here (outdoors.js draws it). Metres, x east, z south, y up.
import { cloudy, hash, step } from "../ground/land.js";
import { WIDE } from "./solid.js";

const SIDE = 8; // (Squares are worked out in blocks of so many to a side.)
/** One kind of thing. `cell`: how wide a square is; `reach`: how far off it is still there; `make(x, z, i, j)`: what stands in the square, whose place in it is x, z, or null; `from`: how many squares on, east and south, it is counted from, so that no two places have the same. */
export const createField = ({ cell, reach, make, seed = 0, from: [east, south] = [0, 0] }) => {
  let whole = 0; const blocks = new Map(), wide = cell * SIDE, keyOf = (a, b) => `${a}/${b}`, close = (a, b, x, z) => Math.hypot(Math.max(a * wide - x, 0, x - (a + 1) * wide), Math.max(b * wide - z, 0, z - (b + 1) * wide));
  const fill = (a, b) => { const rows = []; for (let j = b * SIDE; j < (b + 1) * SIDE; j += 1) for (let i = a * SIDE; i < (a + 1) * SIDE; i += 1) { const p = i + east, q = j + south, one = make((i + 0.1 + 0.8 * hash(p, q, seed + 1)) * cell, (j + 0.1 + 0.8 * hash(p, q, seed + 2)) * cell, p, q); if (one) rows.push(one); } return rows; };
  return {
    /** Works out what is missing round x, z, the nearest first, until `until` (by `clock`). Says whether nothing is missing any more. */
    work(x, z, until = Infinity, clock = () => 0) {
      const a0 = Math.floor((x - reach) / wide), a1 = Math.floor((x + reach) / wide), b0 = Math.floor((z - reach) / wide), b1 = Math.floor((z + reach) / wide), missing = [];
      for (let b = b0; b <= b1; b += 1) for (let a = a0; a <= a1; a += 1) { const far = close(a, b, x, z); if (far < reach && !blocks.has(keyOf(a, b))) missing.push([far, a, b]); }
      if (missing.length) missing.sort((p, q) => p[0] - q[0]); for (const [far, a, b] of missing) { if (clock() >= until) { whole = far; return false; } blocks.set(keyOf(a, b), { a, b, rows: fill(a, b) }); }
      for (const [key, { a, b }] of blocks) if (close(a, b, x, z) > reach * 1.5 + wide) blocks.delete(key); whole = reach; return true;
    },
    /** What stands within `far` of x, z. */
    round(x, z, far = reach) { const out = []; for (const { a, b, rows } of blocks.values()) if (close(a, b, x, z) < far) for (const one of rows) if (Math.hypot(one.x - x, one.z - z) < far) out.push(one); return out; },
    get size() { return blocks.size; }, /** How far off everything is worked out by now, as of the last time. */ get whole() { return whole; },
  };
};

/** The far trees round x, z where there are more than `most`: all of those within `whole` metres, and of the others so many that it fits, evenly all round, each as much wider, so that the wood is as thick as before. */
export const evenly = (rows, x, z, most, whole = 350) => {
  if (rows.length <= most) return rows; const near = [], far = []; for (const one of rows) (Math.hypot(one.x - x, one.z - z) < whole ? near : far).push(one);
  const share = Math.max(0, most - near.length) / Math.max(1, far.length), wide = Math.min(2.2, 1 / Math.sqrt(Math.max(share, 0.01))); for (const one of far) if (hash(one.id, 17, 77) < share) near.push({ ...one, wide }); return near.slice(0, most);
};

export const BLOCKS = 0.45; // (How big a stone is that he can't step over.)
/**
 * What strews one world. `height(x, z)`: its ground; `sea`: how high its water stands, or sea(x, z); `green(x, z)`: how well anything grows there, 0 to 1; `kinds(x, z)`: which trees stand there, where that goes by how warm and wet it is ({ trees, firs, hot, wet } of open/real.js; without it they thin out some way above the water, and on slopes); `bars`: the four of the world, 0 to 1; `keepOff(x, z)`: how far it is
 * to the nearest place that is built on (under 0: on it); `woods`, `shrubs`: how many of its trees and bushes stand, 0 to 1, where others grow there as well (life/wild/); `reeds`: what grows there like grass stands in tufts along still water, and in it; `molten`: what stands in its hollows is lava, and no stone lies in it; `bare`, or `stones` false: no stone lies there at all, or the steepest ground they lie on; `grassy` false: no grass grows there but what the world has of its own.
 */
export const createStrewn = ({ height, sea = -1e9, bars, seed = 0, keepOff = () => 1e9, green = null, kinds = null, wooded = null, sandy = null, woods = 1, shrubs = 1, reeds = false, molten = false, bare = false, stones = true, grassy = true }) => {
  const water = typeof sea === "function" ? sea : () => sea, low = kinds ? 1e9 : typeof sea === "function" ? -40 : Math.max(sea, -40);
  const from = seed ? [1, 2].map((n) => Math.floor(hash(seed, 7, n) * 4000)) : [0, 0], a = seed ? hash(seed, 7, 1) * 900 : 0, on = seed ? 1 + Math.floor(hash(seed, 8, 1) * 9000) : 0, dry = 1 - 0.8 * bars.life, steep = (x, z, y) => Math.hypot(height(x + 3, z) - y, height(x, z + 3) - y) / 3, id = (i, j) => (Math.imul(i, 73856093) ^ Math.imul(j, 19349663)) & 0x7ffffff;
  // (Nor on the lip of a cliff that falls away behind it, where it would hang in the air.)
  const edge = (x, z, y) => Math.min(height(x - 1, z), height(x, z - 1), height(x + 1, z), height(x, z + 1)) < y - 1.3;
  // Stones lie in fields: where something fell, or below a slope they rolled down. In between it is nearly bare. Within a field they lie in groups, `wide` metres across.
  // (How the ground rises under a stone, to the east and to the south, for each metre: it lies as the ground does. Under one too small to look at, as it rises a few steps on.)
  const tipped = (x, z, y, r) => (r > 0.2 ? { east: (height(x + r, z) - height(x - r, z)) / (2 * r), south: (height(x, z + r) - height(x, z - r)) / (2 * r) } : { east: (height(x + 3, z) - y) / 3, south: (height(x, z + 3) - y) / 3 });
  const rocky = (x, z) => step(0.46, 0.68, cloudy(x / 150 + a, z / 150 - a, 21, 3)), stone = (salt, part, big, free, wide) => (x, z, i_, j) => { const i = i_ + on; if (bare || !stones || (reeds && free > 1) || (sandy && sandy(x, z) > 0.4)) return null; const much = rocky(x, z), luck = hash(i, j, salt) / (0.3 + 1.5 * step(0.44, 0.60, cloudy(x / wide + a, z / wide - a, salt + 5, 2))); if (luck > part * (0.18 + 1.1 * much) * dry + (kinds ? 0.3 : 0.12)) return null; const off = keepOff(x, z); if (off < free) return null; const y = height(x, z), slope = steep(x, z, y); if (molten && y < water(x, z) + 0.6) return null; if (slope > (stones === true ? 1.1 : stones) || luck > part * (0.18 + 1.1 * much) * dry * (1 + (kinds ? 8 * step(0.4, 0.9, slope) : 2 * slope)) || edge(x, z, y)) return null; const r = big(hash(i, j, salt + 1), much); return { x, z, y, r, id: id(i, j), ...tipped(x, z, y, r) }; };
  const wet = (x, z, y, over) => y < water(x, z) + over, wood = (x, z) => cloudy(x / 130 + 4 + a, z / 130 + 9, 5, 4);
  const small = createField({ from, cell: 1.9, reach: 46, seed: 40, make: stone(41, 0.62, (l, much) => 0.03 + 0.06 * l + (0.22 + 0.2 * much) * l ** 6, 1, 7) });
  const pebbles = createField({ from, cell: 0.8, reach: 18, seed: 45, make: stone(46, 0.55, (l) => 0.018 + 0.03 * l + 0.05 * l ** 5, 0.6, 3.1) });
  const middle = createField({ from, cell: 13, reach: 300, seed: 50, make: stone(51, 0.5, (l, much) => 0.22 + 0.34 * l + (1.1 + 1.6 * much) * l ** 6, 6, 38) });
  const big = createField({ from, cell: 120, reach: 2200, seed: 60, make: stone(61, 0.62, (l) => 2.2 + 3 * l + 7 * l ** 6, 40, 420) });
  // (On a world whose woods are known they climb the slopes and thin out where it gets too steep.)
  const stays = (x, z, y) => (kinds ? step(1.25, 0.8, steep(x, z, y)) : steep(x, z, y) > 0.75 ? -1 : 1);
  const plants = bars.life > 0.05, grown = (spread, over, share, free, salt, more) => (x, z, i, j) => { const luck = hash(i, j, salt); if (luck > 0.96) return null; if (keepOff(x, z) < free) return null; const thick = share(x, z) * (luck < share(x, z) && green ? green(x, z) : 1); if (luck > thick) return null; const y = height(x, z); if (wet(x, z, y, over) || !(luck <= thick * step(spread, spread * 0.4, y - low) * stays(x, z, y))) return null; return { x, z, y, id: id(i, j), luck, ...more(i, j, x, z) }; };
  const treesAt = (x, z) => { const share = (wooded ? wooded(x, z) : step(0.40, 0.66, wood(x, z) + 0.30 * (bars.life - 0.75))) * 0.92 * woods; if (!kinds) return share; const { trees: leafy, wet: rain } = kinds(x, z); return Math.max(share, 0.92 * rain) * leafy; };
  const trees = plants && createField({ from, cell: 9.5, reach: 950, seed: 70, make: grown(210, 1.4, treesAt, 12, 71, (i, j) => ({ r: 3 + 2.6 * hash(i, j, 72) })) });
  const bushes = plants && createField({ from, cell: 7, reach: 150, seed: 80, make: grown(260, 0.7, (x, z) => step(0.30, 0.6, wood(x, z) + 0.2 * (bars.life - 0.75)) * (kinds ? 0.5 + 0.45 * kinds(x, z).wet : 0.5) * shrubs, 3, 81, (i, j, x, z) => ({ r: (0.4 + 0.7 * hash(i, j, 82)) * (kinds ? 1 + 1.3 * kinds(x, z).wet : 1) })) });
  // (No boulders in a drowned land: they have sunk.)
  // (Reeds: thick at the edge of the water, a few tufts further up, none where it is deep or on a mountain's side.)
  const tuft = (x, z, i, j) => { const luck = hash(i, j, 91); if (luck > 0.8 || keepOff(x, z) < 1) return null; const patch = step(0.46, 0.60, cloudy(x / 7 + a, z / 7, 8, 3)), lawn = step(0.40, 0.54, cloudy(x / 19 - a, z / 19, 12, 2)); if (luck > Math.max(patch, lawn)) return null; const y = height(x, z), up = y - water(x, z), edge = step(-0.36, -0.12, up) * (1 - step(0.25, 0.7, up)), high = step(0.35, 0.7, up); if (luck > 0.75 * edge * patch + 0.6 * high * lawn || steep(x, z, y) > 0.3) return null; const by = edge > high; return { x, z, y: y - 0.03, id: id(i, j), luck, r: (by ? 0.55 : 0.7) + 0.5 * hash(i, j, 92), tall: by ? 1.5 + 1.9 * hash(i, j, 93) ** 1.5 : 0.45 + 0.5 * hash(i, j, 93) }; };
  const grass = plants && !grassy ? createField({ from, cell: 60, reach: 1, make: () => null }) : plants && reeds ? createField({ from, cell: 0.62, reach: 40, seed: 90, make: tuft }) : plants && createField({ from, cell: 0.62, reach: 34, seed: 90, make: grown(260, kinds ? 2.4 : 0.9, (x, z) => step(0.22, 0.5, cloudy(x / 11 + a, z / 11, 8, 3) + 0.35 * (bars.life - 0.6)) * (kinds ? 1 - 0.9 * kinds(x, z).wet : 1), 1, 91, (i, j) => ({ r: 0.8 + 0.7 * hash(i, j, 92), tall: 0.55 + 0.7 * hash(i, j, 93) })) });
  const all = { pebbles, small, middle, big, ...(plants ? { trees, bushes, grass } : {}) };
  // (Where something has come down nothing stands: { x, z, r }, or null.)
  let hole = null; for (const one of [middle, big, trees, bushes]) if (one) { const { round } = one; one.round = (...how) => { const rows = round(...how); return hole ? rows.filter(({ x, z, r }) => Math.hypot(x - hole.x, z - hole.z) > hole.r + r * 0.8) : rows; }; }
  return {
    fields: all, set hole(where) { hole = where; },
    /** How thickly trees stand round a place, 0 to 1, whether one stands just there or not; null where nothing grows at all. */
    thick: plants ? (x, z) => { const share = Math.min(1, treesAt(x, z) + (kinds ? 0.8 * kinds(x, z).firs * (wooded ? wooded(x, z) : 1) : 0)) * (green ? green(x, z) : 1); if (share < 0.02 || keepOff(x, z) < 12) return 0; const y = height(x, z); return wet(x, z, y, 1.4) ? 0 : share * step(210, 84, y - low) * Math.max(0, stays(x, z, y)); } : null,
    /** Everything round x, z is worked out, for as long as `until` says. True when there is nothing left to do. */
    work(x, z, until, clock) { let done = true; for (const one of [pebbles, small, ...(plants ? [grass] : []), middle, ...(plants ? [bushes, trees] : []), big]) if (!one.work(x, z, until, clock)) { done = false; break; } return done; },
    /** Whether a place { x, y, z } is in a crown or a bush, or so near that its leaves fill the picture. */
    leaves: ({ x, y, z }) => Boolean(plants) && (trees.round(x, z, 7).some((one) => Math.hypot(one.x - x, (one.y + one.r * 1.5 - y) * 0.8, one.z - z) < one.r * 1.1 + 0.6) || bushes.round(x, z, 2).some((one) => Math.hypot(one.x - x, one.y + one.r * 0.5 - y, one.z - z) < one.r + 0.4)),
    /** Out of the way of the stones and trunks that stop somebody: solid.js's `clear`, for what isn't in its squares. */
    clear(x, z, r = WIDE) {
      const near = [...big.round(x, z, 14).map((one) => [one, one.r * 0.86]), ...middle.round(x, z, 5).filter((one) => one.r > BLOCKS).map((one) => [one, one.r * 0.86]), ...(plants ? trees.round(x, z, 3).map((one) => [one, one.r * 0.07]) : [])];
      for (let again = 0; again < 4; again += 1) { let moved = false; for (const [one, w] of near) { const dx = x - one.x, dz = z - one.z, d = Math.hypot(dx, dz); if (d < w + r - 1e-6 && d > 1e-9) { x = one.x + (dx / d) * (w + r); z = one.z + (dz / d) * (w + r); moved = true; } } if (!moved) break; } return { x, z };
    },
  };
};
