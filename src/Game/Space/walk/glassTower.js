/*! Open Historia — the blue glass tower with its round garden, close enough to walk round © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Built after the player's own model, "Blue Glass Tower": its outlines, its columns, the white bands that run off the green wall and round the garden, and its
// grid of white bars were measured from it. Drawn of what the rest of the city is made of (stuff.js), so there are rooms behind its windows, lit by night.
import { CatmullRomCurve3, ShapeUtils, Vector2, Vector3 } from "three";
import { FLOOR, GROUND_FLOOR } from "./plan.js";
import { circle, KIND, rounded } from "./shapes.js";

const { panel, metal, glass, blue, shop, paving, grass, lamp, wood, paint } = KIND, WHITE = "#e8eaeb", GLASS = "#5b7890", STONE = "#85817a", LEAFY = "#5f7d3c", STEEL = "#8d9499";
// The model in plan, in six hundredths of its own unit from (-0.36, -0.27); it is 56 metres to a unit here. The tower itself is 11 by 14 windows of a metre and a half.
const UNIT = 56, W = 8.25, D = 10.5, BAR = 1.5, CROWN = 4.6;
const CORE = [[228, 280], [217, 280], [210, 220], [197, 172], [173, 158], [169, 125], [192, 97], [221, 94], [228, 92]], GREEN = [[404, 100], [221, 100], [223, 75], [205, 70], [212, 40], [222, 30], [390, 28], [402, 38], [407, 60]];
const ROOF = [[226, 240], [205, 258], [150, 269], [90, 262], [40, 235], [10, 200], [3, 165], [8, 125], [25, 100], [60, 95], [110, 90], [150, 72], [185, 45], [214, 30], [226, 60]];
const RING = [[222, 282], [205, 281], [150, 278], [100, 262], [60, 235], [38, 200], [27, 155], [30, 125], [45, 95], [75, 65], [110, 48], [160, 38], [212, 33]], ROUND = [[222, 25], [300, 23], [392, 23], [407, 34], [412, 60], [411, 92]];
const POSTS = [[26, 158], [85, 153], [95, 263]], HEDGES = [[[117, 50], [88, 72], [56, 102], [26, 133]], [[28, 168], [36, 200], [50, 228], [70, 250]]];
/** How high the ring round the garden lies, the roof over it, and how thick that is. */
const RAIL = 3.1, OVER = 12.6, THICK = 1.2;

/** `it`: { x, z, side, floors, luck } (plan.js). Bushes go into `trees`. */
export const glassTower = (b, it, trees) => {
  const { side, luck } = it, at = (px, pz) => [it.x + side * ((px / 600 - 0.36) * UNIT + 2.6), it.z + side * (pz / 600 - 0.27) * UNIT], cx = it.x + side * 11.9, cz = it.z + side * 2.4;
  const bent = (rows, many, closed = false) => new CatmullRomCurve3(rows.map(([x, z, y = 0]) => new Vector3(x, y, z)), closed, "centripetal").getSpacedPoints(many).slice(0, closed ? -1 : undefined);
  // (Outlines go round the same way as those of `rounded`, whichever way they were written down.)
  const line = (rows) => { const out = rows.map(([x, z]) => new Vector2(x, z)); return (ShapeUtils.area(out) > 0 ? out : out.reverse()).map((p) => [p.x, p.y]); };
  const lid = (outline, y, kind, hex, down = false) => { const flat = outline.map(([x, z]) => new Vector2(x, z)); for (const three of ShapeUtils.triangulateShape(flat, [])) { const [p, q, r] = three.map((n) => [outline[n][0], y, outline[n][1]]), up = (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2]) > 0; b.quad(up !== down ? [p, q, r, r] : [p, r, q, q], kind, hex, { luck }); } };
  const mass = (outline, y0, y1, kind, hex, top, topHex) => { b.walls(outline, y0, y1, kind, hex, { luck }); lid(outline, y1, top, topHex); };
  const band = (rows, many, high = 0.26, thick = 0.2) => { const c = bent(rows, many), way = c.map((p, n) => { const d = c[Math.min(many, n + 1)].clone().sub(c[Math.max(0, n - 1)]).setY(0).normalize(); return [-d.z, d.x]; }); for (let n = 0; n < many; n += 1) { const p = c[n], q = c[n + 1], [ax, az] = way[n], [bx, bz] = way[n + 1], edge = (s, y) => [[p.x + ax * thick * s, p.y + y, p.z + az * thick * s], [q.x + bx * thick * s, q.y + y, q.z + bz * thick * s]]; for (const [s, y, t, w] of [[-1, -high, -1, high], [-1, high, 1, high], [1, high, 1, -high], [1, -high, -1, -high]]) { const [e, f] = edge(s, y), [g, h] = edge(t, w); b.quad([e, f, h, g], paint, WHITE, { both: false }); } } };

  // The ground it stands on, a low kerb, and its garden.
  const base = rounded(it.x + side * 2.6, it.z, 22.7, 13.1, 2.6); b.block(base, 0, 0.16, panel, "#b9ada2", { top: paving, lid: "#b3a698" });
  const inside = line(bent([...RING.map((p) => at(...p))], 40).map((p) => [p.x + (at(110, 160)[0] - p.x) * 0.1, p.z + (at(110, 160)[1] - p.z) * 0.1])); lid(inside, 0.19, paving, "#c3b8a8");
  const bed = circle(...at(130, 205), 2.7, 28); b.block(bed, 0.16, 0.62, panel, WHITE, { top: grass, lid: LEAFY }); { const [x, z] = at(130, 205); trees.push({ x, y: 0.6, z, r: 1.9 }); for (let n = 0; n < 5; n += 1) trees.push({ x: x + Math.cos(n * 1.257) * 1.9, y: 0.6, z: z + Math.sin(n * 1.257) * 1.9, r: 0.55, bush: true }); }
  for (const row of HEDGES) { const c = bent(row.map((p) => at(...p)), 9), out = c.map((p, n) => { const d = c[Math.min(9, n + 1)].clone().sub(c[Math.max(0, n - 1)]).normalize(); return [p.x, p.z, -d.z * 0.32, d.x * 0.32]; }), all = line([...out.map(([x, z, a, e]) => [x + a, z + e]), ...out.reverse().map(([x, z, a, e]) => [x - a, z - e])]); mass(all, 0.16, 2.2, grass, LEAFY, grass, LEAFY); c.forEach((p, n) => trees.push({ x: p.x, y: 1.95, z: p.z, r: 0.42 + (n % 3) * 0.08, bush: true })); }

  // The stone hall beside the tower, the green wall behind it, and the bands that run along that and off it.
  mass(line(bent(CORE.map((p) => at(...p)), 30).map((p) => [p.x, p.z]).concat([[cx - side * (W - 1), cz + side * -9], [cx - side * (W - 1), cz + side * 9.8]])), 0.16, OVER - 0.1, wood, STONE, panel, WHITE);
  const wall = line(bent(GREEN.map((p) => at(...p)), 44, true).map((p) => [p.x, p.z])); mass(wall, 0.16, OVER + 0.5, grass, "#54743a", grass, LEAFY); for (let n = 0; n < 9; n += 1) { const [x, z] = at(228 + n * 20, 58 + (n % 2) * 16); trees.push({ x, y: OVER + 0.3, z, r: 0.7 + (n % 3) * 0.16, bush: true }); }
  for (const [y, falls] of [[RAIL, null], [5.7, [4.9, 4.2, 3.6, RAIL + 0.1]], [8.4, [6.9, 5.4, 4.1, RAIL + 0.15]]]) { const round = ROUND.map((p) => [...at(...p), y]); band(falls ? [...[...round].reverse(), [...at(212, 33), y - 0.15], ...[[160, 38], [110, 48], [75, 65], [45, 95]].map((p, n) => [...at(...p), falls[n]])] : [...RING.map((p) => [...at(...p), y]), ...round], falls ? 34 : 70); }

  // The roof over the garden, on its three posts.
  const roof = line(bent(ROOF.map((p) => at(...p)), 60, true).map((p) => [p.x, p.z])); b.walls(roof, OVER, OVER + THICK, panel, WHITE); lid(roof, OVER + THICK, panel, "#d5d9dc"); lid(roof, OVER, panel, WHITE, true);
  band([...[...ROUND].reverse().map((p) => [...at(...p), OVER - 1.6]), [...at(205, 34), OVER - 1.2], [...at(170, 58), OVER + 0.2], [...at(140, 78), OVER + 0.6]], 34);
  for (const p of POSTS) { const [x, z] = at(...p); b.lathe(x, z, [[0.16, 0.5], [OVER - 2.4, 0.42], [OVER - 1.7, 0.5], [OVER, 1.35]], panel, WHITE, { sides: 24 }); for (const y of [4.6, 6.9]) b.lathe(x, z, [[y, 0.42], [y, 0.72], [y + 0.16, 0.72], [y + 0.16, 0.42]], metal, STEEL, { sides: 24 }); }
  for (const p of [[60, 190], [120, 215], [150, 170], [120, 120], [165, 240]]) { const [x, z] = at(...p); b.box(x, z, 0.36, 0.36, OVER - 0.05, OVER - 0.02, lamp, "#ffdcae"); }

  // The tower: glass a little behind a grid of white bars, a taller floor at the top standing back, and what stands on its roof.
  const shaft = rounded(cx, cz, W, D), top = GROUND_FLOOR + (it.floors - 1) * FLOOR, bars = (w, d, y0, y1, out) => { for (const [sx, sz, long, half] of [[0, 1, W, d], [0, -1, W, d], [1, 0, D, w], [-1, 0, D, w]]) { const many = Math.round((long * 2) / BAR); for (let n = 1; n < many; n += 1) { const o = -long + n * BAR; if (Math.abs(o) > (sx ? d : w)) continue; const x = cx + (sx ? sx * (half + out / 2) : o), z = cz + (sz ? sz * (half + out / 2) : o); b.walls(rounded(x, z, sx ? out / 2 : 0.085, sx ? 0.085 : out / 2), y0, y1, paint, WHITE); } } for (const [sx, sz] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) b.walls(rounded(cx + sx * w, cz + sz * d, 0.24, 0.24), y0, y1, paint, WHITE); };
  b.walls(shaft, 0.16, GROUND_FLOOR, shop, WHITE, { luck }).walls(shaft, GROUND_FLOOR, top, blue, GLASS, { luck }); bars(W, D, 0.16, top, 0.16); lid(shaft, top, panel, "#a9adb0");
  for (let f = 0; f < it.floors; f += 1) { const y = GROUND_FLOOR + f * FLOOR, big = f === 0 || (f + 1) % 5 === 0 || f === it.floors - 1, h = big ? 0.2 : 0.1; for (const [up, half] of f < it.floors - 1 ? [[0, h], [0.95, 0.06]] : [[0, h]]) { const ring = rounded(cx, cz, W + (big ? 0.22 : 0.15), D + (big ? 0.22 : 0.15)); b.walls(ring, y + up - half, y + up + half, paint, WHITE).band(ring, shaft, y + up + half, paint, WHITE); if (big && !up) for (const n of [0, 1, 2, 3]) { const m = (n + 1) % 4, lay = ([x, z]) => [x, y - half, z]; b.quad([lay(ring[n]), lay(ring[m]), lay(shaft[m]), lay(shaft[n])], paint, WHITE, { both: true }); } } }
  const w = W - 0.5, d = D - 0.5, crown = rounded(cx, cz, w, d), high = top + CROWN; b.walls(crown, top, high, glass, GLASS, { luck }).walls(rounded(cx, cz, w - 0.3, d - 0.3), high - 1.2, high, panel, WHITE, { inside: true }).band(crown, rounded(cx, cz, w - 0.3, d - 0.3), high, paint, WHITE); bars(w, d, top, high, 0.14); lid(rounded(cx, cz, w - 0.3, d - 0.3), high - 1.2, panel, "#8f979e");
  b.box(cx - side * 1.6, cz + side * 1, 3.4, 6.2, high - 1.2, high + 1.2, panel, "#c3c7c9").box(cx + side * 3.4, cz - side * 3, 2.2, 3.6, high - 1.2, high + 0.5, panel, "#b4b9bc");
};
/** Where its light falls by night: talk/spots.js. */
export const officeLights = (it) => [[62, 175, 9], [135, 190, 9], [110, 300, 4]].map(([px, pz, y]) => ({ x: it.x + it.side * ((px / 600 - 0.36) * UNIT + 2.6), y, z: it.z + it.side * (pz / 600 - 0.27) * UNIT, tint: "#ffe2bd", power: 70, reach: 26 }));
