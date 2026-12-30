/*! Open Historia — what of a station is solid, worked out from the very plates it is drawn in © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Every people builds in its own shape (LOOKS of look.js): each cell of space round a station knows how far the nearest plate is, so that a ship goes round what one sees there and through what is open.
// In metres, up is z, as the plates are made (rings.js). Worked out a little at a time while he flies up to it: `work(ms)`; `finish()` where it is needed at once.
import { Box3 } from "three";

const PAD = 40, FAR = 63, HALF = 2; // (How much room round it is counted, how far off is still told apart, and how many steps a metre has.)
const TAU = Math.PI * 2, clamp = (v, low, high) => Math.max(low, Math.min(high, v));

// The space round `shapes`, cut into cells `cell` wide: { off(x, y, z), … }, how far the nearest plate is from there, below 0 within. A generator, for it takes its time.
function* spaceOf(shapes, cell) {
  const box = new Box3(); for (const shape of shapes) { shape.computeBoundingBox(); box.union(shape.boundingBox); } box.expandByScalar(PAD + cell);
  const { min, max } = box, X = Math.ceil((max.x - min.x) / cell) + 1, Y = Math.ceil((max.y - min.y) / cell) + 1, Z = Math.ceil((max.z - min.z) / cell) + 1, XY = X * Y, all = XY * Z, is = new Uint8Array(all);
  // Where a plate is: 1.
  let done = 0;
  for (const shape of shapes) {
    const p = shape.attributes.position.array, order = shape.index?.array, many = order ? order.length : p.length / 3;
    for (let n = 0; n < many; n += 3) {
      const a = (order ? order[n] : n) * 3, b = (order ? order[n + 1] : n + 1) * 3, c = (order ? order[n + 2] : n + 2) * 3, x = (p[a] - min.x) / cell + 0.5, y = (p[a + 1] - min.y) / cell + 0.5, z = (p[a + 2] - min.z) / cell + 0.5, ux = (p[b] - p[a]) / cell, uy = (p[b + 1] - p[a + 1]) / cell, uz = (p[b + 2] - p[a + 2]) / cell, vx = (p[c] - p[a]) / cell, vy = (p[c + 1] - p[a + 1]) / cell, vz = (p[c + 2] - p[a + 2]) / cell;
      const steps = Math.max(1, Math.ceil(Math.sqrt(Math.max(ux * ux + uy * uy + uz * uz, vx * vx + vy * vy + vz * vz, (ux - vx) ** 2 + (uy - vy) ** 2 + (uz - vz) ** 2)) * 2));
      for (let j = 0; j <= steps; j += 1) for (let k = 0; k <= steps - j; k += 1) { const s = j / steps, t = k / steps; is[Math.floor(x + ux * s + vx * t) + X * Math.floor(y + uy * s + vy * t) + XY * Math.floor(z + uz * s + vz * t)] = 1; }
      if ((done += steps * steps) > 6000) { done = 0; yield; }
    }
  }
  // What is open to the space outside: 2. Whatever is neither is within it.
  const open = new Int32Array(all); let left = 1; is[0] = 2;
  const enter = (n) => { if (!is[n]) { is[n] = 2; open[left] = n; left += 1; } };
  while (left) { left -= 1; const n = open[left], x = n % X, z = Math.floor(n / XY), y = (n - z * XY) / X | 0; if (x > 0) enter(n - 1); if (x < X - 1) enter(n + 1); if (y > 0) enter(n - X); if (y < Y - 1) enter(n + X); if (z > 0) enter(n - XY); if (z < Z - 1) enter(n + XY); if ((done += 1) > 60000) { done = 0; yield; } }
  // How far each is from the nearest plate: handed on from cell to cell, once forwards and once back.
  const far = new Float32Array(all); for (let n = 0; n < all; n += 1) far[n] = is[n] === 1 ? 0 : 1e4; yield;
  const by = [], long = []; for (let z = -1; z <= 0; z += 1) for (let y = -1; y <= 1; y += 1) for (let x = -1; x <= 1; x += 1) if (z < 0 || y < 0 || (y === 0 && x < 0)) { by.push(x + X * y + XY * z); long.push(cell * Math.sqrt(x * x + y * y + z * z)); }
  for (const way of [1, -1]) for (let k = 1; k < Z - 1; k += 1) { const z = way > 0 ? k : Z - 1 - k; for (let j = 1; j < Y - 1; j += 1) { const y = way > 0 ? j : Y - 1 - j; for (let i = 1, n = XY * z + X * y + (way > 0 ? 1 : X - 2); i < X - 1; i += 1, n += way) { let best = far[n]; if (best === 0) continue; for (let m = 0; m < 13; m += 1) { const to = far[n + way * by[m]] + long[m]; if (to < best) best = to; } far[n] = best; } } if (k % 4 === 0) yield; }
  const told = new Int8Array(all); for (let n = 0; n < all; n += 1) told[n] = Math.round(Math.min(FAR, far[n]) * HALF) * (is[n] ? 1 : -1); yield;
  // (Between the middles of eight cells; outside of it all, as much farther as that is.)
  const off = (px, py, pz) => {
    const gx = (px - min.x) / cell, gy = (py - min.y) / cell, gz = (pz - min.z) / cell, x = clamp(gx, 1, X - 2.001), y = clamp(gy, 1, Y - 2.001), z = clamp(gz, 1, Z - 2.001), i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), s = x - i, t = y - j, u = z - k, n = i + X * j + XY * k, at = (m) => (told[m] * (1 - s) + told[m + 1] * s) * (1 - t) + (told[m + X] * (1 - s) + told[m + X + 1] * s) * t;
    return (at(n) * (1 - u) + at(n + XY) * u) / HALF + Math.hypot(gx - x, gy - y, gz - z) * cell;
  };
  return { off, cell, min, max, X, Y, Z, told };
}

/** `parts`: as wheel.js and the others make them; `cell`: how fine; `spins`: how many seconds once round takes for what turns, 0 for none. */
export const createSolid = (parts, { cell = 4, spins = 0 } = {}) => {
  let still = null, turning = null, swept = null;
  const run = (function* () {
    const plates = parts(); yield; const of = (turns) => plates.filter((one) => !one.level && Boolean(one.turns) === turns).flatMap(({ shapes }) => shapes.map(([, shape]) => shape)), rim = of(true);
    if (rim.length) {
      const it = yield* spaceOf(rim, cell), many = Math.ceil(Math.hypot(Math.max(-it.min.x, it.max.x), Math.max(-it.min.y, it.max.y)) / cell) + 1, least = new Float32Array(many * it.Z).fill(FAR);
      // (All that it goes through as it turns, for whoever plans a way past it.)
      for (let n = 0; n < it.told.length; n += 1) { const x = it.min.x + (n % it.X) * cell, y = it.min.y + (Math.floor(n / it.X) % it.Y) * cell, z = Math.floor(n / (it.X * it.Y)), to = Math.round(Math.hypot(x, y) / cell); if (to < many) { const m = to + many * z; least[m] = Math.min(least[m], it.told[n] / HALF); } }
      swept = (x, y, z) => { const out = Math.hypot(x, y) / cell, high = (z - it.min.z) / cell, a = Math.min(many - 1, Math.round(out)), b = clamp(Math.round(high), 1, it.Z - 2); return least[a + many * b] + Math.hypot(Math.max(0, out - a), Math.max(0, Math.abs(high - b) - 0.5)) * cell; }; turning = it;
    }
    still = yield* spaceOf(of(false), cell);
  })();
  const work = (ms = 3) => { const until = performance.now() + ms; while (!still && performance.now() < until) run.next(); return Boolean(still); };
  return {
    work, finish: () => work(Infinity), get ready() { return Boolean(still); },
    /** How far a place is from the nearest of it. `seconds`: how long it has turned, or null for wherever it may have turned to. */
    off(x, y, z, seconds = 0) { const near = still.off(x, y, z); if (!turning) return near; if (seconds === null) return Math.min(near, swept(x, y, z)); const a = spins ? (seconds / spins) * TAU : 0, c = Math.cos(a), s = Math.sin(a); return Math.min(near, turning.off(x * c + y * s, y * c - x * s, z)); },
  };
};
