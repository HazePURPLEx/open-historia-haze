/*! Open Historia — made worlds: paved ways over an island © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. A way is laid piece by piece over the land as it lies, so that nobody has to say how high anything is: each piece a little over the ground under it and never more than a step higher than the one before.
import { createLand } from "./land.js";
import { hash } from "./noise.js";

/** Lays ways over the land of a description (its `seed`, `base`, `sea`, `land` and `finds` with `flat`; nothing else of it is asked). */
export const createWaysOver = (say) => {
  const land = createLand({ ...say, ground: [], grows: [], treads: [] });
  return {
    land,
    /** `along`: [[x, z], …], rounded at its corners; `piece`: the shape, `kinds` of it, `long` metres each, `half` as wide; `over`: how far over the ground, `rise`: the highest step. Ends given as `from` and `to` are kept to. Gives { finds, treads, line: [[x, y, z, turn], …], bed }: `bed` is the ground under it, to be put into the description's `land` (landIsles.js `way`), so that no hill covers it. */
    lay({ along, piece = "flags", kinds = 3, long = 1.5, half = 1.4, over = 0.07, rise = 0.24, edge = 3.5, from = null, to = null, seed = 1 }) {
      let line = along; for (let n = 0; n < 3; n += 1) line = line.flatMap((p, k) => { const q = line[k + 1]; return q ? [...(k ? [] : [p]), ...[0.25, 0.75].map((t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t])] : [p]; });
      const all = line.slice(1).reduce((sum, p, k) => sum + Math.hypot(p[0] - line[k][0], p[1] - line[k][1]), 0), many = Math.max(1, Math.round(all / long)), step = all / many, spots = []; let run = 0, k = 1;
      for (let n = 0; n < many; n += 1) { const want = (n + 0.5) * step; let l = Math.hypot(line[k][0] - line[k - 1][0], line[k][1] - line[k - 1][1]); while (run + l < want && k < line.length - 1) { run += l; k += 1; l = Math.hypot(line[k][0] - line[k - 1][0], line[k][1] - line[k - 1][1]); } const t = (want - run) / l, dx = line[k][0] - line[k - 1][0], dz = line[k][1] - line[k - 1][1]; spots.push([line[k - 1][0] + dx * t, 0, line[k - 1][1] + dz * t, Math.atan2(dx, -dz)]); }
      // (How high each lies: over the highest ground under it, then smoothed so far that no step is too high.)
      for (const p of spots) { const c = Math.cos(p[3]), s = Math.sin(p[3]); p[1] = Math.max(...[[0, 0], [half, 0], [-half, 0], [0, step / 2], [0, -step / 2]].map(([a, b]) => land.height(p[0] + a * c - b * s, p[2] + a * s + b * c))) + over; }
      if (from !== null) spots[0][1] = from; if (to !== null) spots.at(-1)[1] = to; for (let round = 0; round < 400; round += 1) { let moved = false; for (let n = 1; n < spots.length; n += 1) { const d = spots[n][1] - spots[n - 1][1]; if (Math.abs(d) <= rise + 1e-6) continue; moved = true; const off = (Math.abs(d) - rise) * Math.sign(d), low = n === 1 && from !== null, high = n === spots.length - 1 && to !== null; if (low && !high) spots[n][1] -= off; else if (high && !low) spots[n - 1][1] += off; else { spots[n][1] -= off / 2; spots[n - 1][1] += off / 2; } } if (!moved) break; }
      const xs = spots.map((p) => p[0]), zs = spots.map((p) => p[2]), wide = half + edge + 1.5, end = (p, s) => [p[0] + Math.sin(p[3]) * s, p[1] - 0.09, p[2] - Math.cos(p[3]) * s];
      return { bed: { shape: "way", line: [end(spots[0], -step), ...spots.map((p) => end(p, 0)), end(spots.at(-1), step)], half: half + 0.35, edge, box: [Math.min(...xs) - wide, Math.min(...zs) - wide, Math.max(...xs) + wide, Math.max(...zs) + wide] }, line: spots, finds: spots.map(([x, y, z, turn], n) => ({ shape: `${piece}${kinds ? Math.floor(hash(n, 3, seed) * kinds) : ""}`, at: [x, z], y, turn: (turn * 180) / Math.PI + (hash(n, 5, seed) < 0.5 ? 180 : 0) })), treads: spots.map(([x, y, z, turn]) => ({ at: [x, z], half: [half, step / 2 + 0.02], turn, y })) };
    },
  };
};
/** The bed of a long way in pieces of `many` lengths, each with a box of its own: the same ground, but what lies away from a way that winds round half an island is found much sooner. */
export const bedParts = ({ line, half, edge, shape }, many = 9) => {
  const wide = half + edge + 1.2, parts = []; for (let n = 0; n < line.length - 1; n += many) { const own = line.slice(n, n + many + 1); if (own.length < 2) break; const xs = own.map((p) => p[0]), zs = own.map((p) => p[2]); parts.push({ shape, half, edge, joins: n > 0, line: own, box: [Math.min(...xs) - wide, Math.min(...zs) - wide, Math.max(...xs) + wide, Math.max(...zs) + wide] }); }
  return parts;
};
