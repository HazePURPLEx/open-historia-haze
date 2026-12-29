/*! Open Historia — weapons with many small faces, cut like stone: read from a file and given sharp edges here © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// public/space-age/arms/<look>.bin, made by scripts/space-age/arm-models/hew.py: points and triangles in millimetres, 0 where the web of the thumb lies, and what each is made of. No picture:
// it is drawn with the kit's own stuffs (kit.js), and every edge that stands out gets a narrow bright face of its own, so it stays sharp however near one looks.
import { KIND, builder } from "./kit.js";

/** One file: { points: Float32Array, faces: Uint16Array, kinds: [how many triangles of each] }. Pure. */
export const readHewn = (buffer) => {
  const long = new DataView(buffer).getUint32(0, true), told = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, long))), base = 4 + long, wide = told.high.map((v, k) => v - told.low[k]), many = told.kinds.reduce((sum, n) => sum + n, 0);
  return { points: Float32Array.from(new Uint16Array(buffer, base, told.points * 3), (v, n) => told.low[n % 3] + (v / 65535) * wide[n % 3]), faces: new Uint16Array(buffer, base + told.points * 6, many * 3), kinds: told.kinds };
};
const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (v) => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, plus = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
/** What it takes to know of a file once: the corners of each face, the way it looks, the face beyond each of its sides, and which faces meet in a point. */
const knows = ({ points, faces, kinds }) => {
  const at = (n) => [points[n * 3], points[n * 3 + 1], points[n * 3 + 2]], many = faces.length / 3, corners = Array.from({ length: many }, (_, t) => [0, 1, 2].map((k) => at(faces[t * 3 + k]))), ways = corners.map(([p, q, r]) => unit(cross(minus(q, p), minus(r, p)))), beside = new Int32Array(many * 3).fill(-1), open = new Map(), round = Array.from({ length: points.length / 3 }, () => []), kindOf = kinds.flatMap((n, kind) => Array(n).fill(kind));
  for (let t = 0; t < many; t += 1) for (let k = 0; k < 3; k += 1) { const p = faces[t * 3 + k], q = faces[t * 3 + ((k + 1) % 3)], key = p < q ? p * 65536 + q : q * 65536 + p, other = open.get(key); if (other === undefined) open.set(key, t * 3 + k); else { beside[t * 3 + k] = Math.floor(other / 3); if (beside[other] < 0) beside[other] = t; } round[p].push(t); }
  return { corners, ways, beside, round, kindOf, many };
};
/** Builds it: `stuffs` for each kind; `rims`: of what its standing edges are, for each kind (or null); `wide`: how wide those are, in millimetres; `keep(middle)`: which triangles. */
export const hew = (b, read, { stuffs, rims, wide = 0.7, keep = () => true }) => {
  const { corners, ways, beside, round, kindOf, many } = (read.known ||= knows(read));
  // (Where two faces meet softly they are shaded as one.)
  const soft = (n, t) => { let sum = [0, 0, 0]; for (const o of round[n]) if (dot(ways[o], ways[t]) > 0.86) sum = plus(sum, ways[o]); return unit(sum); }, flat = stuffs.map(() => []), edges = stuffs.map(() => []);
  for (let t = 0; t < many; t += 1) {
    const [p, q, r] = corners[t], kind = kindOf[t], way = ways[t], size = Math.hypot(...cross(minus(q, p), minus(r, p))); if (size < 1e-4 || !keep([(p[0] + q[0] + r[0]) / 3, (p[1] + q[1] + r[1]) / 3, (p[2] + q[2] + r[2]) / 3])) continue;
    const spots = [p, q, r], names = [0, 1, 2].map((k) => read.faces[t * 3 + k]), longs = [0, 1, 2].map((k) => Math.hypot(...minus(spots[(k + 1) % 3], spots[k]))), high = size / Math.max(...longs), most = Math.min(wide, high * 0.3);
    // How far each side is drawn in: only where it stands out from the face beside it.
    const others = [0, 1, 2].map((k) => { const o = beside[t * 3 + k]; if (o < 0 || !rims[kind] || dot(ways[o], way) > 0.8) return null; const far = corners[o].reduce((least, s) => Math.min(least, dot(minus(s, spots[k]), way)), 0); return far < -1e-3 ? ways[o] : null; }), ins = others.map((o) => (o ? most : 0));
    const smooth = names.map((n) => soft(n, t)); if (!others.some(Boolean)) { flat[kind].push(spots.map((s, k) => [s, smooth[k], 0])); continue; }
    const inner = spots.map((s, k) => { const before = (k + 2) % 3, u = unit(minus(spots[(k + 1) % 3], s)), v = unit(minus(spots[before], s)), sin = Math.max(0.05, Math.hypot(...cross(u, v))); return plus(plus(s, v, Math.min(ins[k] / sin, longs[before] * 0.45)), u, Math.min(ins[before] / sin, longs[k] * 0.45)); }); flat[kind].push(inner.map((s, k) => [s, smooth[k], 0]));
    others.forEach((o, k) => { if (!o) { return; } const n = (k + 1) % 3, out = unit(plus(way, o)), a = [spots[k], out, 1], c = [spots[n], out, 1], d = [inner[n], unit(plus(way, o, 0.4)), 1], e = [inner[k], unit(plus(way, o, 0.4)), 1]; edges[kind].push([a, c, d], [a, d, e]); });
    // (The slivers left beside an edge that isn't drawn in.)
    others.forEach((o, k) => { if (o) return; const n = (k + 1) % 3; if (inner[k] !== spots[k] || inner[n] !== spots[n]) flat[kind].push([[spots[k], smooth[k], 0], [spots[n], smooth[n], 0], [inner[n], smooth[n], 0]], [[spots[k], smooth[k], 0], [inner[n], smooth[n], 0], [inner[k], smooth[k], 0]]); });
  }
  stuffs.forEach((stuff, kind) => { b.of(stuff).faces(flat[kind]); if (edges[kind].length) b.of(rims[kind]).faces(edges[kind]); });
};
