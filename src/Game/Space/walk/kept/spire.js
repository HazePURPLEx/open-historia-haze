/*! Open Historia — the great tower of the Ordin's city, 1,400 metres of black metal © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The shape is the owner's own model, measured to a thousandth of its height and drawn anew from those numbers, so that every edge is straight and sharp however near one stands. The model has 460,000 triangles, this about 4,000.
// All four sides are the same. A side is given by u (from its middle), a row (how far down from the top, in thousandths) and a depth (from the tower's middle). Pure but for three.js's geometry.
import { slabs } from "./built.js";
import { HUES, KEPT_KIND } from "./look.js";

const { plate: PLATE, ribs: RIBS, slits: SLITS, edge: EDGE, roof: ROOF, lit: LIT, gate: GATE } = KEPT_KIND;
/** How high it is, and how many metres one thousandth of the model is. */
export const HIGH = 1400;
const FOOT = 1908, K = HIGH / 1903, up = (row) => (FOOT - row) * K, run = (r0, d0, r1, d1) => (r) => d0 + ((d1 - d0) * (r - r0)) / (r1 - r0);
/** Half its width at the foot. */
export const HALF = 138.6 * K;
// How far out its parts stand, by row. `inner`: beside the groove; `deep`: the floor of the groove; `ridge`: what runs down the middle of it.
const HEAD = run(434, 126.6, 641, 127.8), BODY = run(641, 132.5, 1309, 136.9), WAIST = () => 133, LEGS = run(1476, 136.9, 1908, 138.6), INNER = run(473, 125.4, 1309, 131.4), INNER_LOW = run(1476, 131.8, 1908, 130.8), DEEP = run(434, 113.5, 1309, 116.4), RIDGE = run(434, 132.7, 1908, 134.2);
const GROOVE = 26.3, RIB = 8, CLOSE = 45.4, WIDE = 62.8;
// The great plates of the shaft: [from row, to row, how far from the middle they begin at the top, and at the bottom, depth, where the slanted corner is: rows]
const PLATES = [[434, 473, GROOVE, GROOVE, HEAD], [473, 545, CLOSE, CLOSE, HEAD], [545, 641, CLOSE, CLOSE, HEAD], [641, 732, CLOSE, WIDE, BODY, 712], [732, 842, WIDE, WIDE, BODY], [842, 945, WIDE, WIDE, BODY], [945, 1032, WIDE, CLOSE, BODY, 964], [1032, 1124, CLOSE, WIDE, BODY, 1105], [1124, 1228, WIDE, WIDE, BODY], [1228, 1309, WIDE, CLOSE, BODY, 1247], [1309, 1372, GROOVE, GROOVE, WAIST], [1372, 1419, GROOVE, GROOVE, WAIST], [1419, 1476, GROOVE, GROOVE, WAIST], [1476, 1556, CLOSE, WIDE, LEGS, 1537], [1556, 1648, WIDE, WIDE, LEGS], [1648, 1751, WIDE, WIDE, LEGS], [1751, 1850, WIDE, WIDE, LEGS], [1850, 1908, WIDE, WIDE, LEGS]];
/** Its gates: half as wide as the groove, and how high. */
export const DOOR = Object.freeze({ half: 18.4, high: 34, deep: 112 * K });

export const spire = () => {
  const g = slabs();
  for (let q = 0; q < 4; q += 1) {
    const [c, s] = [[1, 0], [0, 1], [-1, 0], [0, -1]][q], at = (u, y, d) => { const x = u, z = -d; return [x * c - z * s, y, x * s + z * c]; };
    // A flat piece of this side. `points`: [u, y, depth] in metres, seen from outside against the clock.
    const face = (points, kind, luck = 0.4, on = null, hex = HUES.plate) => g.flat(points.map((p) => at(...p)), kind, hex, luck, on || points.map(([u, y]) => [u, y]));
    /**
     * A great plate with bevelled edges. `outline`: [u, row], against the clock seen from outside, convex; `depth`: by row; `back`: how deep its sides go. `corner`: 1 or -1 where it goes round the tower's corner on that side.
     */
    const block = (outline, depth, back, kind, { luck = 0.4, bevel = 0.8, gap = 0.45, corner = 0 } = {}) => {
      const pts = outline.map(([u, row]) => [u * K, up(row), row]), many = pts.length, ways = pts.map((p, n) => { const o = pts[(n + 1) % many], l = Math.hypot(o[0] - p[0], o[1] - p[1]); return [(o[0] - p[0]) / l, (o[1] - p[1]) / l]; });
      const atCorner = (n) => { const a = pts[n], b = pts[(n + 1) % many]; return corner && Math.abs(ways[n][0]) < 0.05 && a[0] * corner > 60 * K && b[0] * corner > 60 * K; };
      // (Every side moved inwards by as much as it should be, and where two of them then meet.)
      const inset = (by) => pts.map((p, n) => { const m = (n + many - 1) % many, [ax, ay] = ways[m], [bx, by_] = ways[n], da = by(m), db = by(n), pa = [p[0] - ay * da, p[1] + ax * da], pb = [p[0] - by_ * db, p[1] + bx * db], cross = ax * by_ - ay * bx; if (Math.abs(cross) < 1e-6) return pa; const t = ((pb[0] - pa[0]) * by_ - (pb[1] - pa[1]) * bx) / cross; return [pa[0] + ax * t, pa[1] + ay * t]; });
      const outer = inset((n) => (atCorner(n) ? 0 : gap)), inner = inset((n) => (atCorner(n) ? bevel : gap + bevel)), deep = (y) => depth(FOOT - y / K) * K;
      face(inner.map(([u, y]) => [u, y, deep(y)]), kind, luck);
      for (let n = 0; n < many; n += 1) {
        const m = (n + 1) % many; if (!(atCorner(n) && corner < 0)) face([[outer[n][0], outer[n][1], deep(outer[n][1]) - bevel], [outer[m][0], outer[m][1], deep(outer[m][1]) - bevel], [inner[m][0], inner[m][1], deep(inner[m][1])], [inner[n][0], inner[n][1], deep(inner[n][1])]], EDGE, luck);
        if (!atCorner(n)) { const flat = Math.abs(ways[n][1]) < 0.3; face([[outer[n][0], outer[n][1], back * K], [outer[m][0], outer[m][1], back * K], [outer[m][0], outer[m][1], deep(outer[m][1]) - bevel], [outer[n][0], outer[n][1], deep(outer[n][1]) - bevel]], flat ? ROOF : PLATE, 0.4, flat ? null : [[back * K, outer[n][1]], [back * K, outer[m][1]], [deep(outer[m][1]), outer[m][1]], [deep(outer[n][1]), outer[n][1]]]); }
      }
    };
    /** A long flat strip from u0 to u1, from row r0 (above) to r1, which may lean. `dist`: what is given to the shader across it, from u0 to u1. */
    const strip = (u0, u1, r0, r1, depth, kind, luck = 0.4, dist = null) => face([[u1, up(r1), depth(r1) * K], [u0, up(r1), depth(r1) * K], [u0, up(r0), depth(r0) * K], [u1, up(r0), depth(r0) * K]], kind, luck, dist ? [[dist[1], up(r1)], [dist[0], up(r1)], [dist[0], up(r0)], [dist[1], up(r0)]] : null);
    /** The side of a groove, at u, looking along `to` (1: towards greater u). */
    const wall = (u, to, r0, r1, low, high, kind, dist = null) => { const one = [[u, up(r1), low(r1) * K], [u, up(r1), high(r1) * K], [u, up(r0), high(r0) * K], [u, up(r0), low(r0) * K]], on = dist ? [[dist[0], up(r1)], [dist[1], up(r1)], [dist[1], up(r0)], [dist[0], up(r0)]] : one.map(([, y, d]) => [d, y]); return to > 0 ? face(one, kind, 0.4, on) : face([...one].reverse(), kind, 0.4, [...on].reverse()); };
    const line = (u, w, r0, r1, depth, out, luck = 0.5) => { const d = (r) => depth(r) * K + out; for (const [a, b, da, db] of [[-w, w, 0, 0], [w, w, 0, -out - 0.2], [-w, -w, -out - 0.2, 0]]) face([[u + b, up(r1), d(r1) + db], [u + a, up(r1), d(r1) + da], [u + a, up(r0), d(r0) + da], [u + b, up(r0), d(r0) + db]], KEPT_KIND.light, luck, null, HUES.light); };
    for (const side of [-1, 1]) {
      const turn = (rows) => (side > 0 ? rows : rows.map(([u, r]) => [-u, r]).reverse());
      PLATES.forEach(([r0, r1, u0, u1, depth, slant], n) => {
        const w0 = depth(r0), w1 = depth(r1), rows = [[w1, r1], ...(slant && u1 < u0 ? [[u1, r1], [u1, slant], [u0, r0]] : slant ? [[u1, r1], [u0, slant], [u0, r0]] : [[u1, r1], [u0, r0]]), [w0, r0]];
        block(turn(rows), depth, 111, [PLATE, SLITS, PLATE, PLATE, SLITS, PLATE, SLITS, PLATE, PLATE, SLITS, SLITS, PLATE, SLITS, PLATE, SLITS, PLATE, SLITS, PLATE][n], { corner: side, luck: ((n * 5) % 9) / 9 + 0.05 });
      });
      const u = (v) => side * v * K, band = (a, b, r0, r1, depth, kind, luck) => strip(Math.min(u(a), u(b)), Math.max(u(a), u(b)), r0, r1, depth, kind, luck);
      // Beside the groove a field of small windows, and where the great plates leave a notch, ribs with one thin line down their middle.
      band(GROOVE, CLOSE, 473, 1309, INNER, SLITS, 0.31); band(GROOVE, CLOSE, 1476, FOOT, INNER_LOW, SLITS, 0.31);
      for (const [r0, r1, depth] of [[712, 964, INNER], [1105, 1247, INNER], [1537, FOOT, INNER_LOW]]) { band(CLOSE - 0.5, WIDE + 1, r0, r1, (r) => depth(r) - 1.2, RIBS, 0.7); wall(u(CLOSE - 0.5), side, r0, r1, (r) => depth(r) - 1.3, depth, EDGE); line(u((CLOSE + WIDE) / 2), 0.42, r0 + 22, r1 === FOOT ? FOOT - 60 : r1 - 22, (r) => depth(r) - 1.2, 0.5, 0.5); }
      // The groove: its floor and its two walls lie in the light of the line that runs down it.
      const mid = u((GROOVE + RIB) / 2), half = ((GROOVE - RIB) / 2) * K, foot = FOOT - 58, over = 26;
      strip(mid - half, mid + half, 434, foot, DEEP, LIT, 0.2, [-half, half]); line(mid, 1.15, 440, foot - over, DEEP, 1.0, 0.9);
      const lip = (r) => (r < 473 ? HEAD(r) - 1.5 : r < 1309 ? INNER(r) : r < 1476 ? 133 - 1.5 : INNER_LOW(r));
      for (const [r0, r1] of [[434, 473], [473, 1309], [1309, 1476], [1476, foot]]) wall(u(GROOVE), -side, r0, r1, DEEP, (r) => lip(Math.min(r1 - 0.01, Math.max(r0, r))), LIT, [half, half + 16 * K]);
      for (const [r0, r1] of [[434, 1372], [1419, foot]]) wall(u(RIB), side, r0, r1, DEEP, (r) => RIDGE(r) - 0.6, LIT, [half, half + 17 * K]);
    }
    // What runs down the middle of the groove, broken once at the waist.
    for (const [r0, r1] of [[434, 1372], [1419, FOOT - 58]]) block([[RIB, r1], [-RIB, r1], [-RIB, r0], [RIB, r0]], RIDGE, 112, RIBS, { gap: 0, luck: 0.6 });
    strip(-RIB * K, RIB * K, 1372, 1419, () => 121, LIT, 0.2, [6, 6]); for (const row of [1373.4, 1417.6]) for (const side of [-1, 1]) strip(Math.min(side * GROOVE, side * 132) * K, Math.max(side * GROOVE, side * 132) * K, row - 0.45, row + 0.45, () => 132.8, KEPT_KIND.light, 0.5);
    // The head: four stout corners, four more within, and between them a slope with ridges beside it.
    for (const side of [-1, 1]) {
      const turn = (rows) => (side > 0 ? rows : rows.map(([u, r]) => [-u, r]).reverse()), low = run(240, 96.4, 434, 110.6), high = run(144, 70.6, 242, 73.4);
      block(turn([[low(434), 434], [CLOSE, 434], [CLOSE, 240], [low(240), 240]]), low, 50, SLITS, { corner: side, luck: 0.37 }); block(turn([[high(242), 242], [CLOSE, 242], [CLOSE, 144], [high(144), 144]]), high, 40, RIBS, { corner: side, luck: 0.22 });
      block(turn([[37.5, 434], [25, 434], [25, 144], [36, 144]]), run(144, 70, 434, 117), 45, PLATE, { luck: 0.5, bevel: 0.6 }); line(side * 41.6 * K, 0.7, 150, 432, run(146, 60, 434, 99), 0.6, 0.9);
    }
    for (let n = 0; n < 7; n += 1) block([[25, 146 + (n + 1) * 41.14], [-25, 146 + (n + 1) * 41.14], [-25, 146 + n * 41.14], [25, 146 + n * 41.14]], run(146, 57.4, 434, 96.6), 40, n % 2 ? SLITS : PLATE, { luck: 0.12 * n + 0.1, bevel: 0.6 }); strip(-46 * K, 46 * K, 146, 434, run(146, 56, 434, 95), PLATE, 0.3);
    const square = (r0, r1, w, kind) => { for (const side of [-1, 1]) { const rows = [[w, r1], [0, r1], [0, r0], [w, r0]]; block(side > 0 ? rows : rows.map(([u, r]) => [-u, r]).reverse(), () => w, 0, kind, { corner: side, gap: 0, luck: 0.45 }); } };
    square(87, 146, 49.3, SLITS); square(5, 87, 32, RIBS); line(0, 1.0, 92, 142, () => 49.3, 0.5, 0.9);
    // At its foot the groove ends over a gate as wide as itself. That on the south is as deep as one can see, the other three lead into the hall (terrace.js).
    const { half, high, deep } = DOOR; block([[GROOVE + 5, FOOT - high / K], [-GROOVE - 5, FOOT - high / K], [-GROOVE - 5, FOOT - (high + 9) / K], [GROOVE + 5, FOOT - (high + 9) / K]], () => 135, 111, PLATE, { gap: 0, luck: 0.2 }); strip(-half * 0.97, half * 0.97, FOOT - (high + 0.1) / K, FOOT - (high - 0.35) / K, () => 134, KEPT_KIND.light, 0.9); strip(-half - 0.9, half + 0.9, FOOT - (high + 9) / K, FOOT - high / K, () => 112, PLATE);
    face([[half + 1, high, deep - 0.4], [-half - 1, high, deep - 0.4], [-half - 1, high, 134 * K], [half + 1, high, 134 * K]], RIBS, 0.4, [[0, 0], [half * 2, 0], [half * 2, 18], [0, 18]]); for (const side of [-1, 1]) { wall(side * (GROOVE - 1.2) * K, -side, FOOT - high / K, FOOT, () => 111.5, () => 131, RIBS); const e = [[side * (GROOVE - 1.2) * K, 0, 131 * K], [side * (GROOVE + 4) * K, 0, 131 * K], [side * (GROOVE + 4) * K, high, 131 * K], [side * (GROOVE - 1.2) * K, high, 131 * K]]; face(side > 0 ? e.reverse() : e, EDGE); }
    if (q === 2) { const p = [[half + 1, 0, deep], [-half - 1, 0, deep], [-half - 1, high, deep], [half + 1, high, deep]], on = p.map(([u, y]) => [u, y]); face(p, GATE, 0.9, on); face([...p].reverse(), GATE, 0.9, [...on].reverse().map(([u, y]) => [-u, y])); }
    // (What closes it above and below, so that one sees nothing through the joints.)
    for (const [r, w] of [[434, 126], [240, 60], [146, 72], [87, 49], [5, 31.6]]) if (!q) g.flat([[-w * K, up(r) - 0.6, w * K], [w * K, up(r) - 0.6, w * K], [w * K, up(r) - 0.6, -w * K], [-w * K, up(r) - 0.6, -w * K]], ROOF, HUES.plate, 0.4);
    strip(-131 * K, -GROOVE * K, 434, 473, (r) => HEAD(r) - 1.6, PLATE); strip(GROOVE * K, 131 * K, 434, 473, (r) => HEAD(r) - 1.6, PLATE); for (const side of [-1, 1]) for (const [r0, r1, depth, w] of [[473, 641, HEAD, 126], [641, 1309, BODY, 131.5], [1309, 1476, WAIST, 131.5], [1476, FOOT, LEGS, 135]]) strip(Math.min(side * CLOSE, side * w) * K, Math.max(side * CLOSE, side * w) * K, r0, r1, (r) => Math.min(depth(r) - 1.6, w === 131.5 && r0 === 641 ? INNER(r) - 1.6 : 1e9, r0 === 1476 ? INNER_LOW(r) - 1.6 : 1e9), PLATE, 0.05);
  }
  return { shapes: [g.done()] };
};
