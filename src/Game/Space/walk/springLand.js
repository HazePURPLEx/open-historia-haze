/*! Open Historia — the pools round a city one walks out of on the world of hot springs © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The land walk/scene.js makes lies in points some metres apart: too coarse for basins and their rims. So the same springs as where a ship lands (open/springs.js) are laid into it, and round him a patch
// fine enough for them goes along, which runs into the coarse land at its edge; beyond that they are drawn on the ground. As bogLand.js does it for a drowned land, and with the same things to ask it.
import { BufferAttribute, BufferGeometry, Group, Mesh, Vector4 } from "three";
import { step } from "../ground/land.js";
import { sprung } from "../open/springs.js";
import { groundStuff, lookOf } from "./groundLook.js";
import { chalked, springWater } from "./springs.js";

const FINE = 1, MANY = 168, MOVES = 8, HALF = (MANY * FINE) / 2, RUNS = 12, row = MANY + 1, wide = row + 2;
/** Where on the globe of the springs this land lies, in whole metres: any place would do, as long as it stays the same. */
export const FROM = Object.freeze([60000, 31000, 60000]);
const DEEP = 60, wrap = (v) => ((v % wide) + wide) % wide;
/** `land`: { shape, at(x, z), beside(x, z) } in metres; `sea`: how high its sea stands; the rest: bogLand.js. */
export const createSpringLand = ({ land, sea, all, soil, bars, highOf }) => {
  const its = { high: 0, water: 0, many: 0, much: 0 }, inside = { value: new Vector4(1e9, 1e9, 0, 0) }, levelOf = (X, Y, Z) => land.at(X - FROM[0], Z - FROM[2]);
  const at = (x, z, fine = 0) => {
    const h = land.at(x, z), flat = step(20, 60, land.beside(x, z)) * step(2, 6, h - sea), one = sprung(FROM[0] + x, FROM[1], FROM[2] + z, fine, h, 0, flat, levelOf);
    its.high = one.high; its.water = Math.max(sea, one.water); its.many = one.many; its.much = one.much; return its;
  };
  const put = (to, name, n, k) => { const made = new BufferAttribute(new Float32Array(n * k), k); to.setAttribute(name, made); return made; }, up = (n) => { const normal = new Float32Array(n * 3); for (let k = 1; k < n * 3; k += 3) normal[k] = 1; return new BufferAttribute(normal, 3); };
  // (Where a point lies: `from` in whole metres, the same for all of them, and `near` on from there.)
  const placed = (to, n) => { const from = put(to, "from", n, 3); for (let k = 0; k < n; k += 1) from.setXYZ(k, ...FROM); return put(to, "near", n, 3); };
  // --- The coarse land, all of it
  const shape = land.shape.clone(), p = shape.attributes.position, size0 = p.count, side = Math.sqrt(size0), lineX = Array.from({ length: side }, (_, n) => p.getX(n)), lineZ = lineX.map((_, n) => p.getZ(n * side)), dry = put(shape, "dry", size0, 1), broad = put(shape, "broad", size0, 2), near0 = placed(shape, size0), highs = new Float32Array(size0);
  for (let n = 0; n < size0; n += 1) { const x = p.getX(n), z = p.getZ(n), one = at(x, z, 9); p.setY(n, one.high); highs[n] = one.high; dry.setX(n, Math.min(99, one.high - one.water)); broad.setXY(n, one.many, one.much); near0.setXYZ(n, x, 0, z); }
  shape.computeVertexNormals(); const cell = (line, v) => { let a = 0, b = side - 1; while (b - a > 1) { const m = (a + b) >> 1; if (line[m] <= v) a = m; else b = m; } return a; };
  // (As its triangles have it.)
  const coarse = (x, z) => { const i = cell(lineX, x), j = cell(lineZ, z), s = (x - lineX[i]) / (lineX[i + 1] - lineX[i]), t = (z - lineZ[j]) / (lineZ[j + 1] - lineZ[j]), n = j * side + i, a = highs[n], b = highs[n + 1], c = highs[n + side], d = highs[n + side + 1]; return s + t < 1 ? a + (b - a) * s + (c - a) * t : d + (c - d) * (1 - s) + (b - d) * (1 - t); };
  // --- The sea round it, where there is one
  const wet = new BufferGeometry(); { const Q = put(wet, "position", size0, 3), O = put(wet, "over", size0, 1); wet.setAttribute("normal", up(size0)); for (let n = 0; n < size0; n += 1) { Q.setXYZ(n, p.getX(n), sea, p.getZ(n)); O.setX(n, sea - highs[n]); } const kept = [], all_ = shape.index.array; for (let n = 0; n < all_.length; n += 3) if (Math.min(highs[all_[n]], highs[all_[n + 1]], highs[all_[n + 2]]) < sea) kept.push(all_[n], all_[n + 1], all_[n + 2]); wet.setIndex(kept); }
  // --- The fine patch round him
  const size = row * row, near = new BufferGeometry(), nearSheet = new BufferGeometry(), P = put(near, "position", size, 3), N = put(near, "normal", size, 3), D = put(near, "dry", size, 1), B = put(near, "broad", size, 2), W = placed(near, size), Q = put(nearSheet, "position", size, 3), O = put(nearSheet, "over", size, 1); nearSheet.setAttribute("normal", up(size));
  const index = new Uint32Array(MANY * MANY * 6); for (let j = 0, n = 0; j < MANY; j += 1) for (let i = 0; i < MANY; i += 1) { const a = j * row + i, b = a + 1, c = a + row; index.set([a, c, b, b, c, c + 1], n); n += 6; } near.setIndex(new BufferAttribute(index, 1)); nearSheet.setIndex(near.index);
  // (What a point was found to be stays as he goes on: only the strip that comes in ahead of him is new.)
  const kept = new Float32Array(wide * wide * 4), whose = new Int32Array(wide * wide * 2).fill(2 ** 30), high = new Float32Array(wide * wide), level = new Float32Array(wide * wide); let last = null;
  const lay = (cx, cz) => {
    const i0 = Math.round((cx - HALF) / FINE) - 1, j0 = Math.round((cz - HALF) / FINE) - 1;
    for (let j = 0, n = 0; j < wide; j += 1) for (let i = 0; i < wide; i += 1, n += 1) {
      const a = i0 + i, b = j0 + j, o = wrap(b) * wide + wrap(a), x = a * FINE, z = b * FINE, edge = Math.min(HALF - Math.abs(x - cx), HALF - Math.abs(z - cz)); if (whose[o * 2] !== a || whose[o * 2 + 1] !== b) { const one = at(x, z, FINE); whose[o * 2] = a; whose[o * 2 + 1] = b; kept[o * 4] = one.high; kept[o * 4 + 1] = Math.max(one.water, one.high - DEEP); kept[o * 4 + 2] = one.many; kept[o * 4 + 3] = one.much; }
      high[n] = kept[o * 4]; level[n] = kept[o * 4 + 1]; if (edge < RUNS) { const k = 1 - step(0.5, RUNS, edge); high[n] += (coarse(x, z) - high[n]) * k; if (level[n] > sea) level[n] -= 6 * Math.min(1, k * 3); }
    }
    for (let j = 0, o = 0; j < row; j += 1) for (let i = 0; i < row; i += 1, o += 1) {
      const m = (j + 1) * wide + i + 1, a = i0 + i + 1, b = j0 + j + 1, x = a * FINE, z = b * FINE, k = (wrap(b) * wide + wrap(a)) * 4, sx = (high[m - 1] - high[m + 1]) / (2 * FINE), sz = (high[m - wide] - high[m + wide]) / (2 * FINE), l = Math.hypot(sx, 1, sz);
      P.setXYZ(o, x, high[m], z); N.setXYZ(o, sx / l, 1 / l, sz / l); D.setX(o, Math.min(99, high[m] - level[m])); B.setXY(o, kept[k + 2], kept[k + 3]); W.setXYZ(o, x, 0, z); Q.setXYZ(o, x, level[m], z); O.setX(o, level[m] - high[m]);
    }
    for (const one of [P, N, D, B, W, Q, O]) one.needsUpdate = true; inside.value.set(cx, cz, HALF - 0.6, 0);
  };
  const look = lookOf(soil, bars, sea, highOf), group = new Group(), cut = (m, key) => { const own = m.onBeforeCompile; m.onBeforeCompile = (s, renderer) => { own(s, renderer); s.uniforms.inside = inside; s.fragmentShader = s.fragmentShader.replace("void main() {", "uniform vec4 inside;\nvoid main() {\nif(max(abs(vAt.x-inside.x),abs(vAt.z-inside.y))<inside.z)discard;"); }; m.customProgramCacheKey = () => key; return m; };
  const stone = () => chalked(groundStuff(all, look), all, { town: HALF - RUNS }), ground = stone(), farGround = cut(stone(), "walk-springs-far"), water = springWater(all), farWater = cut(springWater(all), "spring-water-far");
  const add = (geometry, material, order) => { const mesh = new Mesh(geometry, material); mesh.receiveShadow = true; mesh.renderOrder = order; group.add(mesh); return mesh; }; add(shape, farGround, 0); if (wet.index.count) add(wet, farWater, 1); for (const mesh of [add(near, ground, 0), add(nearSheet, water, 1)]) mesh.frustumCulled = false;
  const held = (line, v) => Math.max(Math.ceil((line[0] + HALF + 20) / MOVES), Math.min(Math.floor((line.at(-1) - HALF - 20) / MOVES), Math.round(v / MOVES))) * MOVES;
  return {
    group, at: (x, z) => at(x, z).high, water: (x, z) => at(x, z).water,
    /** He is at x, z: the fine patch goes along with him. */
    near(x, z) { const cx = held(lineX, x), cz = held(lineZ, z); if (last && last[0] === cx && last[1] === cz) return; last = [cx, cz]; lay(cx, cz); },
    dispose() { for (const one of [shape, wet, near, nearSheet, ground, farGround, water, farWater]) one.dispose(); },
  };
};
