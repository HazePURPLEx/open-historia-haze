/*! Open Historia — made worlds: where gliders rest © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `perches`: places said one by one, [x, y, z, which way they look]. `on`: { shape: [[x, y, z, which way], …] }: the same places on every such shape that stands there (a city's `marks`, a world's `finds`), in the shape's own metres.
// `rails`: { every, within: [x, z, r] }: along the rails of a city's squares and ways, on every so many-th piece. `tops`: { shapes: a pattern of names, many, high: [least, most], within: [x, z, r] if not everywhere }: the highest spot of any such shape, found in its own net of points (ruins, columns).
// `cliffs`: { at: [x, z], r, high: [least, most], many }: edges of rock over the sea, looked for in the land once, before he walks.
import { hash } from "../noise.js";

const standing = (say) => [...(say.city?.marks || []).map(({ shape, at, y = 0, turn = 0, wide = 1, tall = wide }) => ({ shape, x: at[0], y, z: at[1], turn, wide, tall })), ...(say.finds || []).map(({ shape, at, y = null, turn = 0, size = 1 }) => ({ shape, x: at[0], y, z: at[1], turn: (turn * Math.PI) / 180, wide: size, tall: size }))];
export const perchesOf = ({ perches = [], on = null, within = null, rails = null, tops = null, cliffs = null }, { say, land, rows }) => {
  const all = perches.map((one) => [...one]), near = (x, z) => !within || Math.hypot(x - within[0], z - within[1]) < within[2];
  if (on) for (const { shape, x, y, z, turn, wide, tall } of standing(say)) for (const [a, b, c, way = 0] of on[shape] || []) { const s = Math.sin(turn), k = Math.cos(turn), px = x + (a * k - c * s) * wide, pz = z + (a * s + c * k) * wide; if (near(px, pz)) all.push([px, (y ?? land.height(x, z)) + b * tall, pz, turn + way]); }
  if (rails && land?.city) for (const [n, [x, z, turn]] of land.city.rails.entries()) if (n % rails.every === 0 && Math.hypot(x - rails.within[0], z - rails.within[1]) < rails.within[2]) { const along = (hash(n, 4, 77) - 0.5) * 2.6; all.push([x + Math.cos(turn) * along, 1.09, z + Math.sin(turn) * along, turn + (hash(n, 5, 77) < 0.3 ? Math.PI : 0)]); }
  if (tops && rows) {
    const known = new Map(), top = (shape) => { if (!known.has(shape)) { const row = rows()[shape]; if (!row) return null; const g = row.make(1), p = g.attributes.position, n = g.attributes.normal; let best = null; for (let k = 0; k < p.count; k += 1) if (n.getY(k) > 0.6 && (!best || p.getY(k) > best[1])) best = [p.getX(k), p.getY(k), p.getZ(k)]; known.set(shape, best); g.dispose(); } return known.get(shape); };
    // (So many of them, spread over all that stand there.)
    const fits = standing(say).filter(({ shape, x, z }) => tops.shapes.test(shape) && (!tops.within || Math.hypot(x - tops.within[0], z - tops.within[1]) < tops.within[2])), step = Math.max(1, fits.length / tops.many);
    for (let n = 0; Math.floor(n) < fits.length; n += step) { const { shape, x, y, z, turn, wide, tall } = fits[Math.floor(n)], at = top(shape); if (!at) continue; const s = Math.sin(turn), k = Math.cos(turn), high = (y ?? land.height(x, z)) + at[1] * tall; if (high < tops.high[0] || high > tops.high[1]) continue; all.push([x + (at[0] * k - at[2] * s) * wide, high - 0.01, z + (at[0] * s + at[2] * k) * wide, hash(Math.floor(n), 6, 77) * 6.28]); }
  }
  if (cliffs && land) {
    const { at, r, high, many } = cliffs, sea = say.sea?.at ?? 0; let found = 0;
    for (let n = 0; n < many * 40 && found < many; n += 1) {
      const a = hash(n, 1, 77) * Math.PI * 2, d = r * Math.sqrt(hash(n, 2, 77)), x = at[0] + Math.cos(a) * d, z = at[1] + Math.sin(a) * d, y = land.height(x, z); if (y < sea + high[0] || y > sea + high[1]) continue;
      // (An edge: level where it sits, and a few steps on in one direction it falls away.)
      let best = 0, way = 0; for (let k = 0; k < 8; k += 1) { const w = (k * Math.PI) / 4, drop = y - land.height(x + Math.sin(w) * 2.4, z - Math.cos(w) * 2.4), step = y - land.height(x + Math.sin(w) * 0.5, z - Math.cos(w) * 0.5); if (Math.abs(step) < 0.32 && drop > best) { best = drop; way = w; } }
      if (best > 1.5) { all.push([x, y - 0.02, z, way + (hash(n, 3, 77) - 0.5) * 1.6]); found += 1; }
    }
  }
  return all;
};
