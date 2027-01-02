/*! Open Historia — made worlds in the game: flat land laid round a globe © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A description is of flat land without an end, and a world of the game is a ball. So the ball is covered with charts, small flat pieces that each touch it in their middle: sixteen along each side of
// the cube the globe is cut from (open/tiles.js). In each lies a part of that flat land of its own, far from all others. Where two charts meet, over some kilometres, one goes over into the other.
// A chart reaches four degrees from its middle: a circle on it is a circle on the ground but for one part in two hundred. Pure.
import { faceAt, middleOf } from "../../open/tiles.js";

const CUT = 4, MANY = 2 ** CUT, OUT = [0, 0, 0], Q = Math.PI / 4;
export const chartsOf = (radius) => {
  const wide = (radius * Math.PI) / 2 / MANY, band = Math.min(3000, wide * 0.12), apart = Math.ceil((wide * 8) / 1024) * 1024, charts = new Array(6 * MANY * MANY).fill(null), beside = new Array(charts.length).fill(null);
  const chart = (id) => {
    if (charts[id]) return charts[id]; const m = middleOf(Math.floor(id / MANY / MANY), CUT, Math.floor(id / MANY) % MANY, id % MANY), l = Math.hypot(m[0], m[2]), east = [m[2] / l, 0, -m[0] / l];
    // (South is east turned about the middle: the globe has x to the right of its first face, y to the north.)
    const south = [m[1] * east[2] - m[2] * east[1], m[2] * east[0] - m[0] * east[2], m[0] * east[1] - m[1] * east[0]].map((v) => -v); return (charts[id] = { id, m, east, south, x: (id % 40) * apart, z: Math.floor(id / 40) * apart });
  };
  const near = (id) => { if (beside[id]) return beside[id]; const { m } = chart(id), least = Math.cos((2.1 * wide) / radius), all = []; for (let n = 0; n < charts.length; n += 1) { const one = chart(n); if (one.m[0] * m[0] + one.m[1] * m[1] + one.m[2] * m[2] > least) all.push(one); } return (beside[id] = all); };
  const cell = (x, y, z) => { faceAt(x, y, z, 1, OUT, true); const to = (v) => Math.max(0, Math.min(MANY - 1, Math.floor(((v / Q + 1) / 2) * MANY))); return (OUT[0] * MANY + to(OUT[1])) * MANY + to(OUT[2]); };
  const found = { many: 0, id: [0, 0, 0, 0], x: [0, 0, 0, 0], z: [0, 0, 0, 0], much: [0, 0, 0, 0] }, offs = new Float64Array(64);
  const put = (one, x, y, z, much) => { const up = one.m[0] * x + one.m[1] * y + one.m[2] * z, n = found.many; found.id[n] = one.id; found.x[n] = one.x + ((one.east[0] * x + one.east[1] * y + one.east[2] * z) / up) * radius; found.z[n] = one.z + ((one.south[0] * x + one.south[1] * y + one.south[2] * z) / up) * radius; found.much[n] = much; found.many += 1; };
  return {
    wide, band, chart,
    /** Where a place of the globe, one long, lies in the flat land: { many, id, x, z, much }, the first `many` of each, how much it counts for each chart, all together 1. The nearest chart is the first. The same object each time. */
    at(x, y, z) {
      const all = near(cell(x, y, z)); let least = Infinity, best = 0; for (let n = 0; n < all.length; n += 1) { const { m } = all[n], dx = x - m[0], dy = y - m[1], dz = z - m[2], off = Math.sqrt(dx * dx + dy * dy + dz * dz) * radius; offs[n] = off; if (off < least) { least = off; best = n; } }
      found.many = 0; let sum = 1; put(all[best], x, y, z, 1); for (let n = 0; n < all.length && found.many < 4; n += 1) { if (n === best) continue; const t = 1 - (offs[n] - least) / band; if (t <= 0) continue; const much = t * t * (3 - 2 * t); put(all[n], x, y, z, much); sum += much; } for (let n = 0; n < found.many; n += 1) found.much[n] /= sum; return found;
    },
    /** The place on the globe, one long, of a point of the flat land in that chart, into `out`. */
    back(id, x, z, out) { const one = chart(id), a = (x - one.x) / radius, b = (z - one.z) / radius, l = 1 / Math.sqrt(1 + a * a + b * b); for (let n = 0; n < 3; n += 1) out[n] = (one.m[n] + one.east[n] * a + one.south[n] * b) * l; return out; },
  };
};
