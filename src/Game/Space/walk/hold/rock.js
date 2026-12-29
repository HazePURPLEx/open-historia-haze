/*! Open Historia — the canyon the Hurn have cut their holds into: its walls, its floor and the tableland © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Nets of points for ../stuff.js, `stuff` = [kind, how far the rock there is dressed by hand (0 to 1), metres along the canyon, height]. Fine where the city is, coarse far off.
import { BufferAttribute, BufferGeometry, Color } from "three";
import { hash, mix, step } from "../../ground/land.js";
import { HOLD_KIND, HUES } from "./look.js";
import { axis, BEDS, built, bulge, CITY, cloud, dip, FAR, half, LANDING, LEDGES, profile, RING, rough, TOP } from "./plan.js";

/** A net of `nu` by `nv` places, `at(i, j)` = [x, y, z, how far dressed, u, v]. `flip`: seen from its other side. */
const net = (nu, nv, at, kind, hex, flip) => {
  const many = (nu + 1) * (nv + 1), pos = new Float32Array(many * 3), nor = new Float32Array(many * 3), tint = new Float32Array(many * 3), stuff = new Float32Array(many * 4), index = new Uint32Array(nu * nv * 6), c = new Color(hex); let k = 0;
  for (let j = 0; j <= nv; j += 1) for (let i = 0; i <= nu; i += 1) { const o = j * (nu + 1) + i, [x, y, z, dressed, u, v] = at(i, j); pos.set([x, y, z], o * 3); tint.set([c.r, c.g, c.b], o * 3); stuff.set([kind, dressed, u, v], o * 4); }
  for (let j = 0; j < nv; j += 1) for (let i = 0; i < nu; i += 1) { const a = j * (nu + 1) + i, b = a + 1, d = a + nu + 1, e = d + 1; index.set(flip ? [a, e, b, a, d, e] : [a, b, e, a, e, d], k); k += 6; }
  // (Which way each place faces: the mean of what meets there, by size.)
  for (let n = 0; n < index.length; n += 3) { const [a, b, d] = [index[n] * 3, index[n + 1] * 3, index[n + 2] * 3], ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[d] - pos[a], vy = pos[d + 1] - pos[a + 1], vz = pos[d + 2] - pos[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const o of [a, b, d]) { nor[o] += x; nor[o + 1] += y; nor[o + 2] += z; } }
  for (let n = 0; n < nor.length; n += 3) { const l = Math.hypot(nor[n], nor[n + 1], nor[n + 2]) || 1; nor[n] /= l; nor[n + 1] /= l; nor[n + 2] /= l; }
  const g = new BufferGeometry(); for (const [name, rows, size] of [["position", pos, 3], ["normal", nor, 3], ["tint", tint, 3], ["stuff", stuff, 4]]) g.setAttribute(name, new BufferAttribute(rows, size)); g.setIndex(new BufferAttribute(index, 1)); return g;
};
/** The rock of one side at z, for whoever stands something against it: how far the wall's foot lies from the middle. */
const footAt = (z, side) => half(z) - bulge(z, side);
// How the points of an outline are shared out over its pieces: [piece, how many]. The last piece is the tableland.
const FLAT = 7, AWAY = [3, 8, 18, 40, 85, 170, 330, 620, 1100, 2000, 3600];
/** The heights at which a face from y0 to y1 has points: just under and just over the edge of every bed, and between them no further apart than `gap`; as shares of the whole. */
const heights = (y0, y1, gap) => { const cuts = [y0, ...BEDS.map(([y]) => y).filter((y) => y > y0 + 1 && y < y1 - 1), y1], out = [0]; for (let n = 1; n < cuts.length; n += 1) { const a = cuts[n - 1] + (n > 1 ? 0.10 : 0), b = cuts[n] - (n < cuts.length - 1 ? 0.10 : 0), many = Math.max(1, Math.ceil((b - a) / gap)); if (n > 1) out.push((a - y0) / (y1 - y0)); for (let k = 1; k <= many; k += 1) out.push((mix(a, b, k / many) - y0) / (y1 - y0)); } return out.slice(0, -1); };
const wall = (side, z0, z1, pace, thin = 1) => {
  const rows = Math.round((z1 - z0) / pace), tops = [0, ...LEDGES.map(([y]) => y), TOP], share = [0, 1, 2, 3, 4, 5, 6].map((n) => (n % 2 ? Array.from({ length: thin > 1 ? 2 : FLAT }, (_, k) => k / (thin > 1 ? 2 : FLAT)) : heights(tops[n / 2], tops[n / 2 + 1], 1.35 * thin))), sum = share.reduce((all, row) => all + row.length, 0), lines = [];
  for (let i = 0; i <= rows; i += 1) {
    const z = z0 + i * pace, line = profile(z, side), foot = footAt(z, side), mid = axis(z), here = [], put = (out, y, dressed, off = 0) => here.push([mid + side * (foot + out - off), y, z, dressed, z, y]);
    const wild = 1 - Math.max(built(z, side, 0), step(-110, -140, z) * step(-250, -225, z));
    for (let n = 0; n < share.length; n += 1) { const [a0, y0] = line[n], [a1, y1, level, flat] = line[n + 1]; const low = dip(z, side); for (let k = 0; k < share[n].length; k += 1) {
      const t = share[n][k], w = mix(y0, y1, t), y = w - low * Math.min(1, t * 6, (1 - t) * 6), out = mix(a0, a1, t), under = level < 3 ? built(z, side, level) : 0;
      // (Under a hold the rock is cut smooth; on a ledge one walks, so it is level; loose rock lies at the foot where nobody has cleared it.)
      if (flat) { const on = built(z, side, level), edge = Math.min(1, k / 1.5); put(out, y0 + (1 - on) * (1.6 * cloud(z / 9, out / 7, 341, 2) + 0.3 * k), on, k ? 0 : rough(z, y0 - 0.4, side, Math.max(on, 0.5)) * (1 - edge)); continue; }
      const dressed = under * (level === 0 ? 0.96 : 0.9) * step(0, 3, y - y0 + (n ? 0 : 3)), scree = wild * Math.max(0, 1 - y / (3 + 6 * cloud(z / 31, side, 342, 2))) * 4; put(out, y, dressed, rough(z, w, side, dressed) + scree * (0.35 + 1.3 * cloud(z / 3.1, y / 2.4, 343, 2)));
    } }
    const [far] = line.at(-1), lip = here.at(-1); put(far, TOP, 0, rough(z, TOP - 1, side)); for (const more of AWAY) { const w = step(0, 300, more); put(far + more, TOP + 5 * (cloud(z / 60, more / 60 + side * 9, 344, 3) - 0.35) * step(0, 25, more) + w * 190 * Math.max(0, cloud(z / 620 + 3, more / 700 + side * 5, 345, 4) - 0.52) * 2.6, 0, 0); } lines.push(here); if (!lip) break;
  }
  return net(rows, sum + AWAY.length, (i, j) => lines[i][j], HOLD_KIND.rock, HUES.rock, side < 0);
};
/** The floor, from wall to wall: hard ground with sand blown over it, level where the city stands. */
const floor = (z0, z1, pace, across) => net(Math.round((z1 - z0) / pace), across, (i, j) => {
  const z = z0 + i * pace, w = Math.max(footAt(z, -1), footAt(z, 1)) + 14, x = axis(z) + ((j / across) * 2 - 1) * w, city = step(CITY[0] - 30, CITY[0], z) * step(LANDING.z + 44, LANDING.z + 34, z), ring = Math.hypot(x - axis(RING.z), z - RING.z) < RING.r + 1.4, land = Math.hypot(x - axis(LANDING.z), z - LANDING.z) < LANDING.r, poured = Math.abs(x - axis(z)) < 3.4 && z > -124 && z < 124;
  return [x, (ring ? -4 : land || poured ? -1 : -0.03) + (1 - city) * (3.4 * cloud(z / 41, x / 23, 351, 3) - 1.2), z, city, x - axis(z), z];
}, HOLD_KIND.ground, HUES.sand, false);
/** { near: what is drawn with shadows, far: what lies far off }. */
export const canyon = () => {
  const [z0, z1] = [-268, 400], near = [], far = []; for (const side of [-1, 1]) { near.push(wall(side, z0, z1, 1.1)); far.push(wall(side, FAR[0], z0, 5.6, 3), wall(side, z1, FAR[1], 5, 3)); }
  near.push(floor(z0, z1, 1.25, 110)); far.push(floor(FAR[0], z0, 8, 16), floor(z1, FAR[1], 7, 16)); return { near, far };
};
export { LEDGES };
/** Where broken rock lies: at the foot of the walls, most of it where nobody has built, and a little on the ledges nobody uses. */
export const fallen = () => { const out = []; for (let n = 0; n < 1500; n += 1) { const side = n % 2 ? 1 : -1, z = -120 + 510 * hash(n, 1, 411), wild = 1 - built(z, side, 0); if (hash(n, 2, 411) > 0.10 + 0.9 * wild) continue; const big = 0.35 + 5.5 * hash(n, 3, 411) ** 5, away = 1.5 + 17 * hash(n, 4, 411) ** 2.2 * (big > 2 ? 0.6 : 1), x = axis(z) + side * (footAt(z, side) - away - big * 0.2); if (Math.hypot(x - axis(RING.z), z - RING.z) < RING.r + 9 || Math.hypot(x - axis(LANDING.z), z - LANDING.z) < LANDING.r + 6 || Math.abs(x - axis(z)) < 16) continue; out.push({ kind: n % 3, x, y: big * 0.12, z, turn: 6.28 * hash(n, 5, 411), s: big }); } return out; };
