/*! Open Historia — the land round a city one walks out of on the moon of sulphur © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same lakes of lava, black flows and mountains as where a ship lands (open/sulphur.js), laid into the land walk/scene.js makes. Its points lie some metres apart, too far for
// the walls of a lake, so round each lake near by goes a ring of ground of its own, fine enough and laid along its rim. With the same things to ask it as springLand.js.
import { BufferAttribute, BufferGeometry, Group, Mesh } from "three";
import { step } from "../ground/land.js";
import { changed } from "../open/changed.js";
import { ripple } from "../open/height.js";
import { ownGround, ownLines } from "../open/ownGround.js";
import { createSulphur, rimOf } from "../open/sulphur.js";
import { groundStuff, lookOf } from "./groundLook.js";

/** Where on the globe of that moon this land lies: near a pole of it, so that it is as good as level. Any place would do, as long as it stays the same; here a lake lies some hundred metres from the houses. */
const RADIUS = 2229850, FROM = Object.freeze([292, -2009]);
/** Lakes how far off have such a ring; from how far outside the rim it runs into the coarse land, where it is in it, and where it ends; how far apart its points lie. All in metres. */
const RINGED = 2000, RUNS = 60, IN = 85, ENDS = 120, FINE = 4, DENSE = 48;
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
  // --- The rings round the lakes
  // (`from`: how far outside a lake's rim a place lies, on the whole.)
  const lakes = made.round(FROM[0], RADIUS, FROM[1], RINGED).map((one) => ({ one, x: one.x - FROM[0], z: one.z - FROM[1] }));
  const from = ({ one, x: x0, z: z0 }, x, z) => { const p_ = ((x - x0) * one.ax + (z - z0) * one.az) * one.long, q = (x - x0) * one.bx + (z - z0) * one.bz; return Math.hypot(p_, q) - rimOf(one, Math.atan2(q, p_)); };
  const fine = (x, z, off) => { const its = at(x, z, FINE), k = step(RUNS, IN, off); if (k > 0) its.high += (stands(x, z) - its.high) * k; return its; }, rings = [];
  for (const lake of lakes) {
    const { one, x: x0, z: z0 } = lake, round = Math.ceil((2 * Math.PI * one.size) / FINE), offs = (rim) => { const deep = Math.min(115, rim * 0.8), all_ = [-rim, -rim * 0.9, -(rim + deep) / 2]; for (let n = 0; n <= DENSE; n += 1) all_.push(-deep + ((45 + deep) * n) / DENSE); for (let off = 57; off <= ENDS + 1; off += 9) all_.push(off); return all_; }, many = offs(1000).length;
    const ring = new BufferGeometry(), P = new BufferAttribute(new Float32Array(round * many * 3), 3), B = new BufferAttribute(new Float32Array(round * many * 2), 2), index = [];
    for (let i = 0, n = 0; i < round; i += 1) { const w = (i / round) * 2 * Math.PI, rim = rimOf(one, w); for (const off of offs(rim)) { const p_ = (Math.cos(w) * (rim + off)) / one.long, q = Math.sin(w) * (rim + off), x = x0 + one.ax * p_ + one.bx * q, z = z0 + one.az * p_ + one.bz * q, its = fine(x, z, off); P.setXYZ(n, x, its.high + (off > IN ? 0.03 : 0), z); B.setXY(n, its.off, its.flow); n += 1; } }
    // (Which way round its triangles go depends on how its two ways along the ground lie.)
    const turned = one.az * one.bx - one.ax * one.bz > 0; for (let i = 0; i < round; i += 1) for (let j = 0; j < many - 1; j += 1) { const a = i * many + j, b = ((i + 1) % round) * many + j; if (turned) index.push(a, a + 1, b, b, a + 1, b + 1); else index.push(a, b, a + 1, b, b + 1, a + 1); }
    ring.setAttribute("position", P); ring.setAttribute("broad", B); ring.setIndex(index); ring.computeVertexNormals(); rings.push(ring);
  }
  { const ringed = new Uint8Array(size); for (let n = 0; n < size; n += 1) ringed[n] = lakes.some((lake) => from(lake, p.getX(n), p.getZ(n)) < IN) ? 1 : 0; const was = shape.index.array, left = []; for (let n = 0; n < was.length; n += 3) if (!ringed[was[n]] && !ringed[was[n + 1]] && !ringed[was[n + 2]]) left.push(was[n], was[n + 1], was[n + 2]); shape.setIndex(left); }
  const walked = (x, z) => { for (const lake of lakes) { const off = from(lake, x, z); if (off < IN) return fine(x, z, off).high; } return stands(x, z); };
  const group = new Group(), stuff = stuffOf(all, lookOf(soil, bars, sea, highOf), ownGround(theme)); for (const one of [shape, ...rings]) { const mesh = new Mesh(one, stuff); mesh.receiveShadow = true; group.add(mesh); }
  return { group, at: walked, water: () => sea, near() {}, lakes: made, dispose() { for (const one of [shape, ...rings, stuff]) one.dispose(); } };
};
