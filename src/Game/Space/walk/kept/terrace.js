/*! Open Historia — what one walks past in the Ordin's city: steps, terraces, waiting machines and the bastions of the obelisks © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Metres; the front faces −z, the foot at 0. (What is `lit` with a luck of 0.5 lies in the light of a small lamp above it, v metres away; with 0.6, of one at the height of the terraces' niches.) Pure but for three.js's geometry.
import { gate, slabs } from "./built.js";
import { HUES, KEPT_KIND } from "./look.js";
import { BLOCK, HALL, NICHES, SPIRE, STAIR, TERRACE } from "./plan.js";

const { plate: PLATE, ribs: RIBS, slits: SLITS, edge: EDGE, roof: ROOF, lit: NICHE } = KEPT_KIND, half = BLOCK / 2;
const up = (x, z, w, d, y0, y1) => [[y0, x, z, w, d], [y1, x, z, w, d]], made = (g) => ({ shapes: [g.done()] }), line = (g, x, y, z, w, h, d, luck) => g.bar([x, y, z], [w, h, d], HUES.light, luck);
/** The steps up to a block, between two low walls. `low`: from afar, a slope. */
const steps = (g) => {
  const { wide, long, many } = STAIR, z0 = -half - long, rise = TERRACE / many, tread = long / many;
  if (g.low) g.flat([[wide, 0, z0], [-wide, 0, z0], [-wide, TERRACE, -half], [wide, TERRACE, -half]], PLATE, HUES.stone, 0.4); else for (let k = 0; k < many; k += 1) { const z = z0 + k * tread, y = k * rise; g.flat([[wide, y, z], [-wide, y, z], [-wide, y + rise - 0.05, z], [wide, y + rise - 0.05, z]], PLATE, HUES.stone, 0.3).flat([[wide, y + rise - 0.05, z], [-wide, y + rise - 0.05, z], [-wide, y + rise, z + 0.05], [wide, y + rise, z + 0.05]], EDGE, HUES.stone, 0.3).flat([[wide, y + rise, z + 0.05], [-wide, y + rise, z + 0.05], [-wide, y + rise, z + tread], [wide, y + rise, z + tread]], ROOF, HUES.stone, 0.4); }
  for (const s of [-1, 1]) { g.tower(up(s * (wide + 0.9), -half - long / 2 + 0.2, 0.9, long / 2 + 0.6, 0, TERRACE + 0.9), { cut: 0.25, front: RIBS, side: PLATE, lid: 0.25, hex: HUES.stone }); line(g, s * (wide + 0.9), TERRACE * 0.55, -half - long - 0.42, 0.06, TERRACE * 0.36, 0.05, 0.9); if (!g.low) line(g, s * (wide - 0.03), 0.16, -half - long / 2, 0.03, 0.05, long / 2 - 0.1); }
  return g;
};
/** What every block stands on: a terrace with a lit joint, and steps before it. */
export const plinth = (low = false) => { const g = slabs(low); g.tower(up(0, 0, half, half, 0, TERRACE), { cut: 6, front: PLATE, side: PLATE, lid: 0.7, hex: HUES.stone }); for (const [x, z, w, d] of [[0, -half, half - 6.4, 0.1], [0, half, half - 6.4, 0.1], [-half, 0, 0.1, half - 6.4], [half, 0, 0.1, half - 6.4]]) line(g, x, 3.2, z, w, 0.09, d); return made(steps(g)); };
/** The same along the avenue: in its front wall stand machines that wait, each in a niche of its own under a line of light. */
export const terrace = (low = false) => {
  const g = slabs(low), { deep, wide, high, sill, from, by, many } = NICHES, ends = half - 6; g.tower(up(0, deep / 2, half, half - deep / 2, 0, TERRACE), { cut: 5, front: NICHE, side: PLATE, lid: 0.7, hex: HUES.stone, luck: 0.6 }); for (const [x, z, w, d] of [[0, half, half - 6.4, 0.1], [-half, 0, 0.1, half - 6.4], [half, 0, 0.1, half - 6.4]]) line(g, x, 3.2, z, w, 0.09, d);
  for (const s of [-1, 1]) {
    const edges = [STAIR.wide, ...Array.from({ length: many }, (_, k) => [from + k * by - wide, from + k * by + wide]).flat(), ends];
    for (let k = 0; k < edges.length; k += 2) { const a = edges[k], b = edges[k + 1]; g.tower(up((s * (a + b)) / 2, -half + deep / 2, (b - a) / 2, deep / 2, 0, high), { cut: 0.12, front: PLATE, side: NICHE, lid: 0.05, hex: HUES.stone, luck: 0.6 }); }
    const mid = (s * (STAIR.wide + ends)) / 2, long = (ends - STAIR.wide) / 2; g.tower(up(mid, -half + deep / 2, long, deep / 2, 0, sill), { cut: 0.08, front: EDGE, side: PLATE, lid: 0.06, hex: HUES.stone }); g.tower(up(mid, -half + deep / 2 - 0.15, long, deep / 2 + 0.15, high, TERRACE), { cut: 0.12, front: PLATE, side: PLATE, lid: 0.16, hex: HUES.stone });
    g.flat([[mid + long, high, -half + deep], [mid - long, high, -half + deep], [mid - long, high, -half], [mid + long, high, -half]].reverse(), NICHE, HUES.stone, 0.6, [[0, high], [0, high], [0, high], [0, high]]); line(g, mid, high + 0.42, -half - 0.31, long - 0.3, 0.05, 0.05);
    for (let k = 0; k < many; k += 1) { line(g, s * (from + k * by), high - 0.07, -half + deep * 0.42, wide - 0.35, 0.05, 0.05, 0.9); if (!low) for (const t of [-1, 1]) g.tower(up(s * (from + k * by) + t * (wide - 0.22), -half + deep - 0.35, 0.14, 0.2, sill, high), { cut: 0.05, front: RIBS, side: PLATE, lid: 0.05 }); }
  }
  return made(steps(g));
};
/** What an obelisk rises from: a stout black hall that takes up the whole block, for near its foot the obelisk is as wide as a street. */
export const bastion = (low = false) => {
  const g = slabs(low); g.tower([[0, 0, 1, 46, 43], [40, 0, 1, 45, 42]], { cut: 6, front: PLATE, side: SLITS, back: SLITS, lid: 2 }); g.tower([[40, 0, 2, 41, 37], [66, 0, 2, 38, 34]], { cut: 5, front: SLITS, side: RIBS, back: RIBS, lid: 2 }); line(g, 0, 40.4, -35.2, 34, 0.14, 0.14); for (const s of [-1, 1]) { g.tower([[0, s * 27, -42, 11, 4], [54, s * 26, -39, 9.5, 3]], { cut: 1.4, front: RIBS, side: PLATE, tilt: s * -0.4 }); g.tower([[0, s * 13.5, -43, 1.6, 3], [47, s * 13, -41, 1.2, 2]], { cut: 0.4, front: PLATE, side: PLATE }); line(g, s * 40.6, 20, -42.1, 0.12, 15, 0.12); if (!low) for (let k = 0; k < 5; k += 1) g.tower(up(s * (20 + k * 3.4), -46.4, 0.4, 0.7, 0, 30 + k * 3), { cut: 0.12, front: PLATE, lid: 0.3 }); }
  g.tower([[24, 0, -42.4, 12, 3.4], [44, 0, -41, 11.6, 2.4]], { cut: 0.8, front: SLITS, side: PLATE }); return made(gate(g, 0, -43.8, 9.6, 17));
};
/**
 * The hall inside the great tower: from its north, west and east gates to a shaft in the middle that goes up 300 metres. In its walls the machines of the whole city stand and wait, one above the other.
 * The middle of the tower at 0; HALL and SPIRE are in plan.js.
 */
export const hall = () => {
  const g = slabs(), { half: w, high, well, up: top, wall, by, tall, many, levels, deep, wide } = HALL;
  for (let q = 0; q < 4; q += 1) {
    const [c, s] = [[1, 0], [0, 1], [-1, 0], [0, -1]][q], at = ([u, y, d]) => [u * c + d * s, y, u * s - d * c], flat = (points, kind, luck = 0.4, on = null, hex = HUES.plate) => g.flat(points.map(at), kind, hex, luck, on || points.map(([u, y]) => [u, y]));
    const box = (u, y, d, hu, hy, hd, luck = 0.5) => (q % 2 ? line(g, ...at([u, y, d]), hd, hy, hu, luck) : line(g, ...at([u, y, d]), hu, hy, hd, luck));
    // Overhead, with two lines of light that go on where those of the groove outside end.
    flat([[w, high, wall], [w, high, well], [-w, high, well], [-w, high, wall]], RIBS, 0.3, [[wall, 0], [well, 0], [well, w * 2], [wall, w * 2]]); for (const side of [-1, 1]) box(side * 9.2, high - 0.25, (wall + well) / 2, 0.34, 0.12, (wall - well) / 2 - 0.4, 0.9);
    for (const side of [-1, 1]) {
      // One long wall: `x(t)`: along it from the gate inwards; what is seen looks towards the middle of the hall.
      const u = side * w, back = side * (w + deep), plane = (d0, d1, y0, y1, uu, kind, luck, hex) => { const p = [[uu, y0, d0], [uu, y0, d1], [uu, y1, d1], [uu, y1, d0]], on = p.map(([, y, d]) => [d, y]); return side > 0 ? flat(p, kind, luck, on, hex) : flat([...p].reverse(), kind, luck, [...on].reverse(), hex); };
      const first = wall - 3.2, rowsTop = levels * tall; plane(wall, well, rowsTop, high, u, SLITS, 0.6); plane(wall, first, 0, rowsTop, u, PLATE, 0.3);
      for (let k = 0; k < many; k += 1) {
        const d = first - (k + 0.5) * by; plane(first - k * by, d + wide, 0, rowsTop, u, PLATE, 0.3); plane(d - wide, first - (k + 1) * by, 0, rowsTop, u, PLATE, 0.3);
        for (let l = 0; l < levels; l += 1) {
          const y0 = l * tall, floor = y0 + (l ? 0.34 : 0.12), roof = y0 + tall - 0.55, b = back; plane(d + wide, d - wide, roof, y0 + tall, u, EDGE, 0.5); plane(d + wide, d - wide, y0, floor, u, EDGE, 0.5); const shone = (p) => { const [a, , , e] = p, o = p[1], n = [(o[1] - a[1]) * -(e[2] - a[2]) + (o[2] - a[2]) * (e[1] - a[1]), -(o[2] - a[2]) * (e[0] - a[0]) + (o[0] - a[0]) * (e[2] - a[2]), (o[0] - a[0]) * (e[1] - a[1]) - (o[1] - a[1]) * (e[0] - a[0])], looks = n[0] * ((u + b) / 2 - a[0]) + n[1] * ((floor + roof) / 2 - a[1]) - n[2] * (d - a[2]), row = looks > 0 ? p : [...p].reverse(); flat(row, NICHE, 0.5, row.map(([, y]) => [0, roof - y])); };
          shone([[b, floor, d + wide], [b, floor, d - wide], [b, roof, d - wide], [b, roof, d + wide]]);
          const lid = [[u, roof, d + wide], [u, roof, d - wide], [b, roof, d - wide], [b, roof, d + wide]], under = [[u, floor, d + wide], [b, floor, d + wide], [b, floor, d - wide], [u, floor, d - wide]], one = [[u, floor, d + wide], [u, roof, d + wide], [b, roof, d + wide], [b, floor, d + wide]], other = [[u, floor, d - wide], [b, floor, d - wide], [b, roof, d - wide], [u, roof, d - wide]];
          for (const p of [lid, under, one, other]) shone(p); box(side * (w + deep * 0.45), roof - 0.06, d, 0.05, 0.05, wide - 0.3, 0.9);
        }
      }
      plane(first - many * by, well, 0, rowsTop, u, PLATE, 0.7); box(u - side * 0.05, 0.12, (wall + well) / 2, 0.05, 0.05, (wall - well) / 2 - 0.2); for (let l = 2; l <= levels; l += 2) box(u - side * 0.05, l * tall - 0.14, (first + well) / 2, 0.05, 0.05, (first - well) / 2);
      // The corner of the shaft beside this hall.
      flat(side > 0 ? [[well, 0, well], [u, 0, well], [u, high, well], [well, high, well]].reverse() : [[u, 0, well], [-well, 0, well], [-well, high, well], [u, high, well]].reverse(), RIBS, 0.6); box(side * (w + well) / 2, high * 0.5, well - 0.15, 0.22, high * 0.44, 0.1, 0.9);
    }
    // The shaft above: windows, and every 44 metres a gallery with a line of light under it.
    for (let y = high, k = 0; y < top; y += 44, k += 1) { const y1 = Math.min(top, y + 44); flat([[-well, y, well], [well, y, well], [well, y1, well], [-well, y1, well]], k % 2 ? RIBS : SLITS, 0.1 + 0.17 * (k % 5)); const m = well - 3.4; flat([[-well, y, well], [-m, y, m], [m, y, m], [well, y, well]].reverse(), ROOF, 0.4); flat([[-m, y, m], [-m, y + 1.6, m], [m, y + 1.6, m], [m, y, m]].reverse(), EDGE, 0.4); box(0, y - 0.1, m + 0.5, m - 1, 0.12, 0.16, k ? 0.5 : 0.9); }
    for (const side of [-1, 1]) box(side * 9.2, (high + top) / 2 + 1, well - 0.2, 0.5, (top - high) / 2 - 2, 0.12, 0.9);
    // In the middle a black pillar, the whole height of it, with a line down each side.
    flat([[1.5, 0, 3.6], [-1.5, 0, 3.6], [-1.2, top, 3.2], [1.2, top, 3.2]], RIBS, 0.2); flat([[-1.5, 0, 3.6], [-3.6, 0, 1.5], [-3.2, top, 1.2], [-1.2, top, 3.2]], PLATE, 0.4); box(0, top / 2, 3.62, 0.16, top / 2 - 3, 0.1, 0.9);
    // What closes the shaft: a square of light.
    flat([[-well, top, well], [well, top, well], [0.01, top, 0.01], [-0.01, top, 0.01]], KEPT_KIND.light, 0.9, null, HUES.light);
  }
  return made(g);
};
/** Where the machines stand in the walls of that hall, from the middle of the tower: { x, y, z, turn }. */
export const inHall = () => { const { half: w, wall, by, tall, many, levels, deep } = HALL, out = []; for (let q = 0; q < 4; q += 1) { const [c, s] = [[1, 0], [0, 1], [-1, 0], [0, -1]][q]; for (const side of [-1, 1]) for (let k = 0; k < many; k += 1) for (let l = 0; l < levels; l += 1) { const u = side * (w + deep * 0.52), d = wall - 3.2 - (k + 0.5) * by, vx = -side * c, vz = -side * s; out.push({ x: u * c + d * s, y: l * tall + (l ? 0.34 : 0.12), z: SPIRE.z + u * s - d * c, turn: Math.atan2(vx, -vz) }); } } return out; };
