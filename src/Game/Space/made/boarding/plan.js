/*! Open Historia — made worlds, boarding: where everything lies on the deck one fights through © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. One deck of a large ship, from the airlock in the south through the hold, past the crew's room or the engine room, to the bridge in the north. Metres, x east, z south, the floor at 0.
// From this come the walls one sees (kitDeck.js), what stops feet and shots, the ways those aboard find (`way`), and what somebody sees from where (`open`).
/** The rooms: from corner to corner, and how high. */
export const ROOMS = Object.freeze({
  lock: { name: "Airlock", x0: -3, z0: 30, x1: 3, z1: 37, high: 3.2 }, hold: { name: "Hold", x0: -11, z0: 7, x1: 11, z1: 30, high: 7 }, spine: { name: "Corridor", x0: -2, z0: -14, x1: 2, z1: 7, high: 3.2 },
  bunks: { name: "Crew's room", x0: -12, z0: -14, x1: -2, z1: 7, high: 3.2 }, power: { name: "Engine room", x0: 2, z0: -14, x1: 13, z1: 7, high: 5.2 }, bridge: { name: "Bridge", x0: -10, z0: -32, x1: 10, z1: -14, high: 5 },
});
/** Doors: in which line of wall, where along it, between which rooms. */
export const DOOR = Object.freeze({ half: 1, high: 2.45 }), THICK = 0.4;
export const DOORS = Object.freeze([["z", 30, 0, "lock", "hold"], ["z", 7, 0, "hold", "spine"], ["z", 7, 8, "hold", "power"], ["x", -2, 3, "spine", "bunks"], ["x", -2, -9.5, "spine", "bunks"], ["x", 2, -3, "spine", "power"], ["z", -14, 0, "spine", "bridge"], ["z", -14, 7.5, "power", "bridge"]].map(([line, at, mid, from, to]) => Object.freeze({ line, at, mid, from, to })));
/** The window of the bridge: it is as solid as a wall, and one sees through it. */
export const WINDOW = Object.freeze({ x0: -8.4, x1: 8.4, y0: 0.95, y1: 4.2, z: -32 });
// What stands about: kind, x, z, quarter turns. How large each is: SIZES, half as wide and deep, and how high.
export const SIZES = Object.freeze({ crate: [0.8, 0.55, 1.15], stack: [0.85, 0.8, 2.4], barrels: [0.75, 0.45, 1.05], bunk: [1.05, 0.5, 2.05], locker: [0.9, 0.3, 2.1], table: [1.1, 0.5, 0.8], pump: [1.0, 0.65, 1.2], core: [1.5, 1.5, 5.2], desk: [1.5, 0.5, 1.12], chair: [0.45, 0.45, 1.3], chart: [1.1, 0.8, 1.0] });
export const THINGS = Object.freeze([
  ...[[-3.6, 25.4, 0], [3.2, 24.6, 0], [-7.6, 21.2, 1], [0, 20.6, 0], [7, 20.4, 0], [-3.6, 16, 0], [3.9, 15.6, 1], [9.4, 15, 0], [-8.8, 13.4, 0], [-0.1, 11.6, 0], [-1.25, 0, 1], [1.3, -7.4, 1]].map(([x, z, turn]) => ["crate", x, z, turn]),
  ...[[-9.7, 26.8, 0], [9.7, 26.2, 1], [-6.1, 17.9, 0], [5.6, 11.2, 0], [-9.8, 8.8, 0], [9.8, 18.4, 0], [-9.8, 23.4, 1]].map(([x, z, turn]) => ["stack", x, z, turn]), ...[[-5.8, 28.9, 0], [6.3, 28.9, 0], [10.2, 10.8, 1], [-5.2, 7.9, 0], [12.2, -12.9, 1]].map(([x, z, turn]) => ["barrels", x, z, turn]),
  ...[-11.6, -8.4, -5.2, -2, 1.2, 4.4].map((z) => ["bunk", -11.25, z, 1]), ["locker", -6, 6.45, 0], ["locker", -8, 6.45, 0], ["locker", -6.4, -13.45, 2], ["table", -6.4, -5.6, 0], ["table", -6.6, 1.2, 1],
  ["core", 7.7, -3.6, 0], ["pump", 4.6, 2.9, 0], ["pump", 11.3, 2.4, 0], ["pump", 4.5, -9.4, 0], ["pump", 11.3, -8.8, 1],
  ["desk", -5.4, -28.4, 0], ["desk", 5.4, -28.4, 0], ["desk", -6.6, -22.4, 0], ["desk", 6.6, -22.4, 0], ["desk", -9.2, -17.6, 1], ["chair", 0, -25.2, 0], ["chart", 0, -19.6, 0],
].map(([kind, x, z, turn]) => Object.freeze({ kind, x, z, turn })));

/** What is solid, as boxes from corner to corner with where they begin and end upwards. `wall`: a piece of wall; `window`: one sees through it. */
const WALLS = (() => {
  const out = [], t = THICK / 2, line = (way, at, from, to, high) => {
    const gaps = DOORS.filter((one) => one.line === way && one.at === at && one.mid > from && one.mid < to).sort((a, b) => a.mid - b.mid), put = (a, b, y0, y1) => { if (b - a > 0.01) out.push(way === "z" ? { x0: a, x1: b, z0: at - t, z1: at + t, y0, y1, wall: true } : { x0: at - t, x1: at + t, z0: a, z1: b, y0, y1, wall: true }); }; let last = from;
    for (const { mid } of gaps) { put(last, mid - DOOR.half, 0, high); put(mid - DOOR.half, mid + DOOR.half, DOOR.high, high); last = mid + DOOR.half; } put(last, to, 0, high);
  };
  line("z", 37, -3.2, 3.2, 3.2); line("x", -3, 30, 37, 3.2); line("x", 3, 30, 37, 3.2); line("z", 30, -11.2, 11.2, 7); line("x", -11, 7, 30, 7); line("x", 11, 7, 30, 7); line("z", 7, -12.2, 13.2, 7);
  line("x", -12, -14, 7, 3.2); line("x", -2, -14, 7, 3.2); line("x", 2, -14, 7, 5.2); line("x", 13, -14, 7, 5.2); line("z", -14, -12.2, 13.2, 5.2); line("x", -10, -32, -14, 5); line("x", 10, -32, -14, 5);
  const { x0, x1, y0, y1, z } = WINDOW; line("z", z, -10.2, x0, 5); line("z", z, x1, 10.2, 5); out.push({ x0, x1, z0: z - t, z1: z + t, y0: 0, y1: y0, wall: true }, { x0, x1, z0: z - t, z1: z + t, y0: y1, y1: 5, wall: true }, { x0, x1, z0: z - t, z1: z + t, y0, y1, wall: true, window: true });
  return out;
})();
export const halfOf = ({ kind, turn }) => { const [w, d, high] = SIZES[kind]; return turn % 2 ? [d, w, high] : [w, d, high]; };
export const BOXES = Object.freeze([...WALLS, ...THINGS.map((one) => { const [w, d, high] = halfOf(one); return { x0: one.x - w, x1: one.x + w, z0: one.z - d, z1: one.z + d, y0: 0, y1: high, thing: one }; })]);

/** Which room a place is in, or "". */
export const roomAt = (x, z) => Object.keys(ROOMS).find((id) => { const { x0, z0, x1, z1 } = ROOMS[id]; return x >= x0 && x <= x1 && z >= z0 && z <= z1; }) || "";
/** Whether nothing stands between two points. */
export const open = (ax, ay, az, bx, by, bz) => {
  const d = [bx - ax, by - ay, bz - az], o = [ax, ay, az];
  for (const one of BOXES) { let t0 = 0, t1 = 1; const low = [one.x0, one.y0, one.z0], high = [one.x1, one.y1, one.z1]; for (let k = 0; k < 3 && t0 <= t1; k += 1) { if (Math.abs(d[k]) < 1e-9) { if (o[k] < low[k] || o[k] > high[k]) t1 = -1; continue; } const p = (low[k] - o[k]) / d[k], q = (high[k] - o[k]) / d[k]; t0 = Math.max(t0, Math.min(p, q)); t1 = Math.min(t1, Math.max(p, q)); } if (t0 <= t1) return false; }
  return true;
};

// ---- The ways: squares of half a metre, and which of them somebody can stand in.
const CELL = 0.5, X0 = -13, Z0 = -33, W = 54, D = 142, ROOM = 0.34, at = (i, j) => [X0 + (i + 0.5) * CELL, Z0 + (j + 0.5) * CELL], squareOf = (x, z) => [Math.floor((x - X0) / CELL), Math.floor((z - Z0) / CELL)];
const stands = (x, z, room = ROOM) => roomAt(x, z) !== "" && !BOXES.some((one) => one.y0 < 1.9 && x > one.x0 - room && x < one.x1 + room && z > one.z0 - room && z < one.z1 + room);
const FREE = Uint8Array.from({ length: W * D }, (_, n) => (stands(...at(n % W, Math.floor(n / W))) ? 1 : 0));
export const free = (x, z) => { const [i, j] = squareOf(x, z); return i >= 0 && j >= 0 && i < W && j < D && FREE[j * W + i] === 1; };
/** The square nearest to a place that one can stand in: its middle. */
const nearest = (x, z) => { const [i, j] = squareOf(x, z); if (free(x, z)) return j * W + i; let best = -1, far = 1e9; for (let b = Math.max(0, j - 4); b <= Math.min(D - 1, j + 4); b += 1) for (let a = Math.max(0, i - 4); a <= Math.min(W - 1, i + 4); a += 1) if (FREE[b * W + a]) { const [px, pz] = at(a, b), l = Math.hypot(px - x, pz - z); if (l < far) { far = l; best = b * W + a; } } return best; };
const straight = (ax, az, bx, bz) => { const many = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.2); for (let n = 0; n <= many; n += 1) if (!stands(ax + ((bx - ax) * n) / many, az + ((bz - az) * n) / many, 0.3)) return false; return true; };
const STEPS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
/** The way from one place to another: [[x, z], …] without the first, or null. Only its corners are left. */
export const way = (ax, az, bx, bz) => {
  const from = nearest(ax, az), to = nearest(bx, bz); if (from < 0 || to < 0) return null; if (straight(ax, az, bx, bz)) return [[bx, bz]]; const cost = new Float32Array(W * D).fill(1e9), back = new Int32Array(W * D).fill(-1), ti = to % W, tj = Math.floor(to / W), heap = [[0, from]]; cost[from] = 0;
  const push = (row) => { heap.push(row); let n = heap.length - 1; while (n) { const up = (n - 1) >> 1; if (heap[up][0] <= heap[n][0]) break; [heap[up], heap[n]] = [heap[n], heap[up]]; n = up; } }, pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let n = 0; for (;;) { const l = n * 2 + 1, r = l + 1; let k = n; if (l < heap.length && heap[l][0] < heap[k][0]) k = l; if (r < heap.length && heap[r][0] < heap[k][0]) k = r; if (k === n) break; [heap[k], heap[n]] = [heap[n], heap[k]]; n = k; } } return top; };
  while (heap.length) { const [, n] = pop(); if (n === to) break; const i = n % W, j = Math.floor(n / W); for (const [a, b, l] of STEPS) { const p = i + a, q = j + b, m = q * W + p; if (p < 0 || q < 0 || p >= W || q >= D || !FREE[m] || (a && b && (!FREE[j * W + p] || !FREE[q * W + i]))) continue; const c = cost[n] + l; if (c < cost[m] - 1e-4) { cost[m] = c; back[m] = n; push([c + Math.hypot(p - ti, q - tj), m]); } } }
  if (from !== to && back[to] < 0) return null; const all = []; for (let n = to; n !== from && n >= 0; n = back[n]) all.push(at(n % W, Math.floor(n / W))); all.reverse(); if (free(bx, bz)) all[all.length ? all.length - 1 : 0] = [bx, bz];
  const out = []; let last = [ax, az], k = 0; while (k < all.length) { let far = k; for (let n = Math.min(all.length - 1, k + 24); n > k; n -= 1) if (straight(...last, ...all[n])) { far = n; break; } out.push(all[far]); last = all[far]; k = far + 1; } return out;
};
/** Places to fight from: squares right beside something that stands there, or beside a door. */
export const COVERS = Object.freeze((() => {
  const out = []; for (let j = 0; j < D; j += 1) for (let i = 0; i < W; i += 1) { if (!FREE[j * W + i]) continue; const [x, z] = at(i, j), by = THINGS.some((one) => { const [w, d] = halfOf(one); return Math.abs(x - one.x) < w + 0.75 && Math.abs(z - one.z) < d + 0.75; }) || DOORS.some(({ line, at: a, mid }) => { const off = Math.abs((line === "z" ? z : x) - a), along = Math.abs((line === "z" ? x : z) - mid); return off < 1 && along > DOOR.half - 0.1 && along < DOOR.half + 1; }); if (by) out.push(Object.freeze({ x, z, room: roomAt(x, z) })); } return out;
})());

/** Where whoever keeps the ship stands when somebody comes aboard: [x, z, the room they hold, weapon]. The last one leads them. */
export const POSTS = Object.freeze([[-3.6, 14.6, "hold", "rifle"], [5.4, 15.2, "hold", "rifle"], [0, 10.4, "hold", "shotgun"], [-8.6, 11.9, "hold", "pistol"], [1.2, -9.2, "spine", "rifle"], [-7.9, 2.8, "bunks", "shotgun"], [-5, -8, "bunks", "rifle"], [9.9, -5.6, "power", "rifle"], [4.4, -11, "power", "pistol"], [-6.6, -23.6, "bridge", "rifle"], [6.6, -23.6, "bridge", "shotgun"], [0, -27, "bridge", "rifle"]]);
/** Where those come in who board, where the ones who keep the bridge begin, and the captain's chair. */
export const ENTRY = Object.freeze([[0, 34.6], [-1.3, 35.6], [1.3, 35.6], [-1.3, 34], [1.3, 34], [0, 36]]), KEEPS = Object.freeze([[0, -23.6], [-3.2, -20.4], [3.2, -20.4]]), CHAIR = Object.freeze({ x: 0, z: -25.2, reach: 2 });

// ---- What can be seen from where: only that is drawn. Seen from above, and by walls alone; what stands about hides nothing here.
const SOLID = WALLS.filter((one) => one.y0 < 1 && !one.window), clearWay = (ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az; for (const { x0, x1, z0, z1 } of SOLID) { let t0 = 0, t1 = 1; if (Math.abs(dx) < 1e-9) { if (ax < x0 || ax > x1) continue; } else { const p = (x0 - ax) / dx, q = (x1 - ax) / dx; t0 = Math.max(t0, Math.min(p, q)); t1 = Math.min(t1, Math.max(p, q)); } if (Math.abs(dz) < 1e-9) { if (az < z0 || az > z1) continue; } else { const p = (z0 - az) / dz, q = (z1 - az) / dz; t0 = Math.max(t0, Math.min(p, q)); t1 = Math.min(t1, Math.max(p, q)); } if (t0 <= t1) return false; } return true; };
/** Whether anything of somebody can be seen who stands, or lies, at a place: from the middle or from any of its four sides, `wide` metres out. */
export const glimpsed = (x, z, bx, bz, wide = 1) => [[0, 0], [wide, 0], [-wide, 0], [0, wide], [0, -wide]].some(([a, b]) => roomAt(bx + a, bz + b) !== "" && clearWay(x, z, bx + a, bz + b));
const ACROSS = [-0.96, -0.72, -0.48, -0.24, 0, 0.24, 0.48, 0.72, 0.96], BESIDE = [[0, 0], [0.35, 0], [-0.35, 0], [0, 0.35], [0, -0.35]];
/** The rooms that can be seen into from a place, through however many doors; `turn`: where one looks, `half`: how far to both sides (radians; left out: all round). */
export const roomsSeen = (x, z, turn = 0, half = Math.PI) => {
  const seen = new Set([roomAt(x, z)]), fx = Math.sin(turn), fz = -Math.cos(turn), least = Math.cos(Math.min(Math.PI, half)), stands_ = BESIDE.map(([a, b]) => [x + a, z + b]).filter(([a, b], n) => !n || roomAt(a, b));
  for (const { line, at: where, mid, from, to } of DOORS) { if (seen.has(from) && seen.has(to)) continue; for (const s of ACROSS) { const px = line === "z" ? mid + s : where, pz = line === "z" ? where : mid + s, dx = px - x, dz = pz - z, l = Math.hypot(dx, dz); if (l > 2.5 && (dx * fx + dz * fz) / l < least) continue; if (stands_.some(([a, b]) => clearWay(a, b, px, pz))) { seen.add(from); seen.add(to); break; } } }
  return seen;
};
