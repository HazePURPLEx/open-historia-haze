/*! Open Historia — columns of basalt as they stand, for a piece of ground near him © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `columns`. columns.js says where each stands and how high; here they get their shapes: a top with as many corners as it has neighbours, and a side wherever the column beside it is lower. In the finest pieces of tiles.js that is all the ground there is; in the
// next ones only the cliffs and what lies at their feet are drawn so, since of the rest nothing but its tops is seen from there; and from some way off whole bundles of columns stand for the single ones. Made beside the picture (worker.js). Pure.
import { DEEP, sown, standsAt, standsOut, WIDE } from "./columns.js";

/** How many sizes of pieces have columns, the finest first; how far under the sea they still count, in metres; what `broad` is counted in, in metres; and how long a side can be, in metres; and how far off, in sides of the next size, the two finest sizes of pieces are cut (tiles.js REACH for all others): they are the heaviest by far. */
export const SIZES = 6, UNDER = 9, FAR = 160, LONG = 1.6, CLOSE = Object.freeze([1.1, 1.6]);
/** How steep a square of the ground must be for its columns to be drawn where not all are, and how much of a cliff may stand over it. */
const STEEP = 0.8, FOOT = 0.22, SLOPE = 0.24, REACH = 1.45;
/** Up to which size all that lies at the foot of a cliff has columns too: further off only where it slopes (SLOPE), since of what is level nothing but its tops would be seen, and those the ground is painted with. */
export const FEET = 2;
// (A bundle says how wide it is as well: columnLook.js sees single columns on it.)
// (ONE: the top of a single column in any but the finest pieces: how far it is to its edge is not told there but looked for, as on plain ground.)
const TOP = 128, ONE = 136, SIDE_ = 255;
/** How many times as wide as a column the bundles are in pieces of a size, the finest 0. */
export const bundled = (size) => (size < 2 ? 1 : 2 ** size);
/** Which squares of a net have columns. `of(i, j)`: { high: over the sea, wall, free } of a point; `size`: how long a square is in metres; `all`: whether level ones have them too; `feet`: whether level ones at the foot of a cliff do. */
export const pillared = (of, i, j, by, size, all, feet = true) => {
  let least = Infinity, most = -Infinity, wall = 0; for (let n = 0; n < 4; n += 1) { const [high, foot, free] = of(i + (n & 1) * by, j + (n >> 1) * by); if (free < 0.02) return false; if (high < least) least = high; if (high > most) most = high; if (foot > wall) wall = foot; }
  return most > -UNDER && (all || most - least > STEEP * size || (wall > FOOT && most > -2 && (feet || most - least > SLOPE * size)));
};
/** `top(i, j)`: how high the column of a cell stands, in metres over the world's zero; `x`, `y`: where the net begins on its face, in metres, `step`: how long its squares are, `side`: how many there are; `has(i, j)`: which of them have columns; `range`: how far off that takes its place;
    `fine`: these are the finest pieces; `level(x, y)`: how high the coarser ground lies there, or null where it has columns; `ground(x, y)`: how high these squares themselves lie there. `strays(x, y)`: whether one that stands well over the others (columns.js standsOut) is drawn there though the square has none. `put(x, y, high, out)`: where a point of the face lies in the piece; `spot`: { x, y }: what is counted there for the grain. Gives { position, normal, spot, low, pillar, broad, index }, or null where there are none. */
export const makeColumns = ({ top, by = 1, x, y, step, side, has, level, ground = () => Infinity, strays = () => false, fine = by === 1, range, put, spot }) => {
  const long = step * side, more = 0.75 * by, W = WIDE * by, D = DEEP * by, less = Math.log2(by) * 8, i0 = Math.floor((x - more) / W) - 3, j0 = Math.floor((y - more) / D) - 3, wide = Math.ceil((long + more * 2) / W) + 7, deep = Math.ceil((long + more * 2) / D) + 7, sites = new Float64Array(wide * deep * 2), tops = new Float64Array(wide * deep).fill(NaN), own = [0, 0], p = [0, 0, 0];
  for (let j = 0; j < deep; j += 1) for (let i = 0; i < wide; i += 1) { standsAt(i0 + i, j0 + j, own, by); sites[(j * wide + i) * 2] = own[0]; sites[(j * wide + i) * 2 + 1] = own[1]; }
  const topAt = (n) => { if (Number.isNaN(tops[n])) tops[n] = top(i0 + (n % wide), j0 + Math.floor(n / wide)); return tops[n]; };
  // (A little more than its squares, so that no gap is left beside them.)
  const inside = (u, v) => { const i = Math.floor((u - x) / step), j = Math.floor((v - y) / step); return i >= 0 && j >= 0 && i < side && j < side && has(i, j); }, wanted = (u, v) => inside(u, v) || inside(u - more, v) || inside(u + more, v) || inside(u, v - more) || inside(u, v + more);
  const position = [], normal = [], spots = [], low = [], pillar = [], broad = [], index = []; let count = 0;
  const add = (u, v, high, nx, ny, nz, luck, edge, kind, far, a, b, sinks) => { put(u, v, high, p); position.push(p[0], p[1], p[2]); normal.push(nx, ny, nz); spots.push(spot.x + u - x, spot.y + v - y); low.push(sinks, range); pillar.push(luck, Math.max(0, Math.min(255, Math.round(edge * 255))), kind, Math.max(0, Math.min(255, Math.round(far * 255)))); broad.push(short(a), short(b)); count += 1; return count - 1; };
  const short = (v) => Math.round(Math.max(-1, Math.min(1, v / FAR)) * 32767), N = [0, 0, 0], out = [0, 0, 0], frame = { r: [0, 0, 0], u: [0, 0, 0], v: [0, 0, 0] };
  { const mid = [x + long / 2, y + long / 2], a = [0, 0, 0], b = [0, 0, 0], c = [0, 0, 0], d = [0, 0, 0]; put(mid[0] - 5, mid[1], 0, a); put(mid[0] + 5, mid[1], 0, b); put(mid[0], mid[1] - 5, 0, c); put(mid[0], mid[1] + 5, 0, d); for (let n = 0; n < 3; n += 1) { frame.r[n] = (b[n] - a[n]) / 10; frame.u[n] = (d[n] - c[n]) / 10; } const [q, r] = [frame.r, frame.u]; frame.v = [q[1] * r[2] - q[2] * r[1], q[2] * r[0] - q[0] * r[2], q[0] * r[1] - q[1] * r[0]]; const l = Math.hypot(...frame.v); for (let n = 0; n < 3; n += 1) frame.v[n] /= l; }
  const leans = (a, b, up) => { for (let n = 0; n < 3; n += 1) N[n] = frame.r[n] * a + frame.u[n] * b + frame.v[n] * up; const l = Math.hypot(N[0], N[1], N[2]); for (let n = 0; n < 3; n += 1) out[n] = Math.round((N[n] / l) * 127); return out; };
  // (Beside one that isn't drawn here, a side goes down as far as the lowest of those round it: over the edge of the piece they may be of another size, and lower.)
  const lowestBy = (m) => { const a = i0 + (m % wide), b = j0 + Math.floor(m / wide); let least = Infinity; for (let j = -2; j <= 2; j += 1) for (let i = -2; i <= 2; i += 1) least = Math.min(least, top(a + i, b + j)); return least; };
  let ring = [], next = [];
  for (let j = 2; j < deep - 2; j += 1) for (let i = 2; i < wide - 2; i += 1) {
    const n = j * wide + i, u = sites[n * 2], v = sites[n * 2 + 1]; const out_ = by === 1 && standsOut(i0 + i, j0 + j), lone = !wanted(u, v); if (lone && (fine || !out_ || !strays(u, v))) continue; const high = topAt(n), under = out_ ? level(u, v) : null;
    const luck = (sown(i0 + i, j0 + j, 61) >>> 16) & 255;
    // Its outline: what is nearer to it than to any of the others. Each corner is [across, along, whose side begins there].
    ring = [[-REACH * by, -REACH * by, -1], [REACH * by, -REACH * by, -1], [REACH * by, REACH * by, -1], [-REACH * by, REACH * by, -1]];
    for (let b = -2; b <= 2; b += 1) for (let a = -2; a <= 2; a += 1) {
      if (!a && !b) continue; const m = n + b * wide + a, dx = sites[m * 2] - u, dy = sites[m * 2 + 1] - v, l = dx * dx + dy * dy; if (l > 8.2 * by * by) continue; const half = l / 2; let cut = false; for (const q of ring) if (q[0] * dx + q[1] * dy > half) { cut = true; break; } if (!cut) continue;
      next = []; for (let k = 0; k < ring.length; k += 1) { const A = ring[k], B = ring[(k + 1) % ring.length], sa = A[0] * dx + A[1] * dy - half, sb = B[0] * dx + B[1] * dy - half; if (sa <= 0) next.push(A); if (sa <= 0 !== sb <= 0) { const t = sa / (sa - sb); next.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, sa <= 0 ? m : A[2]]); } } ring = next;
    }
    // How high the coarser ground lies under its middle and each of its corners, for it to slide there before that takes its place. (As one, or not at all: where a corner stands among the coarser columns and another beside them, its sides would be torn open. One that stands high over that ground is part of a cliff and stays, else there would be a door in the cliff. Its sides go down with its top, foot and all.)
    const mids = fine && out_ ? null : level(u, v); let slides = mids !== null && (lone || high - mids < 1.2 * by); const to = ring.map((q) => { const its = slides ? level(u + q[0], v + q[1]) : null; if (its === null) slides = false; return its; }), sunk = (k, q) => (slides ? slope(q) - to[k] : 0);
    // (The ring goes round so that its top looks up.)
    const many = ring.length, hash = (Math.imul(n + luck, 2654435761) >>> 0) / 4294967296, turn = hash * 6.283, tilt = (0.055 / by) * ((luck * 37) % 256) / 255; let around = 0, lowest = Infinity; for (const q of ring) if (q[2] >= 0) { const its = topAt(q[2]); around += Math.max(-1, Math.min(3, its - high)); if (its < lowest) lowest = its; } around /= many;
    const [ax, ay, az] = leans(Math.cos(turn) * tilt, Math.sin(turn) * tilt, 1), slope = (q) => high - (q[0] * Math.cos(turn) + q[1] * Math.sin(turn)) * tilt, shut = Math.max(0, around), free = high - lowest; let inner = 9; for (let k = 0; k < many; k += 1) { const A = ring[k], B = ring[(k + 1) % many]; inner = Math.min(inner, Math.abs(A[0] * B[1] - A[1] * B[0]) / Math.max(1e-6, Math.hypot(B[0] - A[0], B[1] - A[1]))); }
    const kind = fine ? TOP : by === 1 ? ONE : TOP - less, mid = fine ? add(u, v, high, ax, ay, az, luck, inner, kind, 1, shut, free, slides ? high - mids : 0) : 0, first = count; for (let k = 0; k < many; k += 1) { const q = ring[k]; add(u + q[0], v + q[1], slope(q), ax, ay, az, luck, 0, kind, 1, shut, free, sunk(k, q)); }
    if (fine) for (let k = 0; k < many; k += 1) index.push(mid, first + k, first + ((k + 1) % many)); else for (let k = 1; k < many - 1; k += 1) index.push(first, first + k, first + k + 1);
    for (let k = 0; k < many; k += 1) {
      const A = ring[k], B = ring[(k + 1) % many], m = A[2]; if (m < 0) continue; const beside = wanted(sites[m * 2], sites[m * 2 + 1]), next_ = beside ? topAt(m) : Math.min(topAt(m), ground(sites[m * 2], sites[m * 2 + 1])), its = under === null ? next_ : Math.min(next_, under - 0.25), dx = sites[m * 2] - u, dy = sites[m * 2 + 1] - v, l = Math.hypot(dx, dy), base = (beside ? its : Math.min(its, lowestBy(m))) - (beside && slides && fine ? 0.06 : 1.3 * by), a = slope(A), b = slope(B), foot = Math.min(a, b);
      // (One beside it that isn't drawn, since its own square is level, and higher: the side which that one turns this way has to be there all the same, or one looks through the cliff.)
      if (!beside && !lone && next_ > foot + 0.3 * by) {
        const w = Math.hypot(B[0] - A[0], B[1] - A[1]) / (LONG * by), [nx, ny, nz] = leans(-dx / l, -dy / l, 0.03), its_ = (sown(i0 + (m % wide), j0 + Math.floor(m / wide), 61) >>> 16) & 255, under_ = foot - 1.6 * by, s = count; for (const [q, edge] of [[B, 0], [A, 1]]) for (const up of [next_, under_]) add(u + q[0], v + q[1], up, nx, ny, nz, its_, edge, SIDE_ - less, w, up - foot, next_ - up, 0);
        index.push(s, s + 1, s + 2, s + 2, s + 1, s + 3); continue;
      }
      if (Math.max(a, b) <= its - 0.05) continue;
      const la = sunk(k, A), lb = sunk((k + 1) % many, B), w = Math.hypot(B[0] - A[0], B[1] - A[1]) / (LONG * by), [nx, ny, nz] = leans(dx / l, dy / l, 0.03), s = add(u + A[0], v + A[1], a, nx, ny, nz, luck, 0, SIDE_ - less, w, a - its, 0, la); add(u + B[0], v + B[1], b, nx, ny, nz, luck, 1, SIDE_ - less, w, b - its, 0, lb); add(u + A[0], v + A[1], base, nx, ny, nz, luck, 0, SIDE_ - less, w, base - its, a - base, la); add(u + B[0], v + B[1], base, nx, ny, nz, luck, 1, SIDE_ - less, w, base - its, b - base, lb);
      index.push(s, s + 2, s + 1, s + 1, s + 2, s + 3);
    }
  }
  if (!index.length) return null; return { position: new Float32Array(position), normal: new Int8Array(normal), spot: new Float32Array(spots), low: new Float32Array(low), pillar: new Uint8Array(pillar), broad: new Int16Array(broad), index: count < 65536 ? new Uint16Array(index) : new Uint32Array(index) };
};
