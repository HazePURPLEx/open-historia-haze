/*! Open Historia — made worlds: where birds sit © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `perches`: places said one by one, [x, y, z, which way they look]. `on`: { shape: [[x, y, z, which way], …] }: the same places on every such shape that stands there (a city's `marks`, a world's `finds`), in the shape's own metres.
// `cliffs`: { at: [x, z], r, high: [least, most], many }: edges of rock over the sea, looked for in the land once, before he walks.
import { hash } from "../noise.js";

const standing = (say) => [...(say.city?.marks || []).map(({ shape, at, y = 0, turn = 0, wide = 1, tall = wide }) => ({ shape, x: at[0], y, z: at[1], turn, wide, tall })), ...(say.finds || []).map(({ shape, at, y = null, turn = 0, size = 1 }) => ({ shape, x: at[0], y, z: at[1], turn: (turn * Math.PI) / 180, wide: size, tall: size }))];
export const perchesOf = ({ perches = [], on = null, within = null, cliffs = null }, { say, land }) => {
  const all = perches.map((one) => [...one]), near = (x, z) => !within || Math.hypot(x - within[0], z - within[1]) < within[2];
  if (on) for (const { shape, x, y, z, turn, wide, tall } of standing(say)) for (const [a, b, c, way = 0] of on[shape] || []) { const s = Math.sin(turn), k = Math.cos(turn), px = x + (a * k - c * s) * wide, pz = z + (a * s + c * k) * wide; if (near(px, pz)) all.push([px, (y ?? land.height(x, z)) + b * tall, pz, turn + way]); }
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
