/*! Open Historia — the Fate Engine: a flat face laid out in even triangles © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { ShapeUtils, Vector2 } from "three";

const area = (ring) => { let sum = 0; for (let n = 0; n < ring.length; n += 1) { const [a, b] = ring[n], [c, d] = ring[(n + 1) % ring.length]; sum += a * d - c * b; } return sum / 2; };
const within = ([x, y], ring) => { let in_ = false; for (let n = 0, m = ring.length - 1; n < ring.length; m = n, n += 1) { const [a, b] = ring[n], [c, d] = ring[m]; if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) in_ = !in_; } return in_; };
const turn = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
// (Whether d lies in the round through a, b and c, which go the left way round.)
const round = (a, b, c, d) => { const ax = a[0] - d[0], ay = a[1] - d[1], bx = b[0] - d[0], by = b[1] - d[1], cx = c[0] - d[0], cy = c[1] - d[1]; return (ax * ax + ay * ay) * (bx * cy - cx * by) - (bx * bx + by * by) * (ax * cy - cx * ay) + (cx * cx + cy * cy) * (ax * by - bx * ay) > 1e-12; };
/** `rings`: the outlines, the outer to the left and holes to the right; `grain`: how wide apart the points between them are. Gives { points: those of the rings in their order, then those put between; tris: [[a, b, c]], all to the left }, or null. */
export const Delaunay = (rings, grain) => {
  const points = rings.flat().map((p) => [...p]), edges = points.length, starts = []; let sum = 0; for (const ring of rings) { starts.push(sum); sum += ring.length; } const outer = [], holes = []; rings.forEach((ring, n) => (area(ring) > 0 ? outer : holes).push(n)); if (!outer.length) return null;
  let tris = []; const homes = new Map(outer.map((n) => [n, []])); for (const h of holes) { const home = outer.find((n) => within(rings[h][0], rings[n])); if (home !== undefined) homes.get(home).push(h); }
  for (const n of outer) { const own = homes.get(n), ids = [n, ...own].flatMap((r) => rings[r].map((_, k) => starts[r] + k)); let faces = []; try { faces = ShapeUtils.triangulateShape(rings[n].map(([x, y]) => new Vector2(x, y)), own.map((h) => rings[h].map(([x, y]) => new Vector2(x, y)))); } catch { return null; } for (const [a, b, c] of faces) { const t = [ids[a], ids[b], ids[c]]; if (turn(points[t[0]], points[t[1]], points[t[2]]) < 0) t.reverse(); tris.push(t); } }
  // Which triangles meet at an edge.
  const at = new Map(), key = (a, b) => (a < b ? a * 65536 + b : b * 65536 + a), ties = (t, on) => { for (let k = 0; k < 3; k += 1) { const e = key(tris[t][k], tris[t][(k + 1) % 3]), list = at.get(e) || []; if (on) list.push(t); else list.splice(list.indexOf(t), 1); at.set(e, list); } }, set = (t, three) => { if (tris[t]) ties(t, false); tris[t] = three; ties(t, true); }; tris.forEach((_, t) => ties(t, true));
  const mends = (a, b, deep = 0) => {
    const list = at.get(key(a, b)); if (!list || list.length !== 2 || deep > 40) return; const [s, t] = list, p = tris[s].find((v) => v !== a && v !== b), q = tris[t].find((v) => v !== a && v !== b); if (p === undefined || q === undefined || p === q) return; if (!round(...tris[s].map((v) => points[v]), points[q])) return;
    const one = [p, a, q], two = [p, q, b]; for (const three of [one, two]) { const w = turn(points[three[0]], points[three[1]], points[three[2]]); if (Math.abs(w) < 1e-12) return; if (w < 0) three.reverse(); } if (turn(points[p], points[q], points[a]) * turn(points[p], points[q], points[b]) >= 0) return; set(s, one); set(t, two); for (const [c, d] of [[a, p], [a, q], [b, p], [b, q]]) mends(c, d, deep + 1);
  };
  for (const e of [...at.keys()]) mends(Math.floor(e / 65536), e % 65536);
  const low = [1e9, 1e9], high = [-1e9, -1e9]; for (const p of points) for (let k = 0; k < 2; k += 1) { low[k] = Math.min(low[k], p[k]); high[k] = Math.max(high[k], p[k]); } const step = Math.max(grain, Math.sqrt(((high[0] - low[0]) * (high[1] - low[1])) / 500)); let odd = 0;
  for (let y = low[1] + step / 2; y < high[1]; y += step * 0.866) { odd = 1 - odd; for (let x = low[0] + (odd ? step / 2 : step); x < high[0]; x += step) {
    const p = [x + step * 0.28 * Math.sin(x * 91 + y * 47), y + step * 0.28 * Math.sin(y * 83 - x * 39)]; let close = false; for (let n = 0; n < edges && !close; n += 1) close = Math.hypot(points[n][0] - p[0], points[n][1] - p[1]) < step * 0.45; if (close) continue;
    const t = tris.findIndex(([a, b, c]) => turn(points[a], points[b], p) > 1e-10 && turn(points[b], points[c], p) > 1e-10 && turn(points[c], points[a], p) > 1e-10); if (t < 0) continue; const [a, b, c] = tris[t], me = points.length; points.push(p); set(t, [a, b, me]); tris.push(null); set(tris.length - 1, [b, c, me]); tris.push(null); set(tris.length - 1, [c, a, me]); mends(a, b); mends(b, c); mends(c, a);
  } }
  return { points, tris };
};
