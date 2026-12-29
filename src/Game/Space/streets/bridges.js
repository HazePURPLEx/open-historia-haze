/*! Open Historia — the bridges of the real Earth © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The map has a bridge as the line of the road it carries. Where that line runs over water a deck is built along it, from bank to bank, with a wall on each side and piers under it.
import { isDriven, ROADS } from "./pieces.js";
import { block, lot, MADE } from "./houses.js";

const STONE = [120, 110, 92], DARK = [70, 72, 70], OVER = 7.5, WALK = 2.6, STEP = 8, PIER = 46;
export const deckOf = (kind, one) => (one ? ROADS[kind].one : ROADS[kind].wide) / 2 + (kind === "path" ? 0.4 : kind === "rail" ? 0.8 : WALK);
/** The bridges of a piece, or null. `at(x, z)`: open/real.js `at` there. */
export const bridgesOf = (piece, { i, j, wide, radius, at }) => {
  const b = lot();
  for (const { kind, one, line, bridge } of piece.roads) {
    if (!bridge || kind === "service") continue; const half = deckOf(kind, one), road = kind === "path" ? 0 : ROADS[kind][one ? "one" : "wide"] / 2, rows = []; let gone = 0;
    for (let n = 2; n < line.length; n += 2) { const x0 = line[n - 2], z0 = line[n - 1], dx = line[n] - x0, dz = line[n + 1] - z0, long = Math.hypot(dx, dz); if (long < 0.05) continue; const parts = Math.ceil(long / STEP); for (let m = n === 2 ? 0 : 1; m <= parts; m += 1) { const t = m / parts, x = x0 + dx * t, z = z0 + dz * t, its = at(x, z), wet = its.water > its.high + 0.5; rows.push({ x, z, dx: dx / long, dz: dz / long, u: gone + long * t, wet, high: its.high, water: its.water }); } gone += long; }
    if (!rows.some(({ wet }) => wet)) continue; const last = rows.length - 1, end = rows[last].u;
    // (The land at both ends says how high it begins; between them it rises, so that boats go under it. A piece of a bridge that ends over the water goes on in the next one at the same height.)
    const dry = rows.filter(({ wet }) => !wet), level = Math.max(...rows.filter(({ wet }) => wet).map(({ water }) => water)), rise = level + OVER; for (const row of rows) { let off = 1e9, land = rise; for (const o of dry) { const d = Math.abs(o.u - row.u); if (d < off) { off = d; land = o.high; } } const t = Math.min(1, off / 55), k = t * t * (3 - 2 * t); row.y = (row.wet ? Math.max(land, land + (Math.max(rise, land + 0.8) - land) * k) : row.high) + 0.06; }
    const turned = rows.map((row, n) => { const p = rows[Math.max(0, n - 1)], q = rows[Math.min(last, n + 1)], l = Math.hypot(p.dx + q.dx, p.dz + q.dz) || 1; return [-(p.dz + q.dz) / l, (p.dx + q.dx) / l]; });
    for (let n = 1; n <= last; n += 1) {
      const p = rows[n - 1], q = rows[n]; if (!p.wet && !q.wet && !(rows[n - 2]?.wet || rows[n + 1]?.wet)) continue; const strip = (s0, y0, s1, y1, kind_, colour, luck, v0, v1) => { const c = [[p, turned[n - 1], s0, y0, v0], [q, turned[n], s0, y0, v0], [q, turned[n], s1, y1, v1], [p, turned[n - 1], s1, y1, v1]], w = c.map(([o, t, s, y]) => [o.x + t[0] * s, o.y + y, o.z + t[1] * s]), e = w[1].map((v, k) => v - w[0][k]), f = w[3].map((v, k) => v - w[0][k]); let nn = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; const l = Math.hypot(...nn) || 1, up = y0 === y1 ? (y0 > -0.5 ? 1 : -1) : 0; nn = nn.map((v) => v / l); if (up && nn[1] * up < 0) nn = nn.map((v) => -v); if (!up) { const way = Math.sign(s0) * (Math.abs(s0) >= half - 0.01 ? 1 : -1) || 1; if ((nn[0] * turned[n][0] + nn[2] * turned[n][1]) * way < 0) nn = nn.map((v) => -v); } const id = w.map((o, k) => b.point(...o, ...nn, colour, kind_, luck, c[k][0].u, c[k][4])); b.three(id[0], id[1], id[2]); b.three(id[0], id[2], id[3]); b.three(id[0], id[2], id[1]); b.three(id[0], id[3], id[2]); };
      // The road, its pavements a hand higher, the walls at the side, and the deck from the side and from below.
      if (road) strip(-road, 0, road, 0, kind === "rail" ? MADE.rails : MADE.road, STONE, isDriven(kind) ? (road * 2) / 32 : 0, -road, road); const kerb = road ? 0.13 : 0; for (const s of [-1, 1]) { strip(s * road, kerb, s * half, kerb, MADE.paved, STONE, 0.4, 0, half - road); if (road) strip(s * road, 0, s * road, kerb, MADE.stone, STONE, 0.4, 0, kerb); strip(s * half, -1.5, s * half, 1.1, MADE.stone, kind === "rail" ? DARK : STONE, 0.4, -1.5, 1.1); strip(s * (half - 0.3), kerb, s * (half - 0.3), 1.1, MADE.stone, STONE, 0.4, kerb, 1.1); strip(s * (half - 0.33), 1.1, s * (half + 0.03), 1.1, MADE.stone, STONE, 0.4, 0, 0.3); } strip(-half, -1.5, half, -1.5, MADE.stone, STONE, 0.4, -half, half);
    }
    for (let u = PIER / 2; u < end; u += PIER) { const row = rows.reduce((best, o) => (Math.abs(o.u - u) < Math.abs(best.u - u) ? o : best)); if (row.wet) block(b, row.x, row.z, 1.7, half * 1.04, row.water - 4, row.y - 1.4, Math.atan2(row.dz, row.dx), MADE.stone, STONE, 0.4); }
  } return b.points ? b.done(i, j, wide, radius) : null;
};
