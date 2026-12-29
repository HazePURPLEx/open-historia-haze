/*! Open Historia — what he walks on at his space port on the Earth, and what stops him and his ship there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Worked out from the very shapes that are drawn (walk/solid.js). Its field is flat, with a kerb round it that he steps over; he can't fall into a pit; and what the wind has laid down there he walks over. Pure, in the port's own metres (plan.js).
import { roofsOf } from "../land/lie.js";
import { smooth } from "../open/height.js";
import { createSolid } from "../walk/solid.js";
import { laidAt } from "./launchPlan.js";
import { BERTHS, fieldOf, offField, PIT, roadHigh, roadMid, ROAD_FROM } from "./plan.js";
import { PORT } from "./stuff.js";

const PART = 24000, KERB = 0.35, OUT = 6.4, WIDE = 5.5, CELL = 1;
const moved = (position, x, z) => { if (!x && !z) return position; const to = new Float32Array(position); for (let n = 0; n < to.length; n += 3) { to[n] += x; to[n + 2] += z; } return to; };
const wallsOf = (line, high) => { const position = [], index = []; line.forEach(([ax, az], n) => { const [bx, bz] = line[(n + 1) % line.length], at = position.length / 3; position.push(ax, 0, az, bx, 0, bz, bx, high, bz, ax, high, az); index.push(at, at + 1, at + 2, at, at + 2, at + 3); }); return { position, index, stuff: new Float32Array((position.length / 3) * 4) }; };
/** `parts`: [{ name, shape, x, z }], its shapes and where each stands; `freighters`: how many lie there; `trees`: [[x, z]]; `cars`: [[x, z, turn, half its length, half its width]]; `launch`: it is his launch site, which has no pits and no kerb. A generator, a part of it at a step; it gives
    { floor(x, z, land), stands(x, z), clear, over, on }: how high he stands there, `land` how high the land is; how high the top of what stands there is; and the rest as solid.js has it. */
export const createStands = function* ({ parts, freighters, trees = [], cars = [], launch = false }) {
  const field = fieldOf(freighters), solid = createSolid(), lying = new Map(), at = launch ? [] : BERTHS.slice(0, Math.max(1, freighters)), keyOf = (i, j) => (i + 2048) * 4096 + j + 2048;
  // (Sand and snow lie on it in low banks: how high, for every metre.)
  const laid = (p, a, b, c) => { const u = [0, 1, 2].map((k) => p[b + k] - p[a + k]), v = [0, 1, 2].map((k) => p[c + k] - p[a + k]), many = Math.max(1, Math.ceil(Math.hypot(...u) / 0.5)), more = Math.max(1, Math.ceil(Math.hypot(...v) / 0.5)); for (let n = 0; n <= many; n += 1) for (let m = 0; m <= more * (1 - n / many); m += 1) { const s = n / many, t = m / more, key = keyOf(Math.round((p[a] + u[0] * s + v[0] * t) / CELL), Math.round((p[a + 2] + u[2] * s + v[2] * t) / CELL)), y = p[a + 1] + u[1] * s + v[1] * t; if (y > (lying.get(key) || 0)) lying.set(key, y); } };
  const roofs = yield* roofsOf(parts.map(({ shape, x = 0, z = 0 }) => (x || z ? { shape: { attributes: { position: { array: moved(shape.attributes.position.array, x, z) } }, index: shape.index } } : { shape })));
  for (const { name, shape, x = 0, z = 0 } of parts) {
    if (name === "field") continue; const position = moved(shape.attributes.position.array, x, z), stuff = shape.attributes.stuff.array, all = shape.index.array, index = []; const put = () => { solid.add({ position, stuff, index }); index.length = 0; };
    for (let n = 0; n < all.length; n += 3) { const a = all[n], b = all[n + 1], c = all[n + 2]; if (stuff[a * 4] === PORT.lying) laid(position, a * 3, b * 3, c * 3); else if (Math.min(position[a * 3 + 1], position[b * 3 + 1], position[c * 3 + 1]) < 8) { index.push(a, b, c); if (index.length > PART) { put(); yield; } } } put(); yield;
  }
  for (const [X, V] of at) solid.add(wallsOf([[X + PIT.x0, V - PIT.z], [X + PIT.x1, V - PIT.z], [X + PIT.x1, V + PIT.z], [X + PIT.x0, V + PIT.z]], 4)); for (const [x, z] of trees) solid.post(x, z, 0.3, 5);
  for (const [x, z, turn, long, wide] of cars) { const c = Math.cos(turn), s = Math.sin(turn); solid.add(wallsOf([[-long, -wide], [long, -wide], [long, wide], [-long, wide]].map(([u, w]) => [x + u * c + w * s, z - u * s + w * c]), 1.45)); } yield;
  const bank = (x, z) => { const i = Math.floor(x / CELL), j = Math.floor(z / CELL), s = x / CELL - i, t = z / CELL - j, y = (m, n) => lying.get(keyOf(i + m, j + n)) || 0; return (y(0, 0) * (1 - s) + y(1, 0) * s) * (1 - t) + (y(0, 1) * (1 - s) + y(1, 1) * s) * t; }, inPit = (x, z, by = 0) => at.some(([X, V]) => x > X + PIT.x0 - by && x < X + PIT.x1 + by && Math.abs(z - V) < PIT.z + by);
  return {
    solid, /** Whether it is there that he stands on what is the port's, and not on the land. */ on: (x, z) => (launch ? laidAt(x, z) : offField(x, z, field) < OUT) || (z > ROAD_FROM && Math.abs(x - roadMid(z)) < WIDE + 0.4),
    floor(x, z, land) {
      if (launch && z <= ROAD_FROM) return Math.max(laidAt(x, z) ? 0.08 : -1e9, land(x, z)) + bank(x, z);
      const off = offField(x, z, field), here = land(x, z), kerb = KERB * smooth(-1.2, 0, off); let y = kerb + (here - kerb) * smooth(5, OUT, off); if (off < 5) y += bank(x, z);
      if (z > ROAD_FROM) { const mid = roadMid(z), much = smooth(WIDE + 0.4, WIDE, Math.abs(x - mid)); if (much > 0) y += (Math.max(y, roadHigh(z, land)) - y) * much; } return y;
    },
    /** (No ship sets down in a pit or on the edge of one.) */ stands: (x, z) => Math.max(roofs.roof(x, z), inPit(x, z, 3) ? 3 : 0),
  };
};
