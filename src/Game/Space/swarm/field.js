/*! Open Historia — a swarm: the ground it runs on, and the way to him over it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. A square of land `REACH` metres to each side of its middle, its heights kept once so that hundreds can ask for them in every picture. The way to him is worked out for all of them
// at once: from where he stands outward, from square to square, over steep ground slowly and round what stands in the way. Whoever asks only looks up which way it goes from there.
export const REACH = 176, CELL = 2;
const SIDE = REACH * 2 + 1, WAYS = (REACH * 2) / CELL, NEAR = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.4142], [1, -1, 1.4142], [-1, 1, 1.4142], [-1, -1, 1.4142]], FAR = 1e9;

/** `height(x, z)`: the land's own; `x`, `z`: the middle. `holes`: [{ x, z, r }], small heaps with a hole in them, put on top of the land. */
export const createField = ({ height, x: midX, z: midZ, holes = [] }) => {
  const x0 = Math.round(midX) - REACH, z0 = Math.round(midZ) - REACH, high = new Float32Array(SIDE * SIDE), cost = new Float32Array(WAYS * WAYS), block = new Uint8Array(WAYS * WAYS), cells = new Map();
  // A heap: it rises to its rim and falls away inside.
  const heap = (x, z) => { let up = 0; for (const one of holes) { const d = Math.hypot(x - one.x, z - one.z) / one.r; if (d < 1.9) up += one.r * (d > 0.62 ? 0.42 * (0.5 + 0.5 * Math.cos((Math.PI * (d - 0.62)) / 1.28)) : 0.42 - 1.0 * (1 - d / 0.62) ** 0.7); } return up; };
  let row = 0;
  /** Works out some rows of it; true once all of it is there. */
  const some = (rows = 24) => { for (let n = 0; n < rows && row < SIDE; n += 1, row += 1) for (let i = 0; i < SIDE; i += 1) high[row * SIDE + i] = height(x0 + i, z0 + row) + heap(x0 + i, z0 + row); if (row < SIDE) return false; lay(); return true; };
  const at = (x, z) => { const u = Math.max(0, Math.min(SIDE - 1.001, x - x0)), v = Math.max(0, Math.min(SIDE - 1.001, z - z0)), i = u | 0, j = v | 0, f = u - i, g = v - j, o = j * SIDE + i; return (high[o] * (1 - f) + high[o + 1] * f) * (1 - g) + (high[o + SIDE] * (1 - f) + high[o + SIDE + 1] * f) * g; };
  const lay = () => { for (let j = 0; j < WAYS; j += 1) for (let i = 0; i < WAYS; i += 1) { const x = x0 + (i + 0.5) * CELL, z = z0 + (j + 0.5) * CELL, lean = Math.hypot(at(x + 1, z) - at(x - 1, z), at(x, z + 1) - at(x, z - 1)) / 2; cost[j * WAYS + i] = 1 + lean * 1.3 + (i < 2 || j < 2 || i > WAYS - 3 || j > WAYS - 3 ? 40 : 0); } for (const one of stones) mark(one); };

  // What stands there: large stones they go round, those up to `CLIMB` high they run over.
  const stones = [], CLIMB = 2.1, key = (x, z) => (Math.floor((x - x0) / 4) << 10) | Math.floor((z - z0) / 4);
  const mark = (one) => { if (one.over) return; const r = one.r + 0.4; for (let j = Math.floor((one.z - r - z0) / CELL); j <= (one.z + r - z0) / CELL; j += 1) for (let i = Math.floor((one.x - r - x0) / CELL); i <= (one.x + r - x0) / CELL; i += 1) if (i >= 0 && j >= 0 && i < WAYS && j < WAYS && Math.hypot(x0 + (i + 0.5) * CELL - one.x, z0 + (j + 0.5) * CELL - one.z) < r) block[j * WAYS + i] = 1; };
  const put = (x, z, y, r, tall) => { if (Math.abs(x - midX) > REACH - 2 || Math.abs(z - midZ) > REACH - 2 || r < 0.3) return; const one = { x, z, r, top: y + tall, tall, over: tall < CLIMB }; stones.push(one); for (let i = Math.floor((x - r - x0) / 4); i <= (x + r - x0) / 4; i += 1) for (let j = Math.floor((z - r - z0) / 4); j <= (z + r - z0) / 4; j += 1) { const k = (i << 10) | j; if (!cells.has(k)) cells.set(k, []); cells.get(k).push(one); } if (row >= SIDE) mark(one); };
  const stonesAt = (x, z) => cells.get(key(x, z));

  // The way to him. It is worked out a piece at a time beside the last one, which is asked until the new one is whole.
  let far = new Float32Array(WAYS * WAYS).fill(FAR), next = new Float32Array(WAYS * WAYS), wayX = new Float32Array(WAYS * WAYS), wayZ = new Float32Array(WAYS * WAYS), queue = null, from = -1, ready = false; const danger = new Float32Array(WAYS * WAYS);
  const cellOf = (x, z) => { const i = Math.floor((x - x0) / CELL), j = Math.floor((z - z0) / CELL); return i < 0 || j < 0 || i >= WAYS || j >= WAYS ? -1 : j * WAYS + i; };
  const STEPS = 4, begin = (cell) => { next.fill(FAR); next[cell] = 0; queue = { lists: [[cell]], at: 0 }; from = cell; };
  const more = (most) => {
    let done = 0; const { lists } = queue; while (queue.at < lists.length) {
      const list = lists[queue.at]; if (!list?.length) { queue.at += 1; continue; } if (done >= most) return false; const cell = list.pop(), d = next[cell]; if (Math.floor(d * STEPS) < queue.at) continue; done += 1; const i = cell % WAYS, j = (cell / WAYS) | 0;
      for (let n = 0; n < 8; n += 1) { const [a, b, l] = NEAR[n], p = i + a, q = j + b; if (p < 0 || q < 0 || p >= WAYS || q >= WAYS) continue; const to = q * WAYS + p; if (block[to]) continue; const sum = d + l * (cost[to] + danger[to]); if (sum < next[to] - 1e-3) { next[to] = sum; const k = Math.floor(sum * STEPS); (lists[k] ||= []).push(to); } }
    }
    return true;
  };
  let backX = new Float32Array(WAYS * WAYS), backZ = new Float32Array(WAYS * WAYS), pointed = -1;
  const point = (rows) => { const to = Math.min(WAYS, pointed + rows); for (let j = pointed; j < to; j += 1) for (let i = 0; i < WAYS; i += 1) { const cell = j * WAYS + i; let best = next[cell], x = 0, z = 0; for (let n = 0; n < 8; n += 1) { const [a, b, l] = NEAR[n], p = i + a, q = j + b; if (p < 0 || q < 0 || p >= WAYS || q >= WAYS) continue; const d = next[q * WAYS + p]; if (d < best) { best = d; x = a / l; z = b / l; } } backX[cell] = x; backZ[cell] = z; } pointed = to; return to >= WAYS; };
  const out = { x: 0, z: 0, far: 0 };
  return {
    x0, z0, side: SIDE, high, at, some, put, stones, stonesAt, midX, midZ, get ready() { return ready; },
    /** How steep it is there: [toward x, toward z], metres up for each along. */
    leanX: (x, z) => (at(x + 0.6, z) - at(x - 0.6, z)) / 1.2, leanZ: (x, z) => (at(x, z + 0.6) - at(x, z - 0.6)) / 1.2,
    /** How high something that runs over stones stands there; `any`: over the large ones as well. */
    over(x, z, any = false) { let y = at(x, z); const near = stonesAt(x, z); if (near) for (const one of near) if (any || one.over) { const d = Math.hypot(x - one.x, z - one.z) / one.r; if (d < 1) y = Math.max(y, one.top - one.tall * (1 - Math.sqrt(1 - d * d))); } return y; },
    /** Where he is now; `most`: how many squares may be worked out for it in this picture. */
    toward(x, z, most = 5000) { const cell = cellOf(x, z); if (cell < 0) return; if (!queue && (cell !== from || danger.dirty)) { danger.dirty = false; begin(cell); } if (pointed < 0 && queue && more(ready ? most : FAR)) pointed = 0; else if (pointed < 0) return; if (point(ready ? 16 : WAYS)) { queue = null; pointed = -1; [far, next] = [next, far]; [wayX, backX] = [backX, wayX]; [wayZ, backZ] = [backZ, wayZ]; ready = true; } },
    /** The way from there: { x, z, far }, `far` in metres of easy ground. */
    way(x, z) { const cell = cellOf(x, z); if (cell < 0) { const l = Math.hypot(midX - x, midZ - z) || 1; out.x = (midX - x) / l; out.z = (midZ - z) / l; out.far = 200; return out; } const u = (x - x0) / CELL - 0.5, v = (z - z0) / CELL - 0.5, i = Math.max(0, Math.min(WAYS - 2, Math.floor(u))), j = Math.max(0, Math.min(WAYS - 2, Math.floor(v))), f = u - i, g = v - j, o = j * WAYS + i, a = (1 - f) * (1 - g), b = f * (1 - g), c = (1 - f) * g, d = f * g; let wx = wayX[o] * a + wayX[o + 1] * b + wayX[o + WAYS] * c + wayX[o + WAYS + 1] * d, wz = wayZ[o] * a + wayZ[o + 1] * b + wayZ[o + WAYS] * c + wayZ[o + WAYS + 1] * d; const l = Math.hypot(wx, wz); if (l > 1e-4) { wx /= l; wz /= l; } out.x = wx; out.z = wz; out.far = far[cell] * CELL; return out; },
    blocked: (x, z) => { const cell = cellOf(x, z); return cell < 0 || block[cell] === 1; },
    /** Where they would rather not go for a while (a burst): it dies away. */
    fear(x, z, r, much) { for (let j = Math.floor((z - r - z0) / CELL); j <= (z + r - z0) / CELL; j += 1) for (let i = Math.floor((x - r - x0) / CELL); i <= (x + r - x0) / CELL; i += 1) if (i >= 0 && j >= 0 && i < WAYS && j < WAYS) { const d = Math.hypot(x0 + (i + 0.5) * CELL - x, z0 + (j + 0.5) * CELL - z); if (d < r) danger[j * WAYS + i] = Math.max(danger[j * WAYS + i], much * (1 - d / r)); } danger.dirty = true; },
    calm(dt) { const k = Math.exp(-dt * 0.45); for (let n = 0; n < danger.length; n += 1) if (danger[n]) danger[n] = danger[n] < 0.05 ? 0 : danger[n] * k; },
  };
};
