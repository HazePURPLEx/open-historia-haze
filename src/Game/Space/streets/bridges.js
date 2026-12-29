/*! Open Historia — the bridges of the real Earth © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The map has a bridge as the line of the road it carries. Where that line runs over water a deck is built along it, from bank to bank, with a wall on each side and piers under it.
import { isDriven, ROADS } from "./pieces.js";
import { block, lot, MADE } from "./houses.js";

const STONE = [120, 110, 92], DARK = [70, 72, 70], OVER = 7.5, WALK = 2.6, STEP = 8, PIER = 46;
export const deckOf = (kind, one) => (one ? ROADS[kind].one : ROADS[kind].wide) / 2 + (kind === "path" ? 0.4 : kind === "rail" ? 0.8 : WALK);
/** The decks of a piece, by the road each carries: { rows: [{ x, z, y (how high its middle is), u (how far along), … }], half, road (from its middle to the kerb) }. `at(x, z)`: open/real.js `at` there; `hung(line)`: cables.js hungIn, for the great hanging bridges: theirs lies where it hangs in truth, and runs on over the land until it is down. */
export const decksOf = (piece, at, hung = () => null) => {
  const all = new Map(); for (const its of piece.roads) {
    const { kind, one, line, bridge } = its; if (!bridge || kind === "service") continue; const half = deckOf(kind, one), road = kind === "path" ? 0 : ROADS[kind][one ? "one" : "wide"] / 2, rows = [], its_ = hung(line); let gone = 0;
    for (let n = 2; n < line.length; n += 2) { const x0 = line[n - 2], z0 = line[n - 1], dx = line[n] - x0, dz = line[n + 1] - z0, long = Math.hypot(dx, dz); if (long < 0.05) continue; const parts = Math.ceil(long / STEP); for (let m = n === 2 ? 0 : 1; m <= parts; m += 1) { const t = m / parts, x = x0 + dx * t, z = z0 + dz * t, its = at(x, z), wet = its.water > its.high + 0.5; rows.push({ x, z, dx: dx / long, dz: dz / long, u: gone + long * t, wet, high: its.high, water: its.water }); } gone += long; }
    if (its_) {
      for (const row of rows) { row.land = row.wet ? row.water + OVER : row.high; row.y = its_.high(row.x, row.z, row.land) + 0.06; row.free = its_.free(row.x, row.z); }
      // (Where the map has it end higher than the land it is a ramp, not a step.)
      for (let n = 1; n < rows.length; n += 1) rows[n].y = Math.max(rows[n].y, rows[n - 1].y - (rows[n].u - rows[n - 1].u) * 0.08); for (let n = rows.length - 2; n >= 0; n -= 1) rows[n].y = Math.max(rows[n].y, rows[n + 1].y - (rows[n + 1].u - rows[n].u) * 0.08);
      rows.forEach((row, n) => { row.is = n > 0 && [n - 1, n].some((k) => rows[k].wet || rows[k].y > rows[k].high + 0.4); }); if (rows.some(({ is }) => is)) all.set(its, { rows, half, road, hung: its_ }); continue;
    }
    if (!rows.some(({ wet }) => wet)) continue;
    // (The land at both ends says how high it begins; between them it rises, so that boats go under it. A piece of a bridge that ends over the water goes on in the next one at the same height.)
    const dry = rows.filter(({ wet }) => !wet), level = Math.max(...rows.filter(({ wet }) => wet).map(({ water }) => water)), rise = level + OVER; for (const row of rows) { let off = 1e9, land = rise; for (const o of dry) { const d = Math.abs(o.u - row.u); if (d < off) { off = d; land = o.high; } } const t = Math.min(1, off / 55), k = t * t * (3 - 2 * t); row.y = (row.wet ? Math.max(land, land + (Math.max(rise, land + 0.8) - land) * k) : row.high) + 0.06; }
    rows.forEach((row, n) => { row.is = n > 0 && [n - 2, n - 1, n, n + 1].some((k) => rows[k]?.wet); }); all.set(its, { rows, half, road });
  } return beside(all);
};
/** A footpath drawn along a road's bridge is that bridge's own pavement, not a second bridge: it goes, and the pavement is as wide as it lay off. */
const beside = (all) => {
  const off = (rows, x, z) => { let best = Infinity; for (let n = 1; n < rows.length; n += 1) { const p = rows[n - 1], dx = rows[n].x - p.x, dz = rows[n].z - p.z, t = Math.max(0, Math.min(1, ((x - p.x) * dx + (z - p.z) * dz) / (dx * dx + dz * dz || 1))); best = Math.min(best, Math.hypot(x - p.x - dx * t, z - p.z - dz * t)); } return best; };
  for (const [path, { rows }] of [...all]) { if (path.kind !== "path") continue; const wet = rows.filter((row) => row.wet || row.free !== undefined); for (const [road, deck] of all) { if (!isDriven(road.kind)) continue; const far = wet.map(({ x, z }) => off(deck.rows, x, z)).sort((p, q) => p - q), most = far[Math.floor(far.length * 0.8)]; if (most > deck.road + 6) continue; deck.half = Math.max(deck.half, Math.min(deck.road + 5, most + 1.4)); all.delete(path); break; } } return all;
};
const KERB = 0.13, HIGH = 1.1;
/** How high the road is at a spot of its own line, by its `rows`: -Infinity where no deck was built. */
export const onDeck = (rows, x, z) => { let best = Infinity, high = -Infinity; for (let n = 1; n < rows.length; n += 1) { if (!rows[n].is) continue; const p = rows[n - 1], dx = rows[n].x - p.x, dz = rows[n].z - p.z, t = Math.max(0, Math.min(1, ((x - p.x) * dx + (z - p.z) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(x - p.x - dx * t, z - p.z - dz * t); if (d < best) { best = d; high = p.y + (rows[n].y - p.y) * t; } } return best < 1 ? high : -Infinity; };
/** Where he can stand and walk on them: [x, z, y, x, z, y, from the middle to the side, to the kerb] of each stretch, one after the other. */
export const footingOf = (decks) => { const out = []; for (const { rows, half, road } of decks.values()) for (let n = 1; n < rows.length; n += 1) if (rows[n].is) out.push(rows[n - 1].x, rows[n - 1].z, rows[n - 1].y, rows[n].x, rows[n].z, rows[n].y, half, road); return Float32Array.from(out); };
const WIDE = 8, spot = { s: 0, t: 0, nx: 0, nz: 0 }, onto = (rows, n, x, z) => { const x0 = rows[n], z0 = rows[n + 1], dx = rows[n + 3] - x0, dz = rows[n + 4] - z0, l = Math.hypot(dx, dz) || 1; spot.nx = -dz / l; spot.nz = dx / l; spot.t = ((x - x0) * dx + (z - z0) * dz) / (l * l); spot.s = (x - x0) * spot.nx + (z - z0) * spot.nz; return spot.t > -0.4 / l && spot.t < 1 + 0.4 / l; };
/** How high the deck there is for somebody whose feet are at `y`, or -Infinity: whoever is under it stays there. */
export const deckAt = (rows, x, z, y) => { let high = -Infinity; for (let n = 0; n < rows.length; n += WIDE) { if (Math.abs(x - rows[n]) > 30 || Math.abs(z - rows[n + 1]) > 30 || !onto(rows, n, x, z) || Math.abs(spot.s) > rows[n + 6]) continue; const top = rows[n + 2] + (rows[n + 5] - rows[n + 2]) * Math.max(0, Math.min(1, spot.t)) + (Math.abs(spot.s) > rows[n + 7] ? KERB : 0); if (top <= y + 1 && top > high) high = top; } return high; };
/** The walls at their sides keep whoever is `r` round on it: gives [x, z]. */
export const keptOn = (rows, x, z, r, y) => { for (let n = 0; n < rows.length; n += WIDE) { if (Math.abs(x - rows[n]) > 30 || Math.abs(z - rows[n + 1]) > 30 || !onto(rows, n, x, z)) continue; const half = rows[n + 6], top = rows[n + 2] + (rows[n + 5] - rows[n + 2]) * Math.max(0, Math.min(1, spot.t)), off = Math.abs(spot.s); if (y < top - 1 || y > top + HIGH || off < half - 0.33 - r || off > half + 0.03 + r) continue; const to = (off < half ? half - 0.33 - r : half + 0.03 + r) * Math.sign(spot.s || 1) - spot.s; x += spot.nx * to; z += spot.nz * to; } return [x, z]; };
/** The bridges of a piece, or null. `decks`: decksOf. */
export const bridgesOf = (piece, { i, j, wide, radius, decks }) => {
  const b = lot();
  for (const [{ kind }, { rows, half, road, hung }] of decks) {
    const deep = hung?.deep || 1.5, beam = hung ? MADE.paint : MADE.stone, tint = hung?.colour || (kind === "rail" ? DARK : STONE), under = hung?.colour || STONE;
    const last = rows.length - 1, end = rows[last].u, turned = rows.map((row, n) => { const p = rows[Math.max(0, n - 1)], q = rows[Math.min(last, n + 1)], l = Math.hypot(p.dx + q.dx, p.dz + q.dz) || 1; return [-(p.dz + q.dz) / l, (p.dx + q.dx) / l]; });
    for (let n = 1; n <= last; n += 1) {
      const p = rows[n - 1], q = rows[n]; if (!q.is) continue; const strip = (s0, y0, s1, y1, kind_, colour, luck, v0, v1) => { const c = [[p, turned[n - 1], s0, y0, v0], [q, turned[n], s0, y0, v0], [q, turned[n], s1, y1, v1], [p, turned[n - 1], s1, y1, v1]], w = c.map(([o, t, s, y]) => [o.x + t[0] * s, o.y + y, o.z + t[1] * s]), e = w[1].map((v, k) => v - w[0][k]), f = w[3].map((v, k) => v - w[0][k]); let nn = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; const l = Math.hypot(...nn) || 1, up = y0 === y1 ? (y0 > -0.5 ? 1 : -1) : 0; nn = nn.map((v) => v / l); if (up && nn[1] * up < 0) nn = nn.map((v) => -v); if (!up) { const way = Math.sign(s0) * (Math.abs(s0) >= half - 0.01 ? 1 : -1) || 1; if ((nn[0] * turned[n][0] + nn[2] * turned[n][1]) * way < 0) nn = nn.map((v) => -v); } const id = w.map((o, k) => b.point(...o, ...nn, colour, kind_, luck, c[k][0].u, c[k][4])); b.three(id[0], id[1], id[2]); b.three(id[0], id[2], id[3]); b.three(id[0], id[2], id[1]); b.three(id[0], id[3], id[2]); };
      // The road, its pavements a hand higher, the walls at the side, and the deck from the side and from below.
      if (road) strip(-road, 0, road, 0, kind === "rail" ? MADE.rails : MADE.road, STONE, isDriven(kind) ? (road * 2) / 32 : 0, -road, road); const kerb = road ? KERB : 0; for (const s of [-1, 1]) { strip(s * road, kerb, s * half, kerb, MADE.paved, STONE, 0.4, 0, half - road); if (road) strip(s * road, 0, s * road, kerb, MADE.stone, STONE, 0.4, 0, kerb); strip(s * half, -deep, s * half, 1.1, beam, tint, 0.4, -deep, 1.1); strip(s * (half - 0.3), kerb, s * (half - 0.3), 1.1, beam, under, 0.4, kerb, 1.1); strip(s * (half - 0.33), 1.1, s * (half + 0.03), 1.1, beam, under, 0.4, 0, 0.3); } strip(-half, -deep, half, -deep, beam, under, 0.4, -half, half);
    }
    for (let u = PIER / 2; u < end; u += PIER) { const row = rows.reduce((best, o) => (Math.abs(o.u - u) < Math.abs(best.u - u) ? o : best)); if (row.free || !(row.wet || (hung && row.y - row.high > deep + 2))) continue; block(b, row.x, row.z, 1.7, half * (hung ? 0.8 : 1.04), row.wet ? row.water - 4 : row.high - 2, row.y - deep + 0.1, Math.atan2(row.dz, row.dx), MADE.stone, STONE, 0.4); }
  } return b.points ? b.done(i, j, wide, radius) : null;
};
