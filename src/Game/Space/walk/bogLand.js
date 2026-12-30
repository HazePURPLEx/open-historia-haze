/*! Open Historia — the drowned land round a city one walks out of © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The land walk/scene.js makes lies in points some metres apart: too coarse for pools and banks. So the same steps of still water as where a ship lands (open/bog.js) are laid into it, and round him a
// patch as fine as his step goes along, which runs into the coarse land at its edge.
import { BufferAttribute, BufferGeometry, Group, Mesh, Vector4 } from "three";
import { step } from "../ground/land.js";
import { bogged, cracked, HUMPS, lies, sinks } from "../open/bog.js";
import { ripple } from "../open/height.js";
import { broken } from "../open/plates.js";
import { groundStuff, lookOf } from "./groundLook.js";
import { stillStuff } from "./pools.js";

const MANY = 150, FINE = 1.1, MOVES = 8, HALF = (MANY * FINE) / 2, RUNS = 12, COARSE = 9;
/** `land`: { shape, at(x, z), beside(x, z) } in metres; `line` and `lineZ`: where its points lie along x and along z, which isn't the same; `sea`: how high its sea stands; `all`, `soil`, `bars`: scene.js; `highOf`: how many metres a height of the map is (plan.js heightHere); `theme`: worldThemes.js. */
export const createBogLand = ({ land, line, lineZ, sea, all, soil, bars, theme, highOf }) => {
  const its = { high: 0, water: 0 }, even = theme.bog.lava ? 3 : 0.6 /* (Lava lies on the land's own slope.) */, inside = { value: new Vector4(1e9, 1e9, 0, 0) };
  const at = (x, z, fine = 0) => {
    const h = land.at(x, z), able = step(25, 90, land.beside(x, z)) * step(0.6, 4, h - sea), flat = able > 0 ? able * lies(land.at, x, z, h) : 0; its.high = h; its.water = sea; if (flat <= 0) return its;
    if (theme.bog.ice) { its.high = h + broken(x, 0, z, fine).up * flat; its.water = Math.max(sea, h - 0.3 - (1 - flat) * 6); return its; }
    let hump = 0; if (theme.bog.lava) hump = cracked(ripple, x, 0, z, fine).up; else for (const [far, much] of HUMPS) if (far > fine * 1.5) hump += ripple(x / far + 31, 3.7, z / far + 7) * much; const made = bogged(h, hump, theme.bog); its.high = h + (made.high - h) * flat; its.water = Math.max(sea, made.water - sinks(flat, theme.bog.step)); return its;
  };
  // --- The coarse land, all of it
  const side = line.length, shape = land.shape.clone(), p = shape.attributes.position, dry = new Float32Array(side * side), flat = new Float32Array(side * side * 3), over = new Float32Array(side * side), highs = new Float32Array(side * side), levels = new Float32Array(side * side), up = (n) => { const normal = new Float32Array(n * 3); for (let k = 1; k < n * 3; k += 3) normal[k] = 1; return new BufferAttribute(normal, 3); };
  for (let n = 0; n < side * side; n += 1) { const x = p.getX(n), z = p.getZ(n), one = at(x, z, COARSE); p.setY(n, one.high); highs[n] = one.high; levels[n] = one.water; dry[n] = Math.min(99, one.high - one.water); flat.set([x, one.water, z], n * 3); over[n] = one.water - one.high; }
  shape.setAttribute("dry", new BufferAttribute(dry, 1)); shape.computeVertexNormals(); const sheet = new BufferGeometry(); sheet.setAttribute("position", new BufferAttribute(flat, 3)); sheet.setAttribute("normal", up(side * side)); sheet.setAttribute("over", new BufferAttribute(over, 1)); // (Only where its water is level: between two steps the points of the coarse land lie too far apart, and it would hang there as a slanting sheet.)
  { const all_ = shape.index.array, kept = []; for (let n = 0; n < all_.length; n += 3) { const a = levels[all_[n]], b = levels[all_[n + 1]], c = levels[all_[n + 2]]; if (Math.abs(a - b) < even && Math.abs(a - c) < even) kept.push(all_[n], all_[n + 1], all_[n + 2]); } sheet.setIndex(kept); }
  const cell = (v, line) => { let a = 0, b = side - 1; while (b - a > 1) { const m = (a + b) >> 1; if (line[m] <= v) a = m; else b = m; } return a; };
  // (As its triangles have it.)
  const coarse = (from, i, j, s, t) => { const n = j * side + i, a = from[n], b = from[n + 1], c = from[n + side], d = from[n + side + 1]; return s + t < 1 ? a + (b - a) * s + (c - a) * t : d + (c - d) * (1 - s) + (b - d) * (1 - t); };
  // --- The fine patch round him
  const row = MANY + 1, wide = row + 2, size = row * row, near = new BufferGeometry(), nearSheet = new BufferGeometry(), put = (to, name, n, k) => { const made = new BufferAttribute(new Float32Array(n * k), k); to.setAttribute(name, made); return made; }, P = put(near, "position", size, 3), N = put(near, "normal", size, 3), D = put(near, "dry", size, 1), Q = put(nearSheet, "position", size, 3), O = put(nearSheet, "over", size, 1); nearSheet.setAttribute("normal", up(size));
  const index = new Uint32Array(MANY * MANY * 6); for (let j = 0, n = 0; j < MANY; j += 1) for (let i = 0; i < MANY; i += 1) { const a = j * row + i, b = a + 1, c = a + row; index.set([a, c, b, b, c, c + 1], n); n += 6; } near.setIndex(new BufferAttribute(index, 1)); nearSheet.setIndex(near.index);
  const high = new Float32Array(wide * wide), level = new Float32Array(wide * wide); let last = null;
  const lay = (cx, cz) => {
    const x0 = cx - HALF - FINE, z0 = cz - HALF - FINE; let n = 0;
    for (let j = 0; j < wide; j += 1) for (let i = 0; i < wide; i += 1, n += 1) {
      const x = x0 + i * FINE, z = z0 + j * FINE, one = at(x, z, FINE), edge = Math.min(HALF - Math.abs(x - cx), HALF - Math.abs(z - cz)); high[n] = one.high; level[n] = one.water;
      if (edge < RUNS) { const a = cell(x, line), b = cell(z, lineZ), s = (x - line[a]) / (line[a + 1] - line[a]), t = (z - lineZ[b]) / (lineZ[b + 1] - lineZ[b]), k = 1 - step(0.5, RUNS, edge); high[n] += (coarse(highs, a, b, s, t) - high[n]) * k;
        // (Where the coarse land has another step there, the water goes down into the ground: it would lie aslant.)
        const q = b * side + a, low = Math.min(levels[q], levels[q + 1], levels[q + side], levels[q + side + 1]), top = Math.max(levels[q], levels[q + 1], levels[q + side], levels[q + side + 1]); level[n] += top - low < even && Math.abs(level[n] - low) < even ? (coarse(levels, a, b, s, t) - level[n]) * k : -8 * Math.min(1, k * 6); }
    }
    for (let j = 0, o = 0; j < row; j += 1) for (let i = 0; i < row; i += 1, o += 1) {
      const m = (j + 1) * wide + i + 1, x = x0 + (i + 1) * FINE, z = z0 + (j + 1) * FINE, sx = (high[m - 1] - high[m + 1]) / (2 * FINE), sz = (high[m - wide] - high[m + wide]) / (2 * FINE), l = Math.hypot(sx, 1, sz);
      P.setXYZ(o, x, high[m], z); N.setXYZ(o, sx / l, 1 / l, sz / l); D.setX(o, Math.min(99, high[m] - level[m])); Q.setXYZ(o, x, level[m], z); O.setX(o, level[m] - high[m]);
    }
    for (const one of [P, N, D, Q, O]) one.needsUpdate = true; inside.value.set(cx, cz, HALF - 0.05, 0);
  };
  const look = lookOf(soil, bars, sea, highOf), group = new Group(), without = "if(max(abs(vAt.x-inside.x),abs(vAt.z-inside.y))<inside.z)discard;";
  const cut = (m, key) => { const own = m.onBeforeCompile; m.onBeforeCompile = (s, renderer) => { own(s, renderer); s.uniforms.inside = inside; s.fragmentShader = s.fragmentShader.replace("void main() {", `uniform vec4 inside;\nvoid main() {\n${without}`); }; m.customProgramCacheKey = () => key; return m; };
  const ground = groundStuff(all, look, { bog: theme.colours.light, lava: theme.bog.lava, ice: theme.bog.ice }), far = cut(groundStuff(all, look, { bog: theme.colours.light, lava: theme.bog.lava, ice: theme.bog.ice }), "walk-bog-far"), still = stillStuff(all, theme), stillFar = cut(stillStuff(all, theme), "still-pools-far");
  const add = (geometry, material, order) => { const mesh = new Mesh(geometry, material); mesh.receiveShadow = true; mesh.renderOrder = order; group.add(mesh); return mesh; }; add(shape, far, 0); add(sheet, stillFar, 1); for (const mesh of [add(near, ground, 0), add(nearSheet, still, 1)]) mesh.frustumCulled = false;
  const limit = Math.min(-line[0], line.at(-1)) - HALF - 20, held = (v) => Math.max(-limit, Math.min(limit, Math.round(v / MOVES) * MOVES));
  return {
    group, at: (x, z) => at(x, z).high, water: (x, z) => at(x, z).water,
    /** He is at x, z: the fine patch goes along with him. */
    near(x, z) { const cx = held(x), cz = held(z); if (last && last[0] === cx && last[1] === cz) return; last = [cx, cz]; lay(cx, cz); },
    dispose() { for (const one of [shape, sheet, near, nearSheet, ground, far, still, stillFar]) one.dispose(); },
  };
};
