/*! Open Historia — the land round a city one walks out of on the world of salt lakes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same still brine, rims and towers of salt as where a ship lands (open/brine.js), laid into the land walk/scene.js makes: some way off the paving it goes down to the level of the brine. With the same things to ask it as springLand.js.
import { BufferAttribute, BufferGeometry, Group, Mesh, Quaternion } from "three";
import { step } from "../ground/land.js";
import { createBrine } from "../open/brine.js";
import { changed } from "../open/changed.js";
import { ripple } from "../open/height.js";
import { ownGround, ownLines } from "../open/ownGround.js";
import { brineStuff, createMirror } from "./brine.js";
import { groundStuff, lookOf } from "./groundLook.js";
import { createCubes } from "./saltCubes.js";
import { createTowers } from "./saltTowers.js";

/** Where on the globe of that world this land lies: near a pole of it, so that it is as good as level. Any place would do, as long as it stays the same; here towers stand some hundred metres from the houses. How high the world's map would have it there over the brine; from how far off the paving it begins to go down, and where it is down, in metres. */
const RADIUS = 7698658, FROM = Object.freeze([2825, -3336]), OVER = -14, EDGE = 60, DOWN = 260;
const HUE = "vec3(.52,.16,.21)";
/** The ground's look, for ground that has no picture from space. */
const stuffOf = (all, look, own) => {
  const m = groundStuff(all, look, { key: "-brine", head: "attribute vec2 broad;varying vec2 vOwn;", vertex: "vOwn=broad;", uniforms: own.uniforms }), was = m.onBeforeCompile, [, ...lines] = ownLines(own);
  m.onBeforeCompile = (s, renderer) => { was(s, renderer); s.fragmentShader = changed(s.fragmentShader, [["varying vec3 vAt,vOut;", `varying vec2 vOwn;const vec3 vHue=${HUE};vec3 glow_=vec3(0.);float rough_=1.,flat_=1.;varying vec3 vAt,vOut;`], ...lines]); }; return m;
};
/** `land`: { shape, at(x, z), beside(x, z) } in metres; `sea`: how high its sea stands; the rest: bogLand.js. */
export const createRoseLand = ({ land, sea, all, soil, bars, theme, highOf }) => {
  const made = createBrine({ ripple, radius: RADIUS }), free = (x, z) => step(EDGE, DOWN, land.beside(x, z)), dry = (x, z) => { const high = land.at(x, z) - sea; return high + (Math.max(high, 0.3) - high) * step(0, EDGE, land.beside(x, z)); }, /* (No deep water beside his city: this sea has dried up to the salt.) */ at = (x, z, fine) => made.at(FROM[0] + x, RADIUS, FROM[1] + z, OVER, dry(x, z), 0, free(x, z), fine);
  const shape = land.shape.clone(), p = shape.attributes.position, size = p.count, side = Math.sqrt(size), lineX = Array.from({ length: side }, (_, n) => p.getX(n)), lineZ = lineX.map((_, n) => p.getZ(n * side)), broad = new BufferAttribute(new Float32Array(size * 2), 2), highs = new Float32Array(size), sheet = new BufferGeometry(), flat = new Float32Array(size * 3), up = new Float32Array(size * 3), over = new Float32Array(size), spot = new Float32Array(size * 2);
  for (let n = 0; n < size; n += 1) { const i = n % side, x = p.getX(n), z = p.getZ(n), gap = Math.max(1, Math.abs(lineX[Math.min(side - 1, i + 1)] - lineX[Math.max(0, i - 1)]) / 2), one = at(x, z, gap); highs[n] = sea + one.high; p.setY(n, highs[n]); broad.setXY(n, Math.max(-4, Math.min(12, -one.high)), one.hills); flat.set([x, sea, z], n * 3); up[n * 3 + 1] = 1; over[n] = -one.high; spot.set([x, z], n * 2); }
  shape.setAttribute("broad", broad); shape.computeVertexNormals(); for (const [name, rows, k] of [["position", flat, 3], ["normal", up, 3], ["over", over, 1], ["spot", spot, 2]]) sheet.setAttribute(name, new BufferAttribute(rows, k)); { const all_ = shape.index.array, wet = []; for (let n = 0; n < all_.length; n += 3) if (Math.max(over[all_[n]], over[all_[n + 1]], over[all_[n + 2]]) > -0.3) wet.push(all_[n], all_[n + 1], all_[n + 2]); sheet.setIndex(wet); } // (Only where there is brine; the rims stand a little over it.)
  // (Whoever walks there stands on it as its triangles have it.)
  const cell = (line, v) => { let a = 0, b = side - 1; while (b - a > 1) { const m = (a + b) >> 1; if (line[m] <= v) a = m; else b = m; } return a; }, stands = (x, z) => { const i = cell(lineX, x), j = cell(lineZ, z), s = (x - lineX[i]) / (lineX[i + 1] - lineX[i]), t = (z - lineZ[j]) / (lineZ[j + 1] - lineZ[j]), n = j * side + i, a = highs[n], b = highs[n + 1], c = highs[n + side], d = highs[n + side + 1]; return s + t < 1 ? a + (b - a) * s + (c - a) * t : d + (c - d) * (1 - s) + (b - d) * (1 - t); };
  const mirror = createMirror(), group = new Group(), stuff = stuffOf(all, lookOf(soil, bars, sea, highOf), ownGround(theme)), skin = brineStuff(all, { value: RADIUS }, mirror.uniforms, { level: true }), add = (geometry, material, order) => { const mesh = new Mesh(geometry, material); mesh.receiveShadow = true; mesh.renderOrder = order; group.add(mesh); return mesh; }, own = [add(shape, stuff, 0), add(sheet, skin, 1)];
  const cubes = createCubes(all); cubes.from({ height: stands, sea: () => sea, keepOff: land.beside, seed: 1 });
  const towers = createTowers(all, { radius: RADIUS, sea: 0, level: () => 0, at: (x, y, z) => ({ free: free(x * RADIUS, z * RADIUS), patch: [0, 0], water: sea }), towers: (n, x, y, z, far) => made.round(n, FROM[0] + x * RADIUS, RADIUS, FROM[1] + z * RADIUS, far).map((one) => ({ ...one, x: one.x - FROM[0], y: RADIUS, z: one.z - FROM[1] })) }); towers.from({ site: { turn: new Quaternion(), radius: RADIUS } }); group.add(cubes.group, towers.group); towers.near(0, 0);
  return {
    group, at: stands, water: () => sea, near(x, z) { cubes.near(x, z); towers.near(x, z); },
    /** The picture in the brine, before his own; not while he stands among the houses, from where hardly any of it is seen. */
    before(renderer, scene, camera) { const { x, y, z } = camera.position; mirror.before(renderer, scene, camera, { level: sea, over: y - sea, hidden: [...own, cubes.group], much: Math.max(step(0, 40, land.beside(x, z)), step(8, 20, y)) }); },
    /** The towers that stand in somebody's way: [{ x, z, r }]. */
    posts: () => towers.rows.flat().filter((one) => Math.hypot(one.x, one.z) < 4500).map(({ x, z, wide }) => ({ x, z, r: wide })), made, free, sea,
    dispose() { for (const one of [shape, sheet, stuff, skin, mirror, cubes, towers]) one.dispose(); },
  };
};
