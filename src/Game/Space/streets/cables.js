/*! Open Historia — the cables of the great hanging bridges © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The map has a hanging bridge as a road over water and its two towers as houses. What it hangs from isn't on the map. Here are the great ones whose towers are there, by where these stand and how high they are; the towers themselves are built here as well, or they would have windows.
import { middleOf, onNet } from "./pieces.js";
import { block, lin, lot, MADE, quad } from "./houses.js";

const GREY = "#8d9295", BLUE = "#6f8a9c", ORANGE = "#a8452f", STONE = "#7d776c";
/** [one tower, the other (each [lng, lat]), how high they are, how far the cables are from the middle of the road, the colour, how high the water lies over the sea, how high the road hangs over the water, how far beyond the first tower and beyond the other it has come down to the land]. Measured on the map (OpenStreetMap). */
export const HANGING = Object.freeze([
  [[-73.998328, 40.707274], [-73.99435, 40.704111], 83, 13, STONE, 0, 44, 800, 650], // Brooklyn Bridge
  [[-73.991492, 40.708813], [-73.989432, 40.705118], 102, 18, BLUE, 0, 47, 650, 800], // Manhattan Bridge
  [[-73.974826, 40.714391], [-73.969456, 40.712763], 94, 18, GREY, 0, 46, 800, 800], // Williamsburg Bridge
  [[-74.052511, 40.604064], [-74.038381, 40.608628], 211, 16, GREY, 0, 75, 600, 620], // Verrazzano-Narrows Bridge
  [[-73.83159, 40.804882], [-73.827944, 40.799207], 115, 12, GREY, 0, 45, 950, 330], // Whitestone Bridge
  [[-122.479235, 37.825506], [-122.477889, 37.814014], 225, 14, ORANGE, 0, 75, 340, 620], // Golden Gate Bridge
  [[-122.385821, 37.790752], [-122.380645, 37.795586], 160, 11, GREY, 0, 72, 330, Infinity], [[-122.375077, 37.800785], [-122.369896, 37.805623], 160, 11, GREY, 0, 72, Infinity, 450], // Bay Bridge
  [[29.030271, 41.049457], [29.038244, 41.04182], 165, 15, GREY, 0, 66, 620, 340], [[29.054947, 41.091017], [29.067853, 41.091607], 165, 17, GREY, 0, 66, 75, 75], // over the Bosphorus
  [[-9.176092, 38.685004], [-9.178078, 38.693999], 191, 12, ORANGE, 0, 76, 620, 950], // Lisbon
  [[139.760224, 35.637497], [139.76609, 35.635639], 126, 15, GREY, 0, 56, 420, 350], // Rainbow Bridge, Tokyo
  [[-83.072725, 42.309885], [-83.075683, 42.314456], 118, 10, BLUE, 175, 50, 880, 420], // Detroit
  [[-75.137653, 39.953539], [-75.13168, 39.952494], 117, 14, BLUE, 0, 46, 800, 680], // Philadelphia
  [[19.042359, 47.49873], [19.044946, 47.499229], 37, 7, STONE, 97, 10, 160, 160], // Chain Bridge, Budapest
  [[129.130027, 35.147452], [129.12661, 35.143906], 105, 11, GREY, 0, 40, 700, 900], // Busan
]);
const RAD = Math.PI / 180, SIDE = 0.42, STEP = 26, spots = HANGING.map(([a, b, ...rest]) => [...[a, b].map(([lng, lat]) => onNet(Math.sin(lng * RAD) * Math.cos(lat * RAD), Math.sin(lat * RAD), Math.cos(lng * RAD) * Math.cos(lat * RAD))), ...rest]);
/** Takes the towers of these bridges out of the houses of a piece. */
export const withoutTowers = (piece, { i, j, wide }) => { const near = spots.flatMap(([p, q]) => [p, q]).map(([a, b]) => [(a - i) * wide, (b - j) * wide]).filter(([x, z]) => x > -60 && z > -60 && x < wide + 60 && z < wide + 60); if (near.length) piece.houses = piece.houses.filter(({ rings, high }) => { if (high < 12) return true; const [x, z] = middleOf(rings[0]); return !near.some(([a, b]) => Math.hypot(x - a, z - b) < 40); }); };
/** How much of its height the road has lost `far` metres beyond a tower, 0 to 1. */
const lost = (far, reach) => (far <= 0 ? 0 : Math.min(1, far / reach));
/** The road of one of these bridges, asked for by its line [x, z, …] in a piece: null, or { high(x, z, land): how high it is there, free(x, z): whether it hangs there and nothing stands under it, colour, deep: how deep its beams are }. */
export const hungIn = ({ i, j, wide }) => {
  const all = []; for (const [p, q, , half, tint, water, road, before, after] of spots) {
    const x0 = (p[0] - i) * wide, z0 = (p[1] - j) * wide, dx = (q[0] - p[0]) * wide, dz = (q[1] - p[1]) * wide, long = Math.hypot(dx, dz), ux = dx / long, uz = dz / long, on = (x, z) => (x - x0) * ux + (z - z0) * uz, far = (s) => Math.max(-s, s - long), of = (s) => (s < 0 ? before : after), end = (s) => Math.min(of(s), long * 2); if (Math.hypot(x0 + dx / 2 - wide / 2, z0 + dz / 2 - wide / 2) > wide * 0.75 + long * 2.5) continue;
    const near = (x, z) => { const s = on(x, z); return far(s) < end(s) && Math.abs((z - z0) * ux - (x - x0) * uz) < half + 4 + Math.max(0, far(s)) * 0.08; };
    all.push({ near, colour: lin(tint), deep: Math.max(1.6, Math.min(7.6, road / 10)), free: (x, z) => { const s = on(x, z); return far(s) < Math.min(long * SIDE, of(s)); }, high: (x, z, land) => { const s = on(x, z), gone = lost(far(s), of(s)); return Math.max(land, (water + road) * (1 - gone) + land * gone); } });
  } return (line) => all.find(({ near }) => { let is = 0; for (let n = 0; n < line.length; n += 2) is += near(line[n], line[n + 1]) ? 1 : 0; return is > line.length * 0.3; }) || null;
};
/** What of them is in a piece, or null. */
export const cablesOf = ({ i, j, wide, radius, at: ground }) => {
  let b = null; for (const [p, q, high, half, tint, water, road, before, after] of spots) {
    const x0 = (p[0] - i) * wide, z0 = (p[1] - j) * wide, dx = (q[0] - p[0]) * wide, dz = (q[1] - p[1]) * wide, long = Math.hypot(dx, dz), ux = dx / long, uz = dz / long, sides = [before, after].map((v) => Math.min(long * SIDE, v)), most = Math.max(...sides); if (Math.min(x0, x0 + dx) - most > wide || Math.min(z0, z0 + dz) - most > wide || Math.max(x0, x0 + dx) + most < 0 || Math.max(z0, z0 + dz) + most < 0) continue;
    // (From tower to tower it hangs in a bow that nearly touches the road; from each tower it goes straight down to where the road nears the land.)
    const c = lin(tint), low = water + road, top = water + high - 2, ends = sides.map((side, n) => { const s = n ? long + side : -side, { high: land, water: wet } = ground(x0 + ux * s, z0 + uz * s), gone = lost(side, n ? after : before); return low * (1 - gone) + Math.max(land, wet, water) * gone; }), down = (s) => (s < 0 ? low + (ends[0] - low) * Math.min(1, -s / sides[0]) : s > long ? low + (ends[1] - low) * Math.min(1, (s - long) / sides[1]) : low), thick = Math.max(0.6, Math.min(0.95, long / 1100)), at = (s) => (s < 0 ? top + (ends[0] - top) * Math.min(1, -s / sides[0]) : s > long ? top + (ends[1] - top) * Math.min(1, (s - long) / sides[1]) : low + 2 + (top - low - 2) * (2 * s / long - 1) ** 2), all = long + sides[0] + sides[1], many = Math.ceil(all / STEP), inside = (x, z) => x >= 0 && z >= 0 && x < wide && z < wide;
    const stops = [...new Set([...Array.from({ length: many + 1 }, (_, n) => -sides[0] + (all * n) / many), 0, long])].sort((k, m) => k - m);
    for (const off of [-half, half]) for (let n = 1; n < stops.length; n += 1) {
      const s = stops[n - 1], t = stops[n], X = x0 + ux * s - uz * off, Z = z0 + uz * s + ux * off, U = X + ux * (t - s), W = Z + uz * (t - s); if (!inside((X + U) / 2, (Z + W) / 2)) continue; b ||= lot(); const y = at(s), v = at(t), nx = -uz * thick, nz = ux * thick;
      for (const [n0, a, d] of [[[-uz, 0, ux], [nx, nz, -1], [nx, nz, 1]], [[uz, 0, -ux], [-nx, -nz, 1], [-nx, -nz, -1]], [[0, 1, 0], [nx, nz, 1], [-nx, -nz, 1]], [[0, -1, 0], [-nx, -nz, -1], [nx, nz, -1]]]) { const at_ = ([ox, oz, up], end) => (end ? [U + ox, v + up * thick, W + oz] : [X + ox, y + up * thick, Z + oz]); quad(b, [at_(d, 0), at_(d, 1), at_(a, 1), at_(a, 0)], n0, c, MADE.paint, 0.3, [[0, 0], [1, 0], [1, 1], [0, 1]]); }
      if (y - down(s) > 3 && s > -sides[0] && s !== 0 && s !== long) for (const [px, pz, w] of [[-uz, ux, [ux * 0.2, uz * 0.2]], [uz, -ux, [-ux * 0.2, -uz * 0.2]]]) quad(b, [[X - w[0], y, Z - w[1]], [X + w[0], y, Z + w[1]], [X + w[0], down(s) - 1, Z + w[1]], [X - w[0], down(s) - 1, Z - w[1]]], [px, 0, pz], c, MADE.paint, 0.3, [[0, 0], [1, 0], [1, 1], [0, 1]]);
    }
    // A tower: a leg on each side of the road and beams across, or one great gate of stone.
    const turn = Math.atan2(uz, ux), old = tint === STONE; for (const s of [0, long]) { const x = x0 + ux * s, z = z0 + uz * s; if (!inside(x, z)) continue; b ||= lot(); const kind = old ? MADE.stone : MADE.paint, foot = water - 4, end = water + high, w = Math.max(1.6, high * 0.018), put = (off, y0, y1, deep, broad) => block(b, x - uz * off, z + ux * off, deep, broad, y0, y1, turn, kind, c, 0.3);
      if (old) { const out = half + 3.4; for (const off of high > 50 ? [-out, 0, out] : [-out, out]) put(off, foot, end - high * 0.12, high * 0.07, 2.6); put(0, end - high * 0.13, end, high * 0.075, out + 3.4); put(0, foot, low - Math.max(1.6, road / 10), high * 0.09, out + 4.5); } else { for (const off of [-half - w, half + w]) put(off, foot, end, w * 1.5, w); for (const y of [0.99, 0.80, 0.60, 0.40]) if (high * y > road + 12) put(0, water + high * y - w * 1.9, water + high * y, w * 1.1, half); put(0, low - Math.max(1.6, road / 10) - w * 2, low - Math.max(1.6, road / 10), w * 1.1, half); put(0, foot, water + 4, w * 3, half + w * 3); } }
  } return b?.points ? b.done(i, j, wide, radius) : null;
};
