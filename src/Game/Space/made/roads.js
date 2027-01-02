/*! Open Historia — made worlds: roads and paths for any world, pressed from its own ground © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// laidWays(say, ways) gives a description with its roads in it: cut into the land or banked up (`trail` of `land`), the ground on them darker and pressed, stones along both edges, wheel marks, lamps; a path has slabs to walk on. Nothing grows there. Works with every world; the shapes are kit "red"'s, which are added to those the world has.
import { createLand } from "./land.js";
import { trailAt } from "./landPeaks.js";
import { clamp } from "./noise.js";

/** Half as wide as each is. A road takes a car, and somebody beside it. */
export const HALF = Object.freeze({ road: 1.9, path: 0.85 });
/** How steep a way may be, and how far over into the land it goes at its sides. */
export const STEEP = 0.11, EDGE = Object.freeze({ road: 3.2, path: 1.6 });
const STEP = 0.5, KNOT = 5, PRESSED = 0.12, far = ([ax, az], [bx, bz]) => Math.hypot(ax - bx, az - bz);
/** Points joined by soft bends, one every half metre or so; it goes through every point, and never swings out past them on short pieces. */
export const lineOf = (points) => {
  const own = points.filter((one, n) => !n || far(one, points[n - 1]) > 0.05); if (own.length < 2) return own.map((one) => [...one]);
  const first = own[0], last = own.at(-1), all = [[2 * first[0] - own[1][0], 2 * first[1] - own[1][1]], ...own, [2 * last[0] - own.at(-2)[0], 2 * last[1] - own.at(-2)[1]]], out = [];
  for (let n = 1; n < all.length - 2; n += 1) {
    const four = all.slice(n - 1, n + 3), t = [0]; for (let k = 1; k < 4; k += 1) t.push(t[k - 1] + Math.sqrt(far(four[k], four[k - 1]) || 1e-4)); const many = Math.max(1, Math.ceil(far(four[2], four[1]) / STEP));
    for (let k = 0; k < many; k += 1) { const s = t[1] + ((t[2] - t[1]) * k) / many, mix = (a, b, i, j) => [0, 1].map((c) => (a[c] * (t[j] - s) + b[c] * (s - t[i])) / (t[j] - t[i])), a = mix(four[0], four[1], 0, 1), b = mix(four[1], four[2], 1, 2), c = mix(four[2], four[3], 2, 3); out.push(mix(mix(a, b, 0, 2), mix(b, c, 1, 3), 1, 2)); }
  } out.push([...last]); return out;
};
/** A line's points so far apart, its ends among them; each with which way it goes there. */
const apart = (line, every) => { const run = [0]; for (let n = 1; n < line.length; n += 1) run.push(run[n - 1] + far(line[n], line[n - 1])); const all = run.at(-1), many = Math.max(1, Math.round(all / every)); let n = 1; return Array.from({ length: many + 1 }, (_, k) => { const at = (all * k) / many; while (n < line.length - 1 && run[n] < at) n += 1; const a = line[n - 1], b = line[n], l = run[n] - run[n - 1] || 1, t = clamp((at - run[n - 1]) / l); return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, ux: (b[0] - a[0]) / l, uz: (b[1] - a[1]) / l }; }); };
/** How high a way lies along its knots: the land's own height across it, evened out, nowhere steeper than `steep`; its ends stay where they meet the land or another way. (Ends too far apart in height for that: as steep all along as it must be.) */
const evened = (knots, height, half, steep) => {
  let y = knots.map(({ x, z, ux, uz }) => (height(x, z) * 2 + height(x - uz * half, z + ux * half) + height(x + uz * half, z - ux * half)) / 4 + PRESSED); const last = y.length - 1, run = [0]; for (let n = 1; n <= last; n += 1) run.push(run[n - 1] + far([knots[n].x, knots[n].z], [knots[n - 1].x, knots[n - 1].z]));
  for (let k = 0; k < 3; k += 1) y = y.map((v, n) => (n && n < last ? (y[n - 1] + 2 * v + y[n + 1]) / 4 : v));
  const [a, b] = [y[0], y[last]], s = Math.max(steep, (Math.abs(b - a) / run[last]) * 1.001); y = y.map((v, n) => Math.min(Math.max(v, Math.max(a - s * run[n], b - s * (run[last] - run[n]))), Math.min(a + s * run[n], b + s * (run[last] - run[n])))); /* (Midway between the lowest line over it all and the highest under it, neither steeper than that.) */
  return y.map((_, n) => { let low = Infinity, high = -Infinity; for (let k = 0; k <= last; k += 1) { const d = s * Math.abs(run[n] - run[k]); low = Math.min(low, y[k] + d); high = Math.max(high, y[k] - d); } return (low + high) / 2; });
};
const hexOf = (rgb, k) => `#${rgb.map((v) => { const c = clamp(v * k), e = c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055; return Math.round(e * 255).toString(16).padStart(2, "0"); }).join("")}`;

/** The description with its ways. `ways`: [{ kind: "road" or "path", along: [[x, z], …], lamps, kerbs, wheels, slabs, steep }], each laid after those before it, so that one may begin or end on another; `lamps`: how far apart (a road's: 14 m, 0: none), the others: false leaves them out. */
export const laidWays = (say, ways) => {
  const laid = []; let out = say;
  for (const way of ways) {
    const { kind = "road", along, steep = STEEP } = way, half = HALF[kind], line = lineOf(along); if (line.length < 2) continue; const land = createLand(out), knots = apart(line, KNOT), y = evened(knots, land.height, half, steep), rows = knots.map(({ x, z }, n) => [x, z, y[n]]);
    // (Its ground: the land's own colour there, darker.)
    const sum = [0, 0, 0], dye = [0, 0, 0]; for (const { x, z } of knots) { land.paint(x, z, land.height(x, z), 1, dye); dye.forEach((v, i) => { sum[i] += v / knots.length; }); }
    out = { ...out, land: [...out.land, { shape: "trail", along: rows, half, edge: EDGE[kind], rough: 0.03 }], ground: [...out.ground, { ...((say.skins || ["gravel"]).includes("gravel") ? { skin: "gravel" } : null), colours: [hexOf(sum, 0.42), hexOf(sum, 0.62)], wide: 4, where: [out.land.length, "trail"], much: 0.9 }] }; laid.push({ ...way, kind, half, line, rows });
  }
  const finds = [], trails = []; const clear = (own, x, z, room) => laid.every((one) => one === own || trailAt(x, z, { along: one.rows }).off > one.half + room);
  for (const way of laid) {
    const { kind, half, line, kerbs = true, wheels = kind === "road", slabs = kind === "path", lamps = kind === "road" ? 14 : 0 } = way, plain = line.map(([x, z]) => [x, z]), set = { bend: 0 };
    if (wheels) trails.push({ ...set, shape: "red-wheels", along: plain, every: 0.5, soil: 0.7 }); if (slabs) trails.push({ ...set, shape: "red-slab", kinds: 3, along: plain, every: 0.78, soil: 0.8 });
    // (Stones along the edges, but not across another way, nor round its open ends.)
    if (kerbs) for (const side of [-1, 1]) { let piece = []; const shut = () => { if (piece.length > 2) trails.push({ ...set, shape: "red-kerb", kinds: 3, along: piece, every: kind === "road" ? 1.3 : 1.9, size: kind === "road" ? [0.8, 1.35] : [0.5, 0.85], soil: 0.85 }); piece = []; }; for (const { x, z, ux, uz } of apart(line, 1)) { const px = x - uz * side * (half + 0.25), pz = z + ux * side * (half + 0.25); if (clear(way, px, pz, 0.45) && trailAt(px, pz, { along: way.rows }).off > half) piece.push([px, pz]); else shut(); } shut(); }
    if (lamps) for (const [n, { x, z, ux, uz }] of apart(line, lamps).entries()) { const side = n % 2 ? 1 : -1, at = [x - uz * side * (half + 0.85), z + ux * side * (half + 0.85)]; if (clear(way, ...at, 0.7)) finds.push({ shape: "red-lamp", at }); }
  }
  const kits = [say.kit ?? []].flat(); return { ...out, kit: kits.includes("red") ? say.kit : kits.length ? [...kits, "red"] : "red", finds: [...(say.finds || []), ...finds], trails: [...(say.trails || []), ...trails], ways: laid.map(({ kind, half, rows }) => ({ kind, half, along: rows })) };
};
