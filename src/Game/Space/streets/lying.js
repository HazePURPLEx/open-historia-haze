/*! Open Historia — how the ground lies where a town stands on it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The measured heights are 38 metres apart (open/relief.js). In a town the ground has none of the small humps open land has, and it ends at a river in a quay and not in a slope. This keeps, for each piece
// of the map (pieces.js), how much of a town there is at a spot, how far the water is and how high it stands, for whoever asks how high the ground is: open/real.js, beside the picture and in it.
import { edges, filled, isDriven, MANY, offNet, onNet, readPiece, softened, wideOf, ZOOM } from "./pieces.js";
import { hasStreets } from "./where.js";

export const N = 256, BANK = 48, LEVELS = 24; const NONE = 1e9, clamp = (v, low, high) => (v < low ? low : v > high ? high : v), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** `piece`: readPiece's; `high(a, b)`: how high the measured ground is at a place of the net. Gives { town, shore, level }: how far it is town (0 to 255), how far the water's edge is (metres, below 0 in it), how high the water stands (on a net of LEVELS, NONE without any). */
export const lyingOf = (piece, i, j, wide, high) => {
  const hard = filled(piece.houses.map(({ rings }) => rings), N, wide), k = N / wide; for (const { kind, line } of piece.roads) if (isDriven(kind) || kind === "service") for (let n = 2; n < line.length; n += 2) { const dx = line[n] - line[n - 2], dz = line[n + 1] - line[n - 1], many = Math.max(1, Math.ceil(Math.hypot(dx, dz) * k)); for (let m = 0; m <= many; m += 1) { const x = Math.floor((line[n - 2] + (dx * m) / many) * k), z = Math.floor((line[n - 1] + (dz * m) / many) * k); if (x >= 0 && z >= 0 && x < N && z < N) hard[z * N + x] = 1; } }
  const soft = softened(hard, N, 4), town = new Uint8Array(N * N); for (let n = 0; n < town.length; n += 1) town[n] = 255 * smooth(0.02, 0.14, soft[n]);
  if (!piece.waters.length) return { town, shore: null, level: null };
  const shore = edges(piece.waters.map(({ rings }) => rings), N, wide, BANK), first = new Float32Array(LEVELS * LEVELS).fill(NONE), level = new Float32Array(LEVELS * LEVELS).fill(NONE), each = N / LEVELS;
  for (let z = 0; z < N; z += 3) for (let x = 0; x < N; x += 3) { if (shore[z * N + x] > -2) continue; const o = Math.floor(z / each) * LEVELS + Math.floor(x / each), h = high(i + (x + 0.5) / N, j + (z + 0.5) / N); if (h < first[o]) first[o] = h; }
  // (In harbours the heights are often those of the bed, far under the sea. Where the water would lie lower than the land beside it by more than a quay is high, and under the sea, it is the sea itself. The Dead Sea stays where it is.)
  const banks = []; for (let z = 1; z < N; z += 5) for (let x = 1; x < N; x += 5) if (shore[z * N + x] > 6 && shore[z * N + x] < 40) banks.push(high(i + (x + 0.5) / N, j + (z + 0.5) / N)); const had = Array.from(first).filter((v) => v !== NONE); if (had.length) { const bank = banks.length ? banks.sort((a, b) => a - b)[Math.floor(banks.length * 0.25)] : Math.max(...had) - Math.min(...had) < 1 ? -Infinity : 0; for (let o = 0; o < first.length; o += 1) if (first[o] !== NONE && first[o] < 0 && first[o] < bank - 2) first[o] = Math.min(0, bank); }
  // (Each square has the lowest of those round it, so that a level goes on a little way over the bank.)
  for (let z = 0; z < LEVELS; z += 1) for (let x = 0; x < LEVELS; x += 1) { let low = NONE; for (let b = -2; b <= 2; b += 1) for (let a = -2; a <= 2; a += 1) { const v = z + b, u = x + a; if (u >= 0 && v >= 0 && u < LEVELS && v < LEVELS) low = Math.min(low, first[v * LEVELS + u]); } level[z * LEVELS + x] = low; }
  return { town, shore, level };
};

const plain = async (url) => { const got = await fetch(url); if (!got.ok) throw new Error(`${got.status} ${url}`); return got; };
/** `source`: the address that says where the pieces are now (it changes with every new map), or null for none; `kept`: how many pieces are held at once; `measured`: { ready(places), high(x, y, z) }, the ground as it was measured (open/relief.js), for the height of the rivers; `has(i, j)`: whether a piece is wanted at all (where.js). */
export const createLying = ({ source = null, radius, kept = 60, take = plain, measured = null, has: wanted = hasStreets }) => {
  const pieces = new Map(), coming = new Map(), it = { town: 0, shore: BANK, level: NONE }; let address = null, used = 0, version = 0;
  const keyOf = (i, j) => `${((i % MANY) + MANY) % MANY}/${clamp(j, 0, MANY - 1)}`, where = () => (address ??= take(source).then((got) => got.json()).then(({ tiles }) => tiles[0]).catch((error) => { address = null; throw error; }));
  /** One piece as the map has it, or null where it can't be had. (Where there is only sea there is none, and that is an answer.) */
  const read = async (i, j) => { const url = (await where()).replace("{z}", ZOOM).replace("{x}", i).replace("{y}", j), got = await fetch(url); if (got.status === 404 || got.status === 204) return readPiece(null); if (!got.ok) throw new Error(`${got.status} ${url}`); return readPiece(new Uint8Array(await got.arrayBuffer()), wideOf(j, radius)); };
  const put = (key, lying) => { pieces.set(key, { ...lying, used }); if (pieces.size > kept) { const [last] = [...pieces].sort((a, b) => a[1].used - b[1].used); pieces.delete(last[0]); } version += 1; }, gone = new Set();
  const near = (i, j) => pieces.get(keyOf(i, j)), from = (list, n, x, z, far) => { const u = clamp(x * n - 0.5, 0, n - 1.001), v = clamp(z * n - 0.5, 0, n - 1.001), a = Math.floor(u), b = Math.floor(v), s = u - a, t = v - b, o = b * n + a, q = list[o], r = list[o + 1], p = list[o + n], w = list[o + n + 1]; if (far && (q === NONE || r === NONE || p === NONE || w === NONE)) return Math.min(q, r, p, w); return (q * (1 - s) + r * s) * (1 - t) + (p * (1 - s) + w * s) * t; };
  return {
    get version() { return version; }, read, put: (i, j, lying) => put(keyOf(i, j), lying), has: (i, j) => pieces.has(keyOf(i, j)), /** This one can't be had now, or there is nothing in it: nobody waits for it. */ none: (i, j) => { gone.add(keyOf(i, j)); version += 1; }, settled: (x, y, z) => { if (!source) return true; const [a, b] = onNet(x, y, z), i = Math.floor(a), j = Math.floor(b), key = keyOf(i, j); return !wanted(i, j) || pieces.has(key) || gone.has(key); }, kept: (i, j) => near(i, j),
    /** The pieces some places lie in ([x, y, z] one after the other), fetched and read: a promise. What can't be had counts as open land. */
    ready: (places) => {
      if (!source) return Promise.resolve(); used += 1; const names = new Set(), p = [0, 0, 0]; for (let n = 0; n < places.length; n += 3) { const [a, b] = onNet(places[n], places[n + 1], places[n + 2]); if (wanted(Math.floor(a), Math.floor(b))) names.add(keyOf(Math.floor(a), Math.floor(b))); }
      return Promise.all([...names].map((key) => { const had = pieces.get(key); if (had) { had.used = used; return null; } if (!coming.has(key)) { const [i, j] = key.split("/").map(Number); const all = [0, 0.33, 0.67, 1].flatMap((b) => [0, 0.33, 0.67, 1].flatMap((a) => [...offNet(i + a, j + b)])); coming.set(key, Promise.all([read(i, j), measured.ready(all)]).then(([piece]) => put(key, lyingOf(piece, i, j, wideOf(j, radius), (a, b) => { offNet(a, b, p); return measured.high(p[0], p[1], p[2]); }))).catch(() => { setTimeout(() => coming.delete(key), 15000); return "failed"; }).then((is) => { if (is !== "failed") coming.delete(key); })); } return coming.get(key); }));
    },
    /** What lies at a place: { town (0 to 1), shore (metres to the water's edge, below 0 in it), level }, the same object each time; null where the piece isn't known. */
    at: (x, y, z) => { if (!pieces.size) return null; const [a, b] = onNet(x, y, z), i = Math.floor(a), j = Math.floor(b), one = near(i, j); if (!one) return null; one.used = used; it.town = from(one.town, N, a - i, b - j) / 255; it.shore = one.shore ? from(one.shore, N, a - i, b - j) : BANK; it.level = one.level && it.shore < BANK - 1 ? from(one.level, LEVELS, a - i, b - j, true) : NONE; return it; },
  };
};
/** How the ground is laid where a town is: `lies`: createLying's `at`; `high`: how high it was measured there, `water`: how high its water; `inland(far)`: how high it was measured so many metres away from the water.
    Gives { high, water, calm }: `calm`: how far there are no humps, 0 to 1. */
export const laid = (lies, high, water, inland) => {
  const { town, shore, level } = lies; let calm = town; if (level === NONE || shore >= BANK) return { high, water, calm };
  // (Measured from the air a bank is a slope sixty metres wide. In a town it is a wall, as high as the land behind it: streets/quays.js stands before the edge.)
  const wall = smooth(0.15, 0.6, town); if (shore > 0) { const from = inland(BANK - 3 - shore), up = high + (Math.max(high, from) - high) * wall * smooth(BANK, BANK * 0.6, shore), down = smooth(1.9, 0.4, shore); return { high: up + (level - 1.5 - up) * down * wall + (Math.min(up, level + 0.35 + shore * 0.12) - up) * (1 - wall) * smooth(10, 0, shore), water: level, calm: Math.max(calm, smooth(14, 4, shore)) }; }
  return { high: level - 1.5 - 30 * smooth(0, -26, shore), water: level, calm: 1 };
};
