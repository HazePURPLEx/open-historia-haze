/*! Open Historia — what stands on each plot of a colony, as models © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Twelve kinds of district, each built from boxes, drums and domes, so that he knows one from another from high up. No model file is fetched. All of a
// plot is one mesh with its colours in its corners, so a plot is one thing for the graphics card to draw. Measures are parts of a plot (1: from its
// middle to a corner), x to the east and z to the south, and y up from the top of the plot. The same plot is built the same way every time (`hash`).
import { BufferAttribute, BufferGeometry, Color } from "three";
import { linesOn, PATH, WHEELS } from "./greenTown.js";
import { homesOn, mixTall } from "./houses.js";
import { hash, SIZE } from "./land.js";
import { officeOn } from "./offices.js";

const PAINT = Object.fromEntries(Object.entries({ white: "#e6e6e2", stone: "#cdb08a", dark: "#59626b", roof: "#b9bcb9", pave: "#a58d74", edge: "#4c4844", rim: "#c9b088", crop: "#5c8a34", ripe: "#b9ab45", pool: "#2b8390", panel: "#173a6b", grass: "#5f7f3c", pit: "#7c4128", deep: "#532a1b", tower: "#a9c0cb", blue: "#4f86b4", gold: "#e0ac4e", tar: "#3c4248", khaki: "#7d7f5e", red: "#b3503a", cream: "#ddd0b8", slate: "#6f8ba0", bronze: "#8a7355", teal: "#5fa8a1", night: "#4a5c68", sand: "#c4b594", copper: "#5f9f95", flats: "#7d92a0", pinks: "#ff4f96", cyans: "#4fd0e4" }).map(([key, hex]) => [key, new Color(hex)]));
const TURN = Math.PI * 2;

export const maker = () => {
  const pos = [], nor = [], col = [], lit = [], index = [];
  // `windows`: how much of a wall is glass, drawn on it by scene.js.
  const point = (x, y, z, nx, ny, nz, paint, windows = 0) => { pos.push(x * SIZE, y * SIZE, z * SIZE); nor.push(nx, ny, nz); col.push(paint.r, paint.g, paint.b); lit.push(windows); return pos.length / 3 - 1; };
  const four = (corners, n, paint, windows) => { const [a, b, c, d] = corners.map((p) => point(...p, ...n, paint, windows)); index.push(a, b, c, a, c, d); };
  const make = {
    // Its middle, half its width and depth, from `y` up to `top`.
    box(x, z, w, d, top, paint, { y = 0, roof = paint, windows = 0 } = {}) {
      const a = x - w, b = x + w, c = z - d, e = z + d;
      four([[a, top, e], [b, top, e], [b, top, c], [a, top, c]], [0, 1, 0], roof, 0); four([[a, y, e], [b, y, e], [b, top, e], [a, top, e]], [0, 0, 1], paint, windows); four([[b, y, c], [a, y, c], [a, top, c], [b, top, c]], [0, 0, -1], paint, windows); four([[b, y, e], [b, y, c], [b, top, c], [b, top, e]], [1, 0, 0], paint, windows); four([[a, y, c], [a, y, e], [a, top, e], [a, top, c]], [-1, 0, 0], paint, windows);
      return make;
    },
    // Four corners that look up, whichever way round they were given.
    flat(corners, paint) { const [p, q, , s] = corners, up = (q[2] - p[2]) * (s[0] - p[0]) - (q[0] - p[0]) * (s[2] - p[2]) > 0; four(up ? corners : [...corners].reverse(), [0, 1, 0], paint, 0); return make; },
    // A thin blade that stands upright, seen from both sides.
    blade(corners, paint) { four(corners, [0, 0, 1], paint, 0); four([...corners].reverse(), [0, 0, -1], paint, 0); return make; },
    // A slope from low at the south to high at the north: a solar panel.
    slope(x, z, w, d, low, high, paint) {
      const a = x - w, b = x + w, c = z - d, e = z + d, k = Math.hypot(high - low, 2 * d);
      four([[a, low, e], [b, low, e], [b, high, c], [a, high, c]], [0, (2 * d) / k, (high - low) / k], paint, 0); four([[b, 0, c], [a, 0, c], [a, high, c], [b, high, c]], [0, 0, -1], PAINT.dark, 0);
      return make;
    },
    // A ring of walls whose size changes with its height: [[y, r], …]. Drums, chimneys, cooling towers, domes and pits.
    round(x, z, rings, paint, { sides = 16, cap = true, lid = paint, wide = 1 } = {}) {
      for (let n = 1; n < rings.length; n += 1) {
        const [y0, r0] = rings[n - 1], [y1, r1] = rings[n], rise = y1 - y0, run = r0 - r1, k = Math.hypot(rise, run) || 1; let last = null;
        for (let s = 0; s <= sides; s += 1) { const t = (s / sides) * TURN, cx = Math.cos(t), sz = Math.sin(t), pair = [point(x + cx * r0 * wide, y0, z + sz * r0, (cx * rise) / k, run / k, (sz * rise) / k, paint), point(x + cx * r1 * wide, y1, z + sz * r1, (cx * rise) / k, run / k, (sz * rise) / k, paint)]; if (last) index.push(last[0], last[1], pair[1], last[0], pair[1], pair[0]); last = pair; }
      }
      if (cap) make.disc(x, z, rings.at(-1)[1], rings.at(-1)[0], lid, { sides, wide });
      return make;
    },
    disc(x, z, r, y, paint, { sides = 16, wide = 1, hole = 0 } = {}) {
      const mid = hole ? -1 : point(x, y, z, 0, 1, 0, paint); let last = null;
      for (let s = 0; s <= sides; s += 1) { const t = (s / sides) * TURN, now = [point(x + Math.cos(t) * r * wide, y, z + Math.sin(t) * r, 0, 1, 0, paint), hole ? point(x + Math.cos(t) * hole * wide, y, z + Math.sin(t) * hole, 0, 1, 0, paint) : mid]; if (last) { index.push(last[0], last[1], now[0]); if (hole) index.push(last[1], now[1], now[0]); } last = now; }
      return make;
    },
    // (Its light goes round it evenly: each corner looks away from the middle of the ball.)
    ball(x, z, r, y, paint, { high = r, sides = 22, up = 7 } = {}) {
      let last = null;
      for (let n = 0; n <= up; n += 1) { const t = (n / up) * (Math.PI / 2), ring = []; for (let s = 0; s <= sides; s += 1) { const a = (s / sides) * TURN, cx = Math.cos(a) * Math.cos(t), cz = Math.sin(a) * Math.cos(t); ring.push(point(x + cx * r, y + Math.sin(t) * high, z + cz * r, cx, Math.sin(t), cz, paint)); } if (last) for (let s = 0; s < sides; s += 1) index.push(last[s], ring[s], ring[s + 1], last[s], ring[s + 1], last[s + 1]); last = ring; }
      return make;
    },
    // A long body with a point at both ends: a ship lying down.
    ship(x, z, long, r, y, paint) { const N = 14, S = 12; let last = null; for (let n = 0; n <= N; n += 1) { const t = (n / N) * 2 - 1, own = r * Math.max(0.02, (1 - Math.abs(t) ** 2.6) ** 0.7), ring = []; for (let s = 0; s <= S; s += 1) { const a = (s / S) * TURN; ring.push(point(x + t * long, y + r * 0.8 + Math.sin(a) * own * 0.8, z + Math.cos(a) * own, t * 0.5, Math.sin(a), Math.cos(a), paint)); } if (last) for (let s = 0; s < S; s += 1) index.push(last[s], ring[s], ring[s + 1], last[s], ring[s + 1], last[s + 1]); last = ring; } return make; },
    // The plot itself: a slab with a dark line round it and a light kerb; `hole` leaves its middle open, for a pit or a pool.
    slab(paint, { hole = 0 } = {}) {
      const at = (n, r) => [Math.cos((n * TURN) / 6) * r, Math.sin((n * TURN) / 6) * r], band = (r0, r1, own, y = 0) => { for (let n = 0; n < 6; n += 1) { const [a, b] = at(n, r0), [c, d] = at(n + 1, r0), [e, f] = at(n + 1, r1), [g, h] = at(n, r1), i = [[a, y, b], [c, y, d], [e, y, f], [g, y, h]].map((p) => point(...p, 0, 1, 0, own)); index.push(i[0], i[2], i[1], i[0], i[3], i[2]); } };
      band(0.985, 0.955, PAINT.rim); band(0.955, 0.905, PAINT.edge);
      if (hole) { const S = 24; for (let s = 0; s < S; s += 1) { const t = (s / S) * TURN, u = ((s + 1) / S) * TURN, out = (a) => { const b = ((a % (TURN / 6)) + TURN / 6) % (TURN / 6) - TURN / 12, r = (0.905 * Math.cos(TURN / 12)) / Math.cos(b); return [Math.cos(a) * r, Math.sin(a) * r]; }, [a, b] = out(t), [c, d] = out(u), i = [[a, 0, b], [c, 0, d], [Math.cos(u) * hole, 0, Math.sin(u) * hole], [Math.cos(t) * hole, 0, Math.sin(t) * hole]].map((p) => point(...p, 0, 1, 0, paint)); index.push(i[0], i[2], i[1], i[0], i[3], i[2]); } }
      else { const mid = point(0, 0, 0, 0, 1, 0, paint); for (let n = 0; n < 6; n += 1) { const [a, b] = at(n, 0.905), [c, d] = at(n + 1, 0.905); index.push(mid, point(c, 0, d, 0, 1, 0, paint), point(a, 0, b, 0, 1, 0, paint)); } }
      for (let n = 0; n < 6; n += 1) { const [a, b] = at(n, 0.985), [c, d] = at(n + 1, 0.985), t = ((n + 0.5) * TURN) / 6, i = [[a, 0, b], [c, 0, d], [c, -0.45, d], [a, -0.45, b]].map((p) => point(...p, Math.cos(t), 0, Math.sin(t), PAINT.edge)); index.push(i[0], i[1], i[2], i[0], i[2], i[3]); }
      return make;
    },
    done() { const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(Float32Array.from(pos), 3)); g.setAttribute("normal", new BufferAttribute(Float32Array.from(nor), 3)); g.setAttribute("color", new BufferAttribute(Float32Array.from(col), 3)); g.setAttribute("lit", new BufferAttribute(Float32Array.from(lit), 1)); g.setIndex(index); return g; },
  };
  return make;
};

const { white, stone, dark, roof, pave, crop, ripe, pool, panel, grass, pit, deep, tower, blue, gold, tar, khaki, red, cream, slate, bronze, teal, night, sand, copper, flats, pinks, cyans } = PAINT;
// The glass tower with its round garden (offices.js, walk/glassTower.js), as small as it is from up here.
const glassTower = (m, { x, z, side, high }) => { const by = side * 0.17; m.box(x + side * 0.037, z, 0.324, 0.187, 0.012, white).disc(x - by, z + side * 0.01, 0.15, 0.016, grass).box(x + side * 0.03, z, 0.05, 0.12, 0.175, stone).box(x + by, z - side * 0.13, 0.12, 0.05, 0.187, grass).box(x + by, z + side * 0.034, 0.118, 0.15, high - 0.066, blue, { windows: 1, roof: white }).box(x + by, z + side * 0.034, 0.111, 0.143, high, blue, { y: high - 0.066, windows: 1, roof: dark }).round(x - by, z + side * 0.02, [[0.18, 0.165], [0.197, 0.165]], white, { sides: 28 }); for (const [a, b] of [[-0.31, -0.03], [-0.23, 0.12], [-0.23, -0.08]]) m.box(x + side * a, z + side * b, 0.008, 0.008, 0.18, white); };
// The same houses as whoever walks there sees (houses.js, walk/towers.js), as small as they are from up here. `tall`: 0.42 under a dome, 1 in the open; `towers`: the middle of a city.
const SKIN = { round: white, cream, frame: slate, fins: bronze, teal, stone: white, wing: night, garden: tower, deco: sand, neon: tar };
// A plot of a town on a green world: its stream, its paths and its houses, laid out as whoever walks there finds them (greenTown.js). Its trees are set by scene.js.
const M = 1 / 70, SMALL = {
  rings(m, { x, z, w, high, luck }) { const many = Math.round((high * 70 - 4.6) / 3.4) + 1; m.round(x, z, [[0, w * 0.72], [high, w * 0.68]], tower, { sides: 18, lid: grass }); for (let n = 0; n < many; n += 1) { const y = (4.6 + n * 3.4) * M, r = w * (0.86 + 0.13 * Math.sin(n * 1.7 + luck * 9)), a = n * 1.15 + luck * 6, o = 0.8 * M; m.round(x + Math.cos(a) * o, z + Math.sin(a) * o, [[y - 0.004, r], [y + 0.012, r]], white, { sides: 20, lid: grass }); } m.round(x, z, [[high, w * 0.42], [high + 0.04, w * 0.42], [high + 0.05, w * 0.3]], white, { sides: 16 }).box(x, z, 0.002, 0.002, high + 0.13, dark, { y: high }); },
  arch(m, { x, z, w, d, high }) { m.box(x, z, w * 0.95, d * 0.92, high, blue, { windows: 1, roof: white }).box(x, z, w * 0.56, d + 0.002, high * 0.86, grass, { y: 4.6 * M }); for (const s of [-1, 1]) m.box(x + s * w * 0.93, z, w * 0.1, d, high + 0.012, white).box(x + s * w * 0.6, z, w * 0.05, d + 0.004, high * 0.86, white); for (let y = 8 * M; y < high * 0.84; y += 6.8 * M) m.box(x, z, w * 0.56, d + 0.005, y + 0.008, white, { y }); m.box(x, z, w * 0.64, d + 0.004, high * 0.9, white, { y: high * 0.86 }).box(x, z, w, d, high + 0.022, white, { y: high }).slope(x, z, w * 0.7, d * 0.6, high + 0.024, high + 0.034, panel); },
  villa(m, { x, z, w, d, high, luck }) { m.box(x, z, w * 0.9, d * 0.86, 0.05, stone, { windows: 0.7 }).box(x, z, w, d, 0.062, white, { y: 0.05 }).box(x, z, w * 0.88, d * 0.84, high, white, { y: 0.06, windows: 1 }).box(x, z, w * 1.06, d * 1.08, high + 0.01, white, { y: high, roof: luck < 0.6 ? white : grass }); for (const s of luck < 0.6 ? [-0.5, 0.5] : [0.4]) m.slope(x + w * 0.2, z + s * d, w * 0.5, d * 0.3, high + 0.012, high + 0.02, panel); },
  glasshouse(m, { x, z, w }) { m.round(x, z, [[0, w], [0.008, w]], white, { sides: 24, lid: grass }).ball(x, z, w * 0.98, 0.008, tower, { high: w * 0.9, sides: 18, up: 5 }); },
};
const ribbon = (m, rows, y, paint, half) => { for (let n = 1; n < rows.length; n += 1) { const [[ax, az, ar = half], [bx, bz, br = half]] = [rows[n - 1], rows[n]], l = Math.hypot(bx - ax, bz - az) || 1, nx = -(bz - az) / l, nz = (bx - ax) / l; m.flat([[ax - nx * ar, az - nz * ar], [ax + nx * ar, az + nz * ar], [bx + nx * br, bz + nz * br], [bx - nx * br, bz - nz * br]].map(([x, z]) => [x * M, y, z * M]), paint); } };
const greenHomes = (m, at) => { const { stream, paths, bridges, square } = linesOn(at); m.slab(grass); ribbon(m, stream.map(([x, z, r]) => [x, z, r + 0.7]), 0.003, white); ribbon(m, stream, 0.006, pool); for (const path of paths) ribbon(m, path, 0.009, white, PATH); m.disc(square[0] * M, square[1] * M, square[2] * M, 0.009, white); for (const { x, z, turn, half } of bridges) { const c = Math.cos(turn) * half, s = Math.sin(turn) * half; ribbon(m, [[x - c, z - s], [x + c, z + s]], 0.013, white, PATH + 0.7); } };
const homes = (m, at, { tall = 0.42, towers = false, ...how }) => {
  const { nights, blooms, estates, green } = how; if (green) greenHomes(m, at); else m.slab(nights ? tar : pave); const office = towers && !nights && !blooms && !estates ? officeOn(at, tall) : null; if (office) glassTower(m, office); if (blooms) m.disc(0, 0, 0.3, 0.01, grass, { sides: 24 }).round(0, 0, [[0.12, 0.24], [0.12, 0.29], [0.14, 0.29], [0.14, 0.24]], white, { sides: 24, cap: false }); if (estates) for (const s of [-1, 1]) m.box(0, s * 0.236, 0.22, 0.186, 0.008, grass);
  for (const { x, z, w, d, high, luck: b, a, kind, lies } of homesOn(at, { tall, towers, ...how })) {
    const more = 0.12 * mixTall(tall); if (SMALL[kind]) { SMALL[kind](m, { x, z, w, d, high, luck: b }); continue; }
    if (kind === "low") { m.box(x, z, w, d, high, a > 0.5 ? white : stone, { roof: a > 0.8 ? dark : roof, windows: 1 }); if (a > 0.6) m.box(x + w * 0.3, z - d * 0.2, w * 0.3, d * 0.4, high + 0.05, roof, { y: high }); }
    else if (kind === "hall") m.box(x, z, w, d, 0.055, tower, { windows: 0.8 }).box(x, z, w + 0.006, d + 0.006, 0.076, white, { y: 0.055, roof: dark }).slope(x, z, w * 0.4, d * 0.5, 0.08, 0.1, panel);
    else if (kind === "estate") { m.box(x, z, w, d, 0.115, cream, { roof: grass, windows: 0.6 }); for (const s of [-1, 1]) m.box(x + (lies ? s * w * 0.48 : s * 0.013), z + (lies ? s * 0.013 : s * d * 0.48), lies ? w * 0.46 : w * 0.7, lies ? d * 0.7 : d * 0.46, high, flats, { roof: white, windows: 1 }); }
    else if (kind === "seat") { for (const s of [-1, 1]) m.round(x + s * 0.2, z, [[0, 0.1], [0.157, 0.1]], white, { sides: 16, lid: roof }).box(x + s * 0.127, z, 0.02, 0.05, 0.21, white).box(x + s * 0.127, z, 0.004, 0.004, 0.32, dark, { y: 0.21 }); m.box(x, z, 0.112, 0.105, 0.215, white, { windows: 1, roof }).round(x, z, [[0.215, 0.09], [0.24, 0.08], [0.245, 0.078], [0.275, 0.09], [0.285, 0.1], [0.305, 0.08], [0.33, 0.045]], white, { sides: 18 }); }
    else if (kind === "bloom") { const at_ = (v) => [high * v, w * (0.6 + 0.36 * Math.max(0, 1 - v / 0.4) ** 2 + 0.1 * v)]; m.round(x, z, [0, 0.08, 0.18, 0.3, 0.45, 0.7, 1].map(at_), blue, { sides: 18, lid: grass }).round(x, z, [[high * 0.4, w * 0.72], [high * 0.42, w * 0.72]], white, { sides: 18 }).round(x, z, [[high * 0.985, w * 0.72], [high * 1.01, w * 0.72]], white, { sides: 18, lid: grass }); for (let n = 0; n < 4; n += 1) { const a_ = (n / 4) * TURN + 0.4; for (const v of [0.06, 0.2, 0.34, 0.5, 0.64, 0.78]) { const r = at_(v)[1]; m.box(x + Math.cos(a_) * r, z + Math.sin(a_) * r, 0.012, 0.012, high * (v + 0.15), n % 2 ? grass : white, { y: high * v }); } } }
    else if (kind === "landmark") { m.round(x, z, [[0, 0.25], [0.06, 0.2], [0.12, 0.17]], tar, { sides: 20 }); for (const [a_, c, k, h] of [[0, 0, 0.1, 0.84], [-0.08, 0.05, 0.05, 1], [0.08, 0.06, 0.045, 0.72], [0.07, -0.07, 0.05, 0.94], [-0.07, -0.08, 0.045, 0.6]]) m.box(x + a_, z + c, k, k, high * h, tar, { windows: 0.7 }); for (const [sx, sz, paint] of [[1, 0, pinks], [-1, 0, cyans], [0, 1, cyans], [0, -1, pinks]]) m.box(x + sx * 0.135, z + sz * 0.135, sx ? 0.008 : 0.06, sz ? 0.008 : 0.06, high * 0.6, paint, { y: high * 0.4 }); m.round(x, z, [[high * 0.36, 0.16], [high * 0.37, 0.16]], dark, { sides: 16 }).box(x - 0.08, z + 0.05, 0.006, 0.006, high * 1.12, dark, { y: high }); }
    else if (kind === "twin") { m.box(x, z, w, d, 0.07, white, { roof }); for (const [s, k] of [[-1, 1], [1, 0.78]]) m.box(x + s * w * 0.66, z, w * 0.3, d * 0.9, high * k, white, { roof: dark, windows: 1 }); for (const k of [0.3, 0.6]) m.box(x, z, w * 0.4, d * 0.25, high * k + 0.05, tower, { y: high * k, windows: 1 }); }
    else {
      const paint = SKIN[kind], step = b > 0.5 ? more : 0; m.box(x, z, w, d, high, paint, { roof: kind === "cream" ? grass : roof, windows: 1 });
      if (kind === "neon") m.box(x + w * 0.5, z, 0.02, d + 0.006, high * 0.8, b > 0.5 ? pinks : cyans, { y: high * 0.35 });
      if (kind === "teal" && tall > 0.97) m.box(x, z, w * 0.76, d * 0.76, high + 0.1, paint, { y: high, windows: 1 }).round(x, z, [[high + 0.1, w * 0.95], [high + 0.19, 0.004]], copper, { sides: 4, cap: false });
      else if (kind === "deco" && tall > 0.97) m.box(x, z, w * 0.8, d * 0.8, high + 0.11, paint, { y: high, roof, windows: 1 }).box(x, z, w * 0.6, d * 0.6, high + 0.18, paint, { y: high + 0.11, roof, windows: 1 }).round(x, z, [[high + 0.18, w * 0.4], [high + 0.3, w * 0.05], [high + 0.46, 0.002]], copper, { sides: 8, cap: false });
      else if (kind !== "wing" && kind !== "frame" && step) m.box(x, z, w * 0.52, d * 0.6, high + step, paint, { y: high, roof: dark, windows: 1 });
    }
  }
};
const farm = (m, at) => {
  m.slab(pave); const rows = 11;
  for (let n = 0; n < rows; n += 1) for (let part = 0; part < 2; part += 1) { const z = -0.58 + (n + 0.5) * (1.16 / rows), room = Math.min(0.66, 0.86 - Math.abs(z) * 0.5), paint = hash(n >> 1, part + at, 2) > 0.62 ? ripe : crop; m.box((part ? 1 : -1) * room * 0.5, z, room * 0.47, 0.041, 0.035 + 0.02 * hash(n, part, at), paint); }
  m.round(0.77, -0.1, [[0, 0.085], [0.3, 0.085], [0.35, 0.03]], white, { sides: 12 });
};
const water = (m) => { m.slab(pave, { hole: 0.56 }); m.round(0, 0, [[0.07, 0.6], [0.07, 0.56]], white, { sides: 28, cap: false }).round(0, 0, [[0, 0.6], [0.07, 0.6]], white, { sides: 28, cap: false }).disc(0, 0, 0.565, 0.02, pool, { sides: 28 }); for (const x of [-0.62, 0.62]) m.round(x, -0.42, [[0, 0.13], [0.36, 0.13], [0.42, 0.06]], white, { sides: 14, lid: dark }); m.box(0, 0.7, 0.3, 0.07, 0.14, dark, { roof }); };
const power = (m, at, { windy = false, grown = false } = {}) => { m.slab(pave); for (let r = 0; r < 5; r += 1) for (let c = 0; c < 4; c += 1) { const x = -0.51 + c * 0.34, z = -0.52 + r * 0.26; if (Math.abs(x) + Math.abs(z) * 0.58 > 0.86 || (grown && Math.hypot(x, z) < 0.36)) continue; m.slope(x, z, 0.15, 0.09, 0.04, 0.15, panel); }
  // (The power station of a great city, walk/plant.js.)
  if (grown) { m.round(0, 0, [[0, 0.217], [0.02, 0.2]], stone, { sides: 8, lid: dark }).round(0, 0, [[0.02, 0.18], [0.09, 0.155]], white, { sides: 8, lid: dark }).round(0, 0, [[0.09, 0.045], [0.24, 0.045]], cyans, { sides: 12 }).round(0, 0, [[0.235, 0.075], [0.25, 0.123], [0.29, 0.123], [0.31, 0.105]], white, { sides: 8 }).round(0, 0, [[0.31, 0.09], [0.35, 0.03]], dark, { sides: 16 }).box(0, 0, 0.002, 0.002, 0.41, dark, { y: 0.35 }); for (const [x, z] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) m.box(x * 0.1, z * 0.1, 0.028, 0.028, 0.27, white); }
  // (Wind wheels, where they stand on foot. From up here they are drawn a little thicker.)
  if (windy) for (const [n, [x, z]] of WHEELS.at.entries()) { const [px, pz, y, l] = [x * M, z * M, WHEELS.high * M, WHEELS.blade * M]; m.round(px, pz, [[0, 0.013], [y, 0.007]], white, { sides: 8 }).box(px, pz + 0.012, 0.009, 0.026, y + 0.009, white, { y: y - 0.009 }); for (let k = 0; k < 3; k += 1) { const a = n * 0.7 + (k / 3) * TURN, [c, s] = [Math.cos(a), Math.sin(a)], w = 0.009, q = (side, far) => [px + c * far - s * side, y + s * far + c * side, pz + 0.042]; m.blade([q(-w, 0), q(-w * 0.3, l), q(w * 0.3, l), q(w, 0)], white); } } };
const mine = (m) => {
  m.slab(pave, { hole: 0.7 }); const rings = [[0, 0.7]]; for (let n = 0; n < 5; n += 1) { const r = 0.7 - n * 0.13; rings.push([-0.085 * (n + 1), r - 0.02]); if (n < 4) rings.push([-0.085 * (n + 1), r - 0.13]); }
  // (Rings that go down give walls seen from inside.)
  for (let n = 1; n < rings.length; n += 1) m.round(0, 0, [rings[n - 1], rings[n]], n % 2 ? deep : pit, { sides: 24, cap: false });
  m.disc(0, 0, 0.17, -0.425, deep).box(0.72, -0.36, 0.08, 0.08, 0.55, dark).box(0.6, -0.36, 0.2, 0.03, 0.6, gold, { y: 0.55 }).box(-0.74, 0.2, 0.08, 0.14, 0.16, stone, { roof: dark });
};
const works = (m) => { m.slab(pave).box(-0.2, 0.05, 0.4, 0.3, 0.2, dark, { windows: 0.5 }); for (let n = 0; n < 5; n += 1) m.box(-0.52 + n * 0.16, 0.05, 0.035, 0.3, 0.25, roof, { y: 0.2 }); m.box(0.46, -0.05, 0.16, 0.36, 0.32, stone, { windows: 1, roof: dark }); for (const [x, z, h] of [[-0.35, -0.46, 0.8], [-0.08, -0.5, 0.92]]) m.round(x, z, [[0, 0.1], [h * 0.8, 0.07], [h * 0.8, 0.078], [h, 0.075]], white, { sides: 12, lid: tar }); };
const lab = (m) => { m.slab(pave).box(-0.28, 0.08, 0.3, 0.22, 0.24, white, { windows: 1, roof }).box(-0.28, 0.08, 0.14, 0.1, 0.33, dark, { y: 0.24 }).ball(0.34, -0.1, 0.31, 0, white, { high: 0.34 }).round(-0.3, -0.48, [[0, 0.1], [0.3, 0.1]], stone, { sides: 14 }).box(0.34, 0.52, 0.16, 0.09, 0.12, tower, { windows: 1 }); };
const shipyard = (m) => { m.slab(pave).box(0, 0, 0.62, 0.18, 0.08, dark).ship(0, 0, 0.56, 0.12, 0.09, white); for (const x of [-0.45, 0.45]) m.box(x, -0.36, 0.045, 0.045, 0.62, gold).box(x, -0.18, 0.03, 0.22, 0.66, gold, { y: 0.61 }); m.box(0, 0.5, 0.36, 0.1, 0.2, stone, { windows: 1, roof: dark }); };
const port = (m) => { m.slab(pave).round(0, 0, [[0, 0.72], [0.03, 0.72]], tar, { sides: 32 }).disc(0, 0, 0.57, 0.034, gold, { sides: 32, hole: 0.51 }).ship(0.02, 0, 0.46, 0.15, 0.05, white).box(-0.1, -0.13, 0.1, 0.05, 0.1, dark, { y: 0.05 }).box(-0.1, 0.13, 0.1, 0.05, 0.1, dark, { y: 0.05 }).box(0.8, 0, 0.04, 0.04, 0.4, white).box(0.8, 0, 0.07, 0.07, 0.48, tower, { y: 0.4, windows: 1 });
  // (The beacon across from its tower, walk/plant.js.)
  m.round(-0.76, 0, [[0, 0.1], [0.025, 0.1], [0.045, 0.05], [0.07, 0.025]], white, { sides: 20 }).round(-0.76, 0, [[0.07, 0.016], [0.52, 0.01]], cyans, { sides: 8 }).round(-0.76, 0, [[0.44, 0.045], [0.49, 0.045], [0.62, 0.014], [0.66, 0.003]], white, { sides: 3 }); for (let n = 0; n < 3; n += 1) { const a = Math.PI + (n / 3) * TURN; for (let k = 0; k < 6; k += 1) m.box(-0.76 + Math.cos(a) * (0.09 - k * 0.01), Math.sin(a) * (0.09 - k * 0.01), 0.013, 0.013, 0.075 * (k + 1), white, { y: 0.075 * k }); } };
const garrison = (m) => {
  m.slab(khaki); for (let n = 0; n < 6; n += 1) { const t = (n / 6) * TURN, x = Math.cos(t) * 0.76, z = Math.sin(t) * 0.76; m.round(x, z, [[0, 0.06], [0.3, 0.06], [0.3, 0.09], [0.4, 0.09]], dark, { sides: 8, lid: tar }); }
  for (const z of [-0.36, -0.12, 0.12]) m.box(-0.22, z, 0.3, 0.08, 0.15, stone, { windows: 1, roof: khaki }); m.box(0.34, -0.12, 0.16, 0.3, 0.13, dark, { roof: tar }).round(0.34, -0.12, [[0.13, 0.1], [0.2, 0.09]], dark, { sides: 10 }).box(0.34, 0.06, 0.02, 0.16, 0.19, tar, { y: 0.15 }).box(0, 0.44, 0.012, 0.012, 0.55, white).box(0.1, 0.44, 0.09, 0.006, 0.54, red, { y: 0.42 });
};
const park = (m) => { m.slab(grass).disc(0.2, -0.1, 0.3, 0.012, pool, { sides: 22, wide: 1.25 }).disc(-0.42, 0.34, 0.1, 0.012, pave, { sides: 12 }).box(-0.12, 0.42, 0.34, 0.03, 0.008, pave).box(-0.2, 0, 0.03, 0.44, 0.008, pave); };
const air = (m) => { m.slab(pave); for (const x of [-0.33, 0.33]) m.round(x, 0.02, [[0, 0.3], [0.2, 0.25], [0.42, 0.22], [0.62, 0.25], [0.62, 0.2], [0.5, 0.18]], white, { sides: 20, lid: tar }); m.box(0, 0.56, 0.5, 0.1, 0.14, dark, { roof }).box(0, -0.5, 0.3, 0.08, 0.2, stone, { windows: 1, roof: dark }); };

// What stands on a plot while something is being built there: a crane, a frame half up, and what it is made of.
const site = (m) => {
  m.slab(pave).box(-0.1, 0.05, 0.34, 0.26, 0.05, stone);
  for (const x of [-0.42, -0.1, 0.22]) for (const z of [-0.19, 0.29]) m.box(x, z, 0.025, 0.025, 0.34, dark);
  m.box(-0.1, -0.19, 0.345, 0.02, 0.36, dark, { y: 0.33 }).box(-0.1, 0.29, 0.345, 0.02, 0.36, dark, { y: 0.33 });
  m.box(0.5, -0.1, 0.035, 0.035, 0.95, gold).box(0.26, -0.1, 0.44, 0.03, 0.99, gold, { y: 0.95 }).box(0.66, -0.1, 0.07, 0.06, 0.97, dark, { y: 0.87 }).box(-0.08, -0.1, 0.008, 0.008, 0.95, dark, { y: 0.55 }).box(-0.08, -0.1, 0.07, 0.05, 0.56, stone, { y: 0.49 });
  m.box(0.45, 0.5, 0.14, 0.08, 0.1, roof).box(0.1, 0.62, 0.1, 0.07, 0.07, gold).box(-0.4, -0.55, 0.16, 0.07, 0.08, stone);
};
// What the first of them landed in, and live in until there are homes: their ship on its legs, three round huts joined up, and two panels.
const camp = (m) => {
  m.slab(pave).round(0.36, -0.26, [[0.12, 0.17], [0.18, 0.23], [0.46, 0.2], [0.6, 0.09]], white, { sides: 14, lid: dark });
  for (const [x, z] of [[-0.21, -0.21], [0.21, -0.21], [-0.21, 0.21], [0.21, 0.21]]) m.box(0.36 + x, -0.26 + z, 0.022, 0.022, 0.24, dark).box(0.36 + x * 1.1, -0.26 + z * 1.1, 0.05, 0.05, 0.02, dark);
  for (const [x, z, r] of [[-0.36, -0.2, 0.22], [-0.3, 0.34, 0.19], [0.14, 0.42, 0.17]]) m.ball(x, z, r, 0, white, { high: r * 0.9, sides: 16 });
  m.box(-0.33, 0.08, 0.05, 0.2, 0.1, stone).box(-0.08, 0.38, 0.18, 0.05, 0.1, stone).slope(0.56, 0.18, 0.12, 0.09, 0.05, 0.17, panel).slope(0.56, 0.42, 0.12, 0.09, 0.05, 0.17, panel).box(-0.02, -0.02, 0.07, 0.05, 0.08, gold).box(0.1, 0.06, 0.05, 0.05, 0.06, stone).box(-0.6, 0.06, 0.012, 0.012, 0.44, dark);
};
const BUILD = { homes, farm, water, power, mine, works, lab, shipyard, port, garrison, park, air, site, camp };
export const KINDS = Object.freeze(Object.keys(BUILD));
export const districtGeometry = (kind, at, how = {}) => { const m = maker(); (BUILD[kind] || ((own) => own.slab(pave)))(m, at, how); return m.done(); };
// Where a park's own trees stand: [x, z, how big].
export const parkTrees = (at) => Array.from({ length: 46 }, (_, n) => { const t = hash(n, at, 21) * TURN, r = Math.sqrt(hash(n, at, 22)) * 0.76; return [Math.cos(t) * r, Math.sin(t) * r, 0.075 + 0.05 * hash(n, at, 23)]; }).filter(([x, z]) => Math.hypot((x - 0.2) / 1.25, z + 0.1) > 0.36 && Math.abs(x + 0.2) > 0.07 && Math.abs(z - 0.42) > 0.07);
