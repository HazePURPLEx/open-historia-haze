/*! Open Historia — the houses of the real Earth, built from their outlines on the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The map knows a house's outline, how high it is and sometimes its colour. What it is built of, its roof and its chimneys are made up here, the same each time. `full`: as it is seen from the street;
// otherwise plain blocks for the houses further off. Everything is measured in the piece's own metres first (pieces.js) and set onto the globe at the end, as the ground's pieces are (open/tiles.js).
import earcut from "earcut";
import { hash } from "../ground/land.js";
import { areaOf, middleOf, offNet } from "./pieces.js";
import { frontsOf } from "./written.js";

// What stuff.js calls a wall with windows, a front of glass, and paint; and what look.js adds: a lead roof, slates, a wall without windows, blocks of stone, paving, a road on a bridge and a railway on one, the leaves of trees far off, and walls with pointed windows between ribs, shining paint and dark glass. (200 to 229 are the cities' of other worlds.)
export const MADE = Object.freeze({ glass: 3, wall: 4, paint: 14, lead: 230, slate: 231, plain: 232, stone: 233, paved: 234, road: 235, rails: 236, leaf: 237, gothic: 238, gloss: 239, dark: 240 });
/** How wide a window's part of a wall is and how high a floor, over the ground floor: walk/stuff.js and walk/plan.js have the same. */
export const BAY = 3.1, FLOOR = 3.4, FIRST = 4.6;
const DEEP = 2.5; // (So far into the ground every wall goes, so that none hangs over a slope.)

export const lin = (hex) => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255].map((v) => { const s = v / 255; return 255 * (s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4); }); };
const BRICK = ["#a8906a", "#9a8262", "#b09a78", "#93593f", "#84503c", "#a26a4c", "#8d7a62"].map(lin), PALE = ["#e4dccb", "#d9cfba", "#e9e3d6"].map(lin), STONE = ["#cbc2ae", "#bfb59f", "#d2cab8", "#b5ab97", "#a99e8a"].map(lin), GREY = ["#a8a59c", "#96948d", "#8b8f92"].map(lin), GLASS = ["#5d6f7c", "#6d7d86", "#4d5e6a", "#7c878b"].map(lin), SLATE = ["#5e6063", "#505357", "#686866", "#6d5a4e"].map(lin), LEAD = ["#8b8a86", "#726f6a", "#9d978c", "#7e776d", "#b0a898", "#5d5b58", "#8f7f6d"].map(lin);
const LEAF = [16, 24, 7];
const NAMED = { white: "#e8e6e0", grey: "#8c8c8a", gray: "#8c8c8a", black: "#2c2c2e", silver: "#b4b8ba", brown: "#7a5a42", red: "#9a4a3a", beige: "#d8cbb0", yellow: "#cdb679", maroon: "#6e3530", green: "#6d7f66", blue: "#5d7690", orange: "#b87a4c", lightbrown: "#b59a78", light_brown: "#b59a78", cream: "#eadfc6", "yellow-brown": "#b3965f", darkbrown: "#6b4f3a", dark_brown: "#6b4f3a", lightblue: "#a9bcc8", lightgrey: "#c2c1bc", lightgray: "#c2c1bc", light_grey: "#c2c1bc", darkgrey: "#5e6062", dark_grey: "#5e6062", tan: "#c0a57e", pink: "#d3aaa0", peach: "#dcb394" };
const from = (list, r) => list[Math.floor(r * 0.9999 * list.length)], mixed = (a, b, k) => a.map((v, n) => v + (b[n] - v) * k), shade = (c, k) => c.map((v) => Math.min(255, v * k));
/** A colour from the map as walls have it: duller than somebody drew it, or null where it says nothing. */
const ownColour = (said) => { const hex = NAMED[said.toLowerCase()] || (/^#[0-9a-f]{6}$/i.test(said) ? said : /^#[0-9a-f]{3}$/i.test(said) ? `#${[...said.slice(1)].map((v) => v + v).join("")}` : null); if (!hex) return null; const c = lin(hex); if (Math.min(...c) > 253) return null; const grey = c[0] * 0.35 + c[1] * 0.5 + c[2] * 0.15; return mixed(mixed(c, [grey, grey, grey], c[0] - c[2] > 110 ? 0.7 : 0.45), STONE[0], 0.3); };

/** What a house is made of, by its size and by chance: { kind, colour, lead, slate, slim, luck, r: three numbers }. */
export const madeOf = ({ high, low, colour, rings, as = null }) => {
  const [mx, mz] = middleOf(rings[0]), area = Math.abs(areaOf(rings[0])), id = Math.round(mx * 3 + mz * 7), r1 = hash(id, 1, 5), r2 = hash(id, 2, 5), r3 = hash(id, 3, 5), tall = high - low, slim = tall < 2.6 || area < 14; let kind = MADE.wall, c;
  if (high > 48 && low < 5 && r1 > 0.22 && !colour) { kind = MADE.glass; c = from(GLASS, r2); } else if (area > 900 && r1 < 0.45 && high > 16) { c = r2 < 0.25 ? from(GREY, r1 * 2) : from(STONE, r1 / 0.45); if (r2 > 0.72) { kind = MADE.glass; c = from(GLASS, r3); } } else c = r1 < 0.5 ? from(BRICK, r2) : r1 < 0.86 ? from(STONE, r2) : from(PALE, r2);
  if (colour) { const own = ownColour(colour); if (own) { c = own; if (kind === MADE.glass && high < 48) kind = MADE.wall; } } if (slim) kind = tall > 8 ? MADE.plain : MADE.paint; const modern = kind === MADE.wall && area > 420 && high > 14 && hash(id, 6, 5) < 0.42; if (as) { kind = low < 1 && tall < 7 ? MADE.stone : MADE.gothic; c = as; }
  // (Pale stone in full sun would be white in the picture: the paler, the more it is held back.)
  const pale = (c[0] * 0.35 + c[1] * 0.5 + c[2] * 0.15) / 255; if (kind !== MADE.glass) c = shade(c, 0.98 - 0.42 * pale).map((v, n) => v * [1.03, 0.985, 0.88][n]);
  return { kind, colour: shade(c, 0.86 + 0.24 * r3), lead: shade(from(LEAD, hash(id, 4, 5)), 0.42 + 0.55 * r1), slate: shade(from(SLATE, r3), 0.8 + 0.4 * r1), slim, luck: (Math.floor(r3 * 2000) + (modern ? 2048 : 0)) / 4096, modern, r: [r1, r2, r3], id, area, middle: [mx, mz] };
};

/** Points and what joins them, as many as there come to be. */
export const lot = () => {
  let room = 1 << 14, n = 0, m = 0, pos = new Float32Array(room * 3), nor = new Int8Array(room * 4), tint = new Uint8Array(room * 4), stuff = new Float32Array(room * 4), net = new Uint32Array(room * 2); const twice = (a) => { const b = new a.constructor(a.length * 2); b.set(a); return b; };
  return {
    point(x, y, z, nx, ny, nz, c, kind, luck, u, v) { if (n === room) { room *= 2; pos = twice(pos); nor = twice(nor); tint = twice(tint); stuff = twice(stuff); } const a = n * 3, b = n * 4; pos[a] = x; pos[a + 1] = y; pos[a + 2] = z; nor[b] = nx * 127; nor[b + 1] = ny * 127; nor[b + 2] = nz * 127; tint[b] = c[0]; tint[b + 1] = c[1]; tint[b + 2] = c[2]; stuff[b] = kind; stuff[b + 1] = luck; stuff[b + 2] = u; stuff[b + 3] = v; return n++; },
    three(a, b, c) { if (m + 3 > net.length) net = twice(net); net[m] = a; net[m + 1] = b; net[m + 2] = c; m += 3; }, get points() { return n; },
    /** Set onto the globe: `i`, `j`: the piece, `wide`: its metres, `radius` of the globe. Its places are counted from `middle`. */
    done(i, j, wide, radius) {
      const p = [0, 0, 0], up = offNet(i + 0.5, j + 0.5), a = Math.atan2(up[0], up[2]), east = [Math.cos(a), 0, -Math.sin(a)], south = [up[1] * Math.sin(a), -Math.hypot(up[0], up[2]), up[1] * Math.cos(a)], middle = up.map((v) => v * radius), position = new Float32Array(n * 3), normal = new Int8Array(n * 4);
      for (let k = 0; k < n; k += 1) { offNet(i + pos[k * 3] / wide, j + pos[k * 3 + 2] / wide, p); const r = radius + pos[k * 3 + 1], x = nor[k * 4], y = nor[k * 4 + 1], z = nor[k * 4 + 2]; for (let q = 0; q < 3; q += 1) { position[k * 3 + q] = p[q] * r - middle[q]; normal[k * 4 + q] = east[q] * x + up[q] * y + south[q] * z; } }
      return { middle, position, normal, tint: tint.slice(0, n * 4), stuff: stuff.slice(0, n * 4), index: net.slice(0, m) };
    },
  };
};
export const lentBy = (shape) => [shape.position, shape.normal, shape.tint, shape.stuff, shape.index].map((one) => one.buffer);

export const quad = (b, p, n, c, kind, luck, uv) => { const at = p.map((o, k) => b.point(o[0], o[1], o[2], n[0], n[1], n[2], c, kind, luck, uv[k][0], uv[k][1])); b.three(at[0], at[2], at[1]); b.three(at[0], at[3], at[2]); };
/** The sides of a ring, one after the other, each with the outside on the same hand: calls `take(a, b, long, dx, dz)`, its outside being (dz, -dx). `hole`: the outside is within. */
export const sides = (ring, take, hole = false) => { const many = ring.length / 2, on = (areaOf(ring) > 0) !== hole; for (let k = 0; k < many; k += 1) { const i = on ? k : many - 1 - k, j = on ? (k + 1) % many : (2 * many - 2 - k) % many, a = [ring[i * 2], ring[i * 2 + 1]], c = [ring[j * 2], ring[j * 2 + 1]], long = Math.hypot(c[0] - a[0], c[1] - a[1]); if (long > 0.05) take(a, c, long, (c[0] - a[0]) / long, (c[1] - a[1]) / long, k); } };
/** Where the windows of a wall are: how many side by side and one over the other, and how far in from its start. (Also for what streets/fronts.js puts round them.) */
export const windowsOf = (long, tall) => { const across = Math.floor((long - 0.5) / BAY); return { across, start: (long - across * BAY) / 2, floors: Math.max(0, Math.floor((tall - FIRST - 0.5) / FLOOR)) }; };
/** The sides of a ring as fronts: a bend of many short sides is one front. Calls `take` as sides does, and after the side's number: how far along its front the side begins, how long that is, and its number. */
export const frontsIn = (ring, take, hole = false) => {
  const rows = []; sides(ring, (...one) => rows.push(one), hole); const many = rows.length, bent = (n) => { const [, , l0, x0, z0] = rows[(n + many - 1) % many], [, , l1, x1, z1] = rows[n]; return Math.min(l0, l1) < 7 && Math.max(l0, l1) < 16 && x0 * x1 + z0 * z1 > 0.93; }; let first = 0; while (first < many && bent(first)) first += 1; if (first === many) first = 0;
  for (let n = 0; n < many; ) { let m = n + 1, whole = rows[(first + n) % many][2]; while (m < many && bent((first + m) % many)) { whole += rows[(first + m) % many][2]; m += 1; } let from = 0; const number = rows[(first + n) % many][5]; for (; n < m; n += 1) { const row = rows[(first + n) % many]; take(...row, from, whole, number); from += row[2]; } }
};
const walls = (b, ring, foot, y0, y1, its, { hole = false, full = false, down = 0 } = {}) => {
  let u = 0; const { kind, colour: c, luck } = its; (full && kind === MADE.wall ? frontsIn : sides)(ring, (p, q, long, dx, dz, k, begin = 0, whole = long, front = k) => {
    const n = [dz, 0, -dx], at = (s) => [p[0] + dx * s, p[1] + dz * s], put = (s0, s1, v0, v1, what, from_) => { if (s1 - s0 < 0.01 || v1 - v0 < 0.01) return; const [ax, az] = at(s0), [bx, bz] = at(s1); quad(b, [[ax, foot + v0, az], [bx, foot + v0, bz], [bx, foot + v1, bz], [ax, foot + v1, az]], n, c, what, luck, [[-from_, v0], [-(from_ + s1 - s0), v0], [-(from_ + s1 - s0), v1], [-from_, v1]]); };
    const tall = y1; if (!full || kind !== MADE.wall) { put(0, long, y0 - down, y1, kind, u); u += long; return; }
    // (Near by no window is cut by a corner or by the roof: they stand in the middle of the wall, with plain wall round them.)
    const { across, start, floors } = windowsOf(whole, tall), end = floors ? FIRST + floors * FLOOR : tall > 3.9 ? FIRST : 0, top = Math.min(tall, end), low = Math.max(y0, 0); if (across < 1 || top <= low) { put(0, long, y0 - down, y1, MADE.plain, u); u += long; return; }
    const s0 = Math.max(0, Math.min(long, start - begin)), s1 = Math.max(s0, Math.min(long, whole - start - begin)), base = Math.floor(hash(its.id, front, 31) * 40) * BAY + begin + s0 - start; put(0, s0, y0 - down, y1, MADE.plain, u); put(s1, long, y0 - down, y1, MADE.plain, u + s1); put(s0, s1, y0 - down, low, MADE.plain, u + s0); put(s0, s1, low, top, kind, base); put(s0, s1, top, y1, MADE.plain, u + s0); u += long;
  }, hole);
};
/** Plain walls round a ring, from y0 to y1; `hole`: seen from within. */
export const sidesUp = (b, ring, y0, y1, kind, colour, hole = false) => walls(b, ring, 0, y0, y1, { kind, colour, luck: 0.3 }, { hole });
export const lid = (b, rings, y, kind, c, luck) => { const flat = [], holes = []; for (const ring of rings) { if (flat.length) holes.push(flat.length / 2); for (const v of ring) flat.push(v); } const net = earcut(flat, holes.length ? holes : null), first = b.points; for (let n = 0; n < flat.length; n += 2) b.point(flat[n], y, flat[n + 1], 0, 1, 0, c, kind, luck, flat[n], flat[n + 1]); for (let n = 0; n < net.length; n += 3) { const [i, j, k] = [net[n], net[n + 1], net[n + 2]], s = (flat[j * 2] - flat[i * 2]) * (flat[k * 2 + 1] - flat[i * 2 + 1]) - (flat[j * 2 + 1] - flat[i * 2 + 1]) * (flat[k * 2] - flat[i * 2]); if (s > 0) b.three(first + i, first + k, first + j); else b.three(first + i, first + j, first + k); } };
/** A leaning face, its corners in turn, seen from above and outside. */
export const face = (b, p, c, kind, luck) => { const [a, d, e] = p, u = d.map((v, k) => v - a[k]), v = e.map((w, k) => w - a[k]); let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n) || 1, s = n[1] < 0 ? -1 : 1; n = n.map((w) => (w / l) * s); const long = Math.hypot(...u) || 1, w = u.map((k) => k / long), rise = [n[1] * w[2] - n[2] * w[1], n[2] * w[0] - n[0] * w[2], n[0] * w[1] - n[1] * w[0]], at = p.map((o) => { const r = o.map((q, k) => q - a[k]); return b.point(...o, ...n, c, kind, luck, r[0] * w[0] + r[1] * w[1] + r[2] * w[2], Math.abs(r[0] * rise[0] + r[1] * rise[1] + r[2] * rise[2])); }); for (let k = 1; k < p.length - 1; k += 1) if (s > 0) b.three(at[0], at[k], at[k + 1]); else b.three(at[0], at[k + 1], at[k]); };
export const block = (b, x, z, w, d, y0, y1, turn, kind, c, luck = 0) => { const k = Math.cos(turn), s = Math.sin(turn), ring = [[w, d], [-w, d], [-w, -d], [w, -d]].flatMap(([p, r]) => [x + p * k - r * s, z + p * s + r * k]); walls(b, ring, 0, y0, y1, { kind, colour: c, luck }); lid(b, [ring], y1, kind, c, luck); };
/** The same outline so many metres further in, or null where that doesn't go. */
export const inset = (ring, by) => {
  const many = ring.length / 2, sign = areaOf(ring) > 0 ? 1 : -1, out = new Float32Array(ring.length), way = (n) => { const a = ((n % many) + many) % many, c = (a + 1) % many, dx = ring[c * 2] - ring[a * 2], dz = ring[c * 2 + 1] - ring[a * 2 + 1], l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l, l]; };
  for (let n = 0; n < many; n += 1) { const [ax, az, al] = way(n - 1), [bx, bz, bl] = way(n), dot = ax * bx + az * bz; if (al < 0.05 || bl < 0.05 || dot < -0.7) return null; const nx = (-az - bz) * sign, nz = (ax + bx) * sign, k = by / (1 + dot); out[n * 2] = ring[n * 2] + nx * k; out[n * 2 + 1] = ring[n * 2 + 1] + nz * k; }
  for (let n = 0; n < many; n += 1) { const [ax, az] = way(n), c = (n + 1) % many; if ((out[c * 2] - out[n * 2]) * ax + (out[c * 2 + 1] - out[n * 2 + 1]) * az < 0.15) return null; } return areaOf(out) * sign > 4 ? out : null;
};

/** One house into `b`, standing at `foot`. */
export const house = (b, one, foot, full) => {
  const { high, low, rings } = one, its = madeOf(one), { kind, colour: c, lead, slate, slim, luck, r: [r1, r2, r3], id, area, middle: [mx, mz] } = its, [ring] = rings, tall = high - low, down = low < 1 ? DEEP : 0; if (area < 0.4) return its;
  const deck = slim ? MADE.paint : MADE.lead, cover = slim ? c : lead;
  if (!full) { walls(b, ring, foot, low, high, its, { down }); lid(b, [ring], foot + high, deck, cover, luck); return its; }
  const stack = (x, z, turn, half) => block(b, x, z, 0.45, half, foot + high - 1.5, foot + high + 1.5 + half, turn, MADE.paint, shade(from(BRICK, r1), 0.8), luck);
  if (kind === MADE.wall && !its.modern && low === 0 && rings.length === 1 && high < 32 && area > 22) {
    const four = ring.length === 8 && area < 620;
    if (four && r2 < 0.55 && high <= 12.5) {
      const p = [0, 1, 2, 3].map((n) => [ring[n * 2], ring[n * 2 + 1]]), L = (i, j) => Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]), on = L(0, 1) + L(2, 3) > L(1, 2) + L(3, 0) ? 0 : 1, [A, B, C, D] = [0, 1, 2, 3].map((n) => p[(n + on) % 4]), wide = (Math.hypot(B[0] - C[0], B[1] - C[1]) + Math.hypot(D[0] - A[0], D[1] - A[1])) / 2, mid = (u, v, k = 0.5) => [u[0] + (v[0] - u[0]) * k, u[1] + (v[1] - u[1]) * k];
      if (wide < 17) { const rise = wide * (0.26 + 0.14 * r1), e = high - rise * 0.55, y = foot + e + rise, E = foot + e, hip = r3 < 0.35 ? Math.min(0.4, (wide * 0.45) / (Math.hypot(B[0] - A[0], B[1] - A[1]) || 1)) : 0, s1 = mid(A, D), s2 = mid(B, C), m1 = mid(s1, s2, hip), m2 = mid(s1, s2, 1 - hip), up = (o, h) => [o[0], h, o[1]], turn = Math.atan2(B[1] - A[1], B[0] - A[0]); walls(b, ring, foot, 0, e, its, { full, down }); its.eaves = e; face(b, [up(A, E), up(B, E), up(m2, y), up(m1, y)], slate, MADE.slate, luck); face(b, [up(C, E), up(D, E), up(m1, y), up(m2, y)], slate, MADE.slate, luck); for (const [P, Q, m] of [[D, A, m1], [B, C, m2]]) face(b, [up(P, E), up(Q, E), up(m, y)], hip ? slate : c, hip ? MADE.slate : MADE.paint, luck); const at = mid(A, D, 0.42), to = mid(B, C, 0.58), half = Math.min(1.6, wide * 0.18); stack(mid(at, to, 0.03)[0], mid(at, to, 0.03)[1], turn, half); if (r3 > 0.5) stack(mid(at, to, 0.97)[0], mid(at, to, 0.97)[1], turn, half); return its; }
    }
    // A roof of slates that leans in on every side, with lead on top.
    if (high > 7 && r2 < 0.62 && area < 1500) { const by = 1.7, inner = inset(ring, by); if (inner) { const e = high - 2.7, n = ring.length / 2; walls(b, ring, foot, 0, e + 0.35, its, { full, down }); its.eaves = e + 0.35; lid(b, [ring], foot + e + 0.05, MADE.lead, lead, luck); for (let k = 0; k < n; k += 1) { const m = (k + 1) % n; face(b, [[ring[k * 2], foot + e, ring[k * 2 + 1]], [ring[m * 2], foot + e, ring[m * 2 + 1]], [inner[m * 2], foot + high, inner[m * 2 + 1]], [inner[k * 2], foot + high, inner[k * 2 + 1]]].map(([x, y, z]) => [x + (mx - x) * 0.002, y, z + (mz - z) * 0.002]), slate, MADE.slate, luck); } lid(b, [inner], foot + high, MADE.lead, lead, luck); if (r1 < 0.75) for (const k of [0, Math.floor(n / 2)]) { const m = (k + 1) % n, turn = Math.atan2(ring[m * 2 + 1] - ring[k * 2 + 1], ring[m * 2] - ring[k * 2]); stack((inner[k * 2] * 0.75 + inner[m * 2] * 0.25), (inner[k * 2 + 1] * 0.75 + inner[m * 2 + 1] * 0.25), turn + Math.PI / 2, 0.9); } return its; } }
  }
  // (A flat roof lies a little under the edge of its walls, which go on behind it.)
  const rim = area > 60 && tall > 6 && !slim ? 0.6 : 0; walls(b, ring, foot, low, high, its, { full, down }); for (const hole of rings.slice(1)) walls(b, hole, foot, low, high, its, { hole: true, full, down }); if (rim) for (const [k, one_] of rings.entries()) walls(b, one_, foot, high - rim, high, { ...its, kind: MADE.plain }, { hole: k === 0 }); lid(b, rings, foot + high - rim, deck, cover, luck);
  if (low > 5) under(b, ring, foot + low, c, luck);
  if (area > 260 && tall > 7 && high < 200 && !slim) { const many = Math.min(9, 1 + Math.floor(area / 380)), turn = Math.atan2(ring[3] - ring[1], ring[2] - ring[0]); for (let n = 0; n < many; n += 1) { const i = Math.floor(hash(id, n, 8) * (ring.length / 2)) * 2, t = 0.25 + 0.5 * hash(id, n, 9), x = ring[i] + (mx - ring[i]) * t, z = ring[i + 1] + (mz - ring[i + 1]) * t, s = 1 + 3.2 * hash(id, n, 10); if (within(ring, x, z)) block(b, x, z, s, s * (0.5 + 0.5 * hash(id, n, 11)), foot + high - 0.7, foot + high + 0.8 + 2.2 * hash(id, n, 12), turn, MADE.paint, shade(from(LEAD, hash(id, n, 13)), 0.9), luck); } }
  return its;
};
// (What hangs over a street is seen from below.)
const under = (b, ring, y, c, luck) => { const net = earcut(ring), first = b.points; for (let n = 0; n < ring.length; n += 2) b.point(ring[n], y, ring[n + 1], 0, -1, 0, c, MADE.plain, luck, ring[n], ring[n + 1]); for (let n = 0; n < net.length; n += 3) { const [i, j, k] = [net[n], net[n + 1], net[n + 2]], s = (ring[j * 2] - ring[i * 2]) * (ring[k * 2 + 1] - ring[i * 2 + 1]) - (ring[j * 2 + 1] - ring[i * 2 + 1]) * (ring[k * 2] - ring[i * 2]); if (s > 0) b.three(first + i, first + j, first + k); else b.three(first + i, first + k, first + j); } };
export const within = (ring, x, z) => { let is = false; for (let a = 0, b = ring.length - 2; a < ring.length; b = a, a += 2) if (ring[a + 1] > z !== ring[b + 1] > z && x < ((ring[b] - ring[a]) * (z - ring[a + 1])) / (ring[b + 1] - ring[a + 1]) + ring[a]) is = !is; return is; };

/** For the houses further off: corners that hardly show are left out. */
const plainer = (ring, by) => { const keep = []; for (let n = 0; n < ring.length; n += 2) { const m = keep.length, x = ring[n], z = ring[n + 1]; if (m && Math.hypot(x - keep[m - 2], z - keep[m - 1]) < by) continue; keep.push(x, z); } if (keep.length < 6) return ring; const out = []; for (let n = 0, many = keep.length / 2; n < many; n += 1) { const a = (n + many - 1) % many, c = (n + 1) % many, x = keep[c * 2] - keep[a * 2], z = keep[c * 2 + 1] - keep[a * 2 + 1], off = Math.abs((keep[n * 2] - keep[a * 2]) * z - (keep[n * 2 + 1] - keep[a * 2 + 1]) * x) / (Math.hypot(x, z) || 1); if (off > 0.4) out.push(keep[n * 2], keep[n * 2 + 1]); } return out.length >= 6 ? Float32Array.from(out) : ring; };
/** The houses of a piece: { shape, plans }. `ground(x, z)`: how high the ground lies at a spot of it. `plans`: the outlines he can't walk through: { rings (every outline after the other), starts, tops, feet }. */
export const housesOf = (piece, { i, j, wide, radius, full, ground, trees = null, marks = [] }) => {
  const b = lot(), rings = [], starts = [0], tops = [], feet = [], fronts = full ? frontsOf(piece, wide) : null, holds = (ring, top, foot) => { for (const v of ring) rings.push(v); starts.push(rings.length / 2); tops.push(top); feet.push(foot); };
  for (const one of piece.houses) {
    const [ring] = one.rings, step = Math.max(2, Math.floor(ring.length / 16) * 2); let foot = Infinity; for (let n = 0; n < ring.length; n += step) foot = Math.min(foot, ground(ring[n], ring[n + 1])); if (!Number.isFinite(foot)) continue;
    if (full) { fronts.take(one, house(b, one, foot, true), foot); holds(ring, foot + one.high, foot + one.low); } else { const area = Math.abs(areaOf(ring)); if (area < 25 || (area < 60 && one.low > 3)) continue; house(b, { ...one, rings: [plainer(ring, 2.5)] }, foot, false); }
  }
  for (const mark of marks) { const foot = ground(mark.x, mark.z), round = mark.build(b, mark.x, foot, mark.z, full); if (full) holds(round, foot + mark.high, foot); }
  // (From far off a tree is a green shape with eight sides, and one stands for two.)
  if (trees) for (let n = 0; n < trees.length; n += 10) { const [x, z, y, r, id] = trees.subarray(n, n + 5), w = r * 1.2, c = shade(LEAF, 0.7 + 0.6 * hash(id, 3, 48)), at = [[x + w, z], [x, z + w], [x - w, z], [x, z - w]], high = y + r * 3.1, mid = y + r * 1.7, low = y + r * 0.5; for (let k = 0; k < 4; k += 1) { const [px, pz] = at[k], [qx, qz] = at[(k + 1) % 4]; for (const [tip, up] of [[high, 0.75], [low, -0.4]]) { const nx = (px + qx) / 2 - x, nz = (pz + qz) / 2 - z, l = Math.hypot(nx, nz) || 1, id_ = [[px, mid, pz], [qx, mid, qz], [x, tip, z]].map((o) => b.point(...o, (nx / l) * 0.6, up, (nz / l) * 0.6, c, MADE.leaf, 0, 0, 0)); if (up > 0) b.three(id_[0], id_[2], id_[1]); else b.three(id_[0], id_[1], id_[2]); } } }
  return { shape: b.done(i, j, wide, radius), plans: full ? { rings: Float32Array.from(rings), starts: Uint32Array.from(starts), tops: Float32Array.from(tops), feet: Float32Array.from(feet) } : null, fronts: fronts?.done() || null };
};
