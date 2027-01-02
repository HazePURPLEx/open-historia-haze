/*! Open Historia — made worlds: crystals of glass, cut by planes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Every crystal is one of a few forms, each what is left between ten planes, stretched, turned and leant. So glassLook.js can follow a look through it from face to face: it knows the ten planes, and each corner of
// the net carries the way back from where the crystal stands to its form. What is cut off its edges, worn or struck, is in the net alone. Pure.
import { BufferAttribute } from "three";
import { createNet, OF } from "../net.js";
import { hash, mix } from "../noise.js";

const TURN = Math.PI * 2, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); };
/** How many forms there are (`GLASS` of glass, then those of diamond), and how many planes each has (the first is its foot). */
export const GLASS = 4, FORMS = 8, PLANES = 10;
// Six sides that lean in towards the top, unevenly, and a head broken off in three. [x, y, z, how far out]; 1 high, about 1 from its middle to each side at the foot.
const form = (n) => { const all = [[0, -1, 0, 0]], chisel = TURN * hash(n, 1, 7); for (let k = 0; k < 6; k += 1) { const a = ((k + 0.42 * (hash(k, n, 8) - 0.5)) / 6) * TURN, lean = 0.08 + 0.26 * hash(k, n, 9); const v = [Math.cos(a), lean, Math.sin(a)], l = Math.hypot(...v), out = 0.80 + 0.26 * hash(k, n, 10); all.push([...v.map((c) => c / l), out / l]); } for (let k = 0; k < 3; k += 1) { const a = chisel + k * 2.2 + 0.5 * hash(k, n, 11), steep = k ? 5 + 5 * hash(k, n, 12) : 1.9 + 1.6 * hash(k, n, 13), v = unit([Math.cos(a), steep, Math.sin(a)]), top = [0.10 * Math.cos(chisel), 1, 0.10 * Math.sin(chisel)]; all.push([...v, dot(v, top) + (k ? 0.03 : 0)]); } return all; };
// A diamond: four sides that widen up to its girdle, and five above it that meet in a point.
const gem = (n) => { const all = [[0, -1, 0, 0]], put = (a, up, out) => { const v = [Math.cos(a), up, Math.sin(a)], l = Math.hypot(...v); all.push([...v.map((c) => c / l), out / l]); }; for (let k = 0; k < 4; k += 1) put(((k + 0.3 * (hash(k, n, 21) - 0.5)) / 4) * TURN, -0.45 - 0.35 * hash(k, n, 22), 0.66 + 0.14 * hash(k, n, 23)); for (let k = 0; k < 5; k += 1) { const up = 1.6 + 0.9 * hash(k, n, 24); put(((k + 0.4 * (hash(k, n, 25) - 0.5)) / 5) * TURN + 0.4, up, up * (0.97 + 0.06 * hash(k, n, 26))); } return all; };
export const forms = Array.from({ length: FORMS }, (_, n) => (n < GLASS ? form(n) : gem(n)));

// The corners of each face of what lies between planes, in order round it.
const facesOf = (planes) => {
  const far = (p) => planes.every((q) => dot(q, p) <= q[3] + 1e-6), faces = planes.map(() => []);
  for (let a = 0; a < planes.length; a += 1) for (let b = a + 1; b < planes.length; b += 1) { const ab = cross(planes[a], planes[b]); if (Math.hypot(...ab) < 1e-5) continue; for (let c = b + 1; c < planes.length; c += 1) { const d = dot(ab, planes[c]); if (Math.abs(d) < 1e-7) continue; const bc = cross(planes[b], planes[c]), ca = cross(planes[c], planes[a]), p = [0, 1, 2].map((k) => (planes[a][3] * bc[k] + planes[b][3] * ca[k] + planes[c][3] * ab[k]) / d); if (far(p)) for (const n of [a, b, c]) if (!faces[n].some((q) => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) < 1e-5)) faces[n].push(p); } }
  return faces.map((list, n) => { if (list.length < 3) return []; const m = [0, 1, 2].map((k) => list.reduce((sum, p) => sum + p[k], 0) / list.length), u = unit(list[0].map((v, k) => v - m[k])), v = cross(planes[n], u); return list.map((p) => { const q = p.map((c, k) => c - m[k]); return [Math.atan2(dot(q, v), dot(q, u)), p]; }).sort((a, b) => a[0] - b[0]).map(([, p]) => p); });
};
// The same form with its edges broken: along each a narrow face, here and there a broad one where a piece was struck off, and some corners gone. Three ways for each form.
const known = new Map();
const broken = (n, way, worn) => {
  const key = `${n},${way},${worn}`; if (known.has(key)) return known.get(key); const planes = forms[n]; if (!worn) { const made = { planes, faces: facesOf(planes) }; known.set(key, made); return made; }
  const faces = facesOf(planes), all = [...planes], same = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 1e-4;
  for (let a = 1; a < planes.length; a += 1) for (let b = a + 1; b < planes.length; b += 1) { const both = faces[a].filter((p) => faces[b].some((q) => same(p, q))); if (both.length < 2) continue; const v = unit([0, 1, 2].map((k) => planes[a][k] * (0.7 + 0.6 * hash(a, b, way)) + planes[b][k])), lot = hash(b, a, way + 30), deep = lot > 0.84 ? 0.055 : 0.010 + 0.014 * lot, tilt = unit([0, 1, 2].map((k) => v[k] + (k === 1 ? 0.16 * (hash(a, b, way + 9) - 0.5) : 0))); all.push([...tilt, Math.max(...both.map((p) => dot(tilt, p))) - deep]); }
  const corners = faces.flat().filter((p, k, list) => p[1] > 0.3 && list.findIndex((q) => same(p, q)) === k); corners.forEach((p, k) => { if (hash(k, n, way + 50) < 0.55) return; const v = unit([p[0] + hash(k, 1, way) - 0.5, 0.5 * (hash(k, 2, way) - 0.1), p[2] + hash(k, 3, way) - 0.5]); all.push([...v, dot(v, p) - 0.04 - 0.07 * hash(k, 4, way)]); });
  const made = { planes: all, faces: facesOf(all) }; known.set(key, made); return made;
};

/**
 * Crystals into one net. `put(at, more)`: one of them; `at(x, y, z)`: where a point of its form lies (straight lines stay straight: it may only be stretched, turned and leant); `which`: which of its forms, `own`: its own number, `worn`: whether its edges are broken, `foot`: whether its lower end shows.
 * `done()`: the net, with what glassLook.js wants besides: `backA`, `backB`, `backC`, the way back from the net to the form, a row each. `clear`: without the coloured layers, and breaking the light as strongly as diamond does.
 */
export const createGlass = ({ clear = false } = {}) => {
  const n = createNet(), back = [];
  return {
    put(at, { which: one = 0, own = 0, way = 0, worn = true, foot = false } = {}) {
      const which = (one % GLASS) + (clear ? GLASS : 0), { planes, faces } = broken(which, way, worn), o = at(0, 0, 0), ax = at(1, 0, 0).map((v, k) => v - o[k]), ay = at(0, 1, 0).map((v, k) => v - o[k]), az = at(0, 0, 1).map((v, k) => v - o[k]), yz = cross(ay, az), d = dot(ax, yz), rows = [yz, cross(az, ax), cross(ax, ay)].map((r) => r.map((v) => v / d)), from = rows.map((r) => [...r, -dot(r, o)]);
      faces.forEach((list, f) => { if ((!f && !foot) || list.length < 3) return; const [x, y, z] = planes[f], face = unit([0, 1, 2].map((k) => rows[0][k] * x + rows[1][k] * y + rows[2][k] * z)), tris = []; for (let k = 2; k < list.length; k += 1) tris.push(...(d > 0 ? [0, k - 1, k] : [0, k, k - 1])); n.mesh(list.map((p) => at(...p)), list.map(() => face), list.map((p) => [mix(0.05, 0.3, p[1]), mix(0.09, 0.3, p[1]), 0.72]), tris, OF.ice); list.forEach(() => back.push([from, which, own])); });
    },
    done() { const g = n.done(), many = back.length, stuff = g.attributes.stuff; for (const [name, k] of [["backA", 0], ["backB", 1], ["backC", 2]]) { const data = new Float32Array(many * 4); back.forEach(([from], p) => data.set(from[k], p * 4)); g.setAttribute(name, new BufferAttribute(data, 4)); } back.forEach(([, which, own], p) => { stuff.setY(p, 0.35); stuff.setZ(p, which + Math.min(0.999, own)); }); g.userData.glass = clear ? "clear" : "poured"; return g; },
  };
};

/** A stand of glass: one tall crystal, others leaning away from it, stumps, and all that has come down from them lying round the foot (`loose`: how much of it). */
export const stand = (seed, { many = 8, slim = 1, loose = 1, clear = false } = {}) => (fine) => {
  const g = createGlass({ clear }), worn = fine > 0.3, all = fine > 0.3 ? many : Math.max(4, many - 3);
  for (let k = 0; k < all; k += 1) {
    const a = k * 2.39996 + seed, far = k ? 0.13 + 0.25 * hash(k, 1, seed) : 0, tall = k ? 0.20 + 0.58 * hash(k, 2, seed) ** 1.3 : 1, w = (0.085 + 0.055 * hash(k, 3, seed)) * (0.45 + 0.55 * tall) * slim * (k ? 1.1 : 1.25), thin = w * (0.62 + 0.34 * hash(k, 6, seed)), turn = TURN * hash(k, 4, seed), c = Math.cos(turn), s = Math.sin(turn), lean = k ? (0.16 + 0.34 * hash(k, 5, seed)) * tall : 0.05, lx = Math.cos(a) * lean, lz = Math.sin(a) * lean;
    g.put((x, y, z) => [Math.cos(a) * far + (x * w * c - z * thin * s) + lx * y, y * (tall + 0.10) - 0.10, Math.sin(a) * far + (x * w * s + z * thin * c) + lz * y], { which: k, own: hash(k, 7, seed), way: k % 3, worn });
  }
  // (Splinters: long thin ones lying flat or half stuck in, and broken lumps, the smaller the more of them.)
  const bits = Math.round((fine > 0.6 ? 72 : fine > 0.3 ? 26 : 0) * loose); for (let k = 0; k < bits; k += 1) {
    const a = TURN * hash(k, 11, seed), far = 0.16 + 0.44 * hash(k, 12, seed) ** 1.5, long = 0.018 + 0.13 * hash(k, 13, seed) ** 3, lump = hash(k, 14, seed) > 0.6, w = long * (lump ? 0.42 : 0.16), up = lump ? 0.9 : 0.05 + 0.45 * hash(k, 15, seed) ** 3, out = TURN * hash(k, 16, seed), f = [Math.cos(out) * Math.cos(up), Math.sin(up), Math.sin(out) * Math.cos(up)], r = unit(cross(f, [0, 1, 0])), t = cross(r, f), x0 = Math.cos(a) * far, z0 = Math.sin(a) * far, y0 = -w * 0.25;
    g.put((x, y, z) => [0, 1, 2].map((i) => [x0, y0, z0][i] + f[i] * (y - 0.5) * long + r[i] * x * w + t[i] * (z * 0.7 + 0.35) * w), { which: k, own: hash(k, 17, seed), way: k % 3, foot: true, worn: fine > 0.6 && long > 0.06 });
  }
  return g.done();
};
/** Splinters that lie by themselves, 1 long: a few together. */
export const splinters = (seed, many = 5, { clear = false, slim = 1 } = {}) => (fine) => {
  const g = createGlass({ clear }); for (let k = 0; k < (fine > 0.3 ? many : 2); k += 1) { const a = TURN * hash(k, 1, seed), far = k ? 0.35 + 0.75 * hash(k, 2, seed) : 0, long = k ? 0.18 + 0.5 * hash(k, 3, seed) : 1, w = long * (0.10 + 0.14 * hash(k, 4, seed)) * slim, up = 0.04 + 0.5 * hash(k, 5, seed) ** 3, out = TURN * hash(k, 6, seed), f = [Math.cos(out) * Math.cos(up), Math.sin(up), Math.sin(out) * Math.cos(up)], r = unit(cross(f, [0, 1, 0])), t = cross(r, f); g.put((x, y, z) => [0, 1, 2].map((i) => [Math.cos(a) * far, w * 0.15, Math.sin(a) * far][i] + f[i] * (y - 0.5) * long + r[i] * x * w + t[i] * z * w * 0.55), { which: k, own: hash(k, 7, seed), way: k % 3, foot: true, worn: fine > 0.6 }); } return g.done();
};
