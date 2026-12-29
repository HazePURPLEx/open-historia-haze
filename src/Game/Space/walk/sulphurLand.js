/*! Open Historia — the land round a city one walks out of on the moon of sulphur © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same lakes of lava, black flows and mountains as where a ship lands (open/sulphur.js), laid into the land walk/scene.js makes. Its points lie some metres apart, which is enough for cliffs seen from
// a town; cracks, crust and fire are drawn on it. With the same things to ask it as springLand.js.
import { BufferAttribute, Group, Mesh } from "three";
import { step } from "../ground/land.js";
import { changed } from "../open/changed.js";
import { ripple } from "../open/height.js";
import { ownGround, ownLines } from "../open/ownGround.js";
import { createSulphur } from "../open/sulphur.js";
import { groundStuff, lookOf } from "./groundLook.js";

/** Where on the globe of that moon this land lies: near a pole of it, so that it is as good as level. Any place would do, as long as it stays the same; here a lake lies some hundred metres from the houses. */
const RADIUS = 2229850, FROM = Object.freeze([292, -2009]);
const HUE = "vec3(.70,.47,.15)";
/** The ground's look, for ground that has no picture from space. */
const stuffOf = (all, look, own) => {
  const m = groundStuff(all, look, { key: "-sulphur", head: "attribute vec2 broad;varying vec2 vOwn;", vertex: "vOwn=broad;", uniforms: own.uniforms }), was = m.onBeforeCompile, [, ...lines] = ownLines(own);
  m.onBeforeCompile = (s, renderer) => { was(s, renderer); s.fragmentShader = changed(s.fragmentShader, [["varying vec3 vAt,vOut;", `varying vec2 vOwn;const vec3 vHue=${HUE};vec3 glow_=vec3(0.);float rough_=1.,flat_=1.;varying vec3 vAt,vOut;`], ...lines]); }; return m;
};
/** `land`: { shape, at(x, z), beside(x, z) } in metres; `sea`: how high its sea stands; the rest: bogLand.js. */
export const createSulphurLand = ({ land, sea, all, soil, bars, theme, highOf }) => {
  const made = createSulphur({ ripple, radius: RADIUS, levelOf: (X, Y, Z) => land.at(X - FROM[0], Z - FROM[1]) }), at = (x, z, fine) => made.at(FROM[0] + x, RADIUS, FROM[1] + z, land.at(x, z), 0, step(110, 420, land.beside(x, z)), fine);
  const shape = land.shape.clone(), p = shape.attributes.position, size = p.count, side = Math.sqrt(size), lineX = Array.from({ length: side }, (_, n) => p.getX(n)), lineZ = lineX.map((_, n) => p.getZ(n * side)), broad = new BufferAttribute(new Float32Array(size * 2), 2), highs = new Float32Array(size); shape.setAttribute("broad", broad);
  for (let n = 0; n < size; n += 1) { const i = n % side, gap = Math.max(1, Math.abs(lineX[Math.min(side - 1, i + 1)] - lineX[Math.max(0, i - 1)]) / 2), one = at(p.getX(n), p.getZ(n), gap); highs[n] = one.high; p.setY(n, one.high); broad.setXY(n, one.off, one.flow); } shape.computeVertexNormals();
  // (Whoever walks there stands on it as its triangles have it.)
  const cell = (line, v) => { let a = 0, b = side - 1; while (b - a > 1) { const m = (a + b) >> 1; if (line[m] <= v) a = m; else b = m; } return a; }, stands = (x, z) => { const i = cell(lineX, x), j = cell(lineZ, z), s = (x - lineX[i]) / (lineX[i + 1] - lineX[i]), t = (z - lineZ[j]) / (lineZ[j + 1] - lineZ[j]), n = j * side + i, a = highs[n], b = highs[n + 1], c = highs[n + side], d = highs[n + side + 1]; return s + t < 1 ? a + (b - a) * s + (c - a) * t : d + (c - d) * (1 - s) + (b - d) * (1 - t); };
  const group = new Group(), stuff = stuffOf(all, lookOf(soil, bars, sea, highOf), ownGround(theme)), mesh = new Mesh(shape, stuff); mesh.receiveShadow = true; group.add(mesh);
  return { group, at: stands, water: () => sea, near() {}, lakes: made, dispose() { shape.dispose(); stuff.dispose(); } };
};
