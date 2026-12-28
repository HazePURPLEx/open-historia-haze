/*! Open Historia — the light in a shop, worked out once for every point of it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The room is laid out in small squares, each with something in it or not, and from every point a few lines go to the lamps, to the window and round about: what they
// meet stands in the way. Pure. Gives a shape its `lit`: [lamps, daylight].
import { BufferAttribute, BufferGeometry } from "three";
import { LAMPS, ROOM } from "./shopRoom.js";

const CELL = 0.05, X0 = -ROOM.half - 0.1, Z0 = -ROOM.deep - 0.1, NX = Math.ceil((ROOM.half * 2 + 0.2) / CELL), NY = Math.ceil(3.6 / CELL), NZ = Math.ceil((ROOM.deep + 0.4) / CELL), LONGEST = 0.22;
// Large faces are cut up until none of their sides is longer than LONGEST, or a shadow would have nothing to lie on.
const cutUp = (shape) => {
  const names = ["position", "normal", "tint", "stuff"], size = { position: 3, normal: 3, tint: 3, stuff: 4 }, rows = Object.fromEntries(names.map((name) => [name, Array.from(shape.attributes[name].array)])), p = rows.position, out = [], mids = new Map(), left = [], index = shape.index.array; for (let n = 0; n < index.length; n += 3) left.push([index[n], index[n + 1], index[n + 2]]);
  const far = (a, b) => (p[a * 3] - p[b * 3]) ** 2 + (p[a * 3 + 1] - p[b * 3 + 1]) ** 2 + (p[a * 3 + 2] - p[b * 3 + 2]) ** 2, middle = (a, b) => { const key = a < b ? a * 1e7 + b : b * 1e7 + a; let n = mids.get(key); if (n === undefined) { n = p.length / 3; for (const name of names) for (let k = 0; k < size[name]; k += 1) rows[name].push((rows[name][a * size[name] + k] + rows[name][b * size[name] + k]) / 2); mids.set(key, n); } return n; };
  while (left.length) { const [a, b, c] = left.pop(), ab = far(a, b), bc = far(b, c), ca = far(c, a), most = Math.max(ab, bc, ca); if (most <= LONGEST ** 2) { out.push(a, b, c); continue; } if (most === ab) { const m = middle(a, b); left.push([a, m, c], [m, b, c]); } else if (most === bc) { const m = middle(b, c); left.push([a, b, m], [a, m, c]); } else { const m = middle(c, a); left.push([a, b, m], [m, b, c]); } }
  const made = new BufferGeometry(); for (const name of names) made.setAttribute(name, new BufferAttribute(Float32Array.from(rows[name]), size[name])); made.setIndex(new BufferAttribute(Uint32Array.from(out), 1)); return made;
};
// (A lamp is as wide as its shade, so its shadows are soft.)
const SPREAD = [[0.17, 0.06], [-0.06, 0.17], [-0.17, -0.06], [0.06, -0.17]], ONE = [[0, 0]], PACE = 0.07;
const ROUND = Array.from({ length: 26 }, (_, n) => { const y = 1 - ((n + 0.5) / 26) * 2, a = n * 2.39996, r = Math.sqrt(1 - y * y); return [Math.cos(a) * r, y, Math.sin(a) * r]; });
/** A step at a time: it takes about a second. */
export const lightShop = function* (raw) {
  const shape = cutUp(raw); raw.dispose(); const p = shape.attributes.position.array, n = shape.attributes.normal.array, index = shape.index.array, full = new Uint8Array(NX * NY * NZ), large = new Uint8Array(p.length / 3), spot = (x, y, z) => { const i = Math.floor((x - X0) / CELL), j = Math.floor(y / CELL), k = Math.floor((z - Z0) / CELL); return i < 0 || j < 0 || k < 0 || i >= NX || j >= NY || k >= NZ ? -1 : (k * NY + j) * NX + i; };
  // (A lamp doesn't stand in its own light.)
  for (let t = 0; t < index.length; t += 3) { const [a, b, c] = [index[t] * 3, index[t + 1] * 3, index[t + 2] * 3], long = Math.sqrt(Math.max((p[a] - p[b]) ** 2 + (p[a + 1] - p[b + 1]) ** 2 + (p[a + 2] - p[b + 2]) ** 2, (p[c] - p[b]) ** 2 + (p[c + 1] - p[b + 1]) ** 2 + (p[c + 2] - p[b + 2]) ** 2, (p[a] - p[c]) ** 2 + (p[a + 1] - p[c + 1]) ** 2 + (p[a + 2] - p[c + 2]) ** 2)), many = Math.max(1, Math.ceil(long / (CELL * 0.7))); if (long > 0.12) for (let k = 0; k < 3; k += 1) large[index[t + k]] = 1; if (LAMPS.some(([x, y, z]) => p[a + 1] > y - 0.02 && Math.hypot(p[a] - x, p[a + 2] - z) < 0.26)) continue; for (let i = 0; i <= many; i += 1) for (let j = 0; j <= many - i; j += 1) { const u = i / many, w = j / many, at = spot(p[a] + (p[b] - p[a]) * u + (p[c] - p[a]) * w, p[a + 1] + (p[b + 1] - p[a + 1]) * u + (p[c + 1] - p[a + 1]) * w, p[a + 2] + (p[b + 2] - p[a + 2]) * u + (p[c + 2] - p[a + 2]) * w); if (at >= 0) full[at] = 1; } }
  // How far a line gets: 1 where nothing is in its way for `far` metres. The first bit of it is let off, for what it starts from.
  const free = (x, y, z, dx, dy, dz, far, from = 0.085) => { let left = 1; for (let s = from; s < far; s += PACE) { const at = spot(x + dx * s, y + dy * s, z + dz * s); if (at < 0) return left; if (full[at]) { left *= 0.45; if (left < 0.1) return 0; } } return left; };
  const lit = new Float32Array((p.length / 3) * 2);
  for (let q = 0; q < p.length / 3; q += 1) {
    if (q % 400 === 0) yield;
    const nx = n[q * 3], ny = n[q * 3 + 1], nz = n[q * 3 + 2], x = p[q * 3] + nx * 0.03, y = p[q * 3 + 1] + ny * 0.03, z = p[q * 3 + 2] + nz * 0.03; let own = 0, sky = 0, open = 0, all = 0;
    for (const [lx, ly, lz] of LAMPS) { const dx = lx - x, dy = ly - 0.02 - y, dz = lz - z, far = Math.hypot(dx, dy, dz) || 1, turned = (dx * nx + dy * ny + dz * nz) / far; if (turned <= 0) continue; const shade = Math.min(1, Math.max(0.1, (dy / far + 0.2) * 2.2)); if (shade <= 0) continue; const much = (turned * shade * 2.4) / (0.35 + far * far); if (much < 0.025) continue; const from = large[q] ? SPREAD : ONE; let in_ = 0; for (const [ox, oz] of from) { const ex = dx + ox, ez = dz + oz, f = Math.hypot(ex, dy, ez) || 1; in_ += free(x, y, z, ex / f, dy / f, ez / f, f - 0.2); } own += (much * in_) / from.length; }
    for (const [dx, dy, dz] of ROUND) { const turned = dx * nx + dy * ny + dz * nz; if (turned <= 0.05) continue; all += turned; open += turned * free(x, y, z, dx, dy, dz, 0.55); if (dz > 0.15) { const t = -z / dz, up = y + dy * t, across = x + dx * t; if (up > 0.5 && up < 2.9 && Math.abs(across) < ROOM.half) sky += turned * free(x, y, z, dx, dy, dz, t); } }
    open = all ? open / all : 1; lit[q * 2] = own + 0.34 * open * open; lit[q * 2 + 1] = (all ? sky / all : 0) * 1.5 + 0.12 * open * Math.exp(z * 0.35);
  }
  // (On the walls and the ceiling a point takes something from those beside it.)
  const sum = new Float32Array(lit.length), many = new Uint8Array(p.length / 3); for (let again = 0; again < 5; again += 1) { yield; sum.fill(0); many.fill(0); for (let t = 0; t < index.length; t += 3) { const a = index[t] * 3, b = index[t + 1] * 3, c = index[t + 2] * 3; if ((p[a] - p[b]) ** 2 + (p[a + 1] - p[b + 1]) ** 2 + (p[a + 2] - p[b + 2]) ** 2 < 0.006 || (p[c] - p[b]) ** 2 + (p[c + 1] - p[b + 1]) ** 2 + (p[c + 2] - p[b + 2]) ** 2 < 0.006) continue; for (const [i, j] of [[a, b], [b, c], [c, a], [b, a], [c, b], [a, c]]) { const m = i / 3, o = j / 3; if (many[m] > 250) continue; many[m] += 1; sum[m * 2] += lit[o * 2]; sum[m * 2 + 1] += lit[o * 2 + 1]; } } for (let m = 0; m < many.length; m += 1) if (many[m]) for (const k of [0, 1]) lit[m * 2 + k] = lit[m * 2 + k] * 0.4 + (sum[m * 2 + k] / many[m]) * 0.6; }
  shape.setAttribute("lit", new BufferAttribute(lit, 2)); return shape;
};
