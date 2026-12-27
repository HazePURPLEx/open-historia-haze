/*! Open Historia — the ship whose laser breaks worlds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A trial look, not joined to the game. The ship lies along y, between 1.85 and 6.2, its bow down, and its laser goes from the split in the bow to the ground.
import * as THREE from "three";
import { ADDED, BOX, lights, many, NOISE, plain } from "../../../../src/Game/Space/works/real/kit.js";
import { sameDice } from "../../../../src/runtime/space/age/galaxyShape.js";
import { bases, clutter, ended, hot, made, sweep } from "./parts.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z), X = V(1, 0, 0), Y = V(0, 1, 0), BLUE = [0.45, 0.72, 1];
const PALE = { paint: [0.46, 0.48, 0.51], rough: 0.36, metal: 0.5, seams: 0.75 }, BLACK = { paint: [0.1, 0.106, 0.118], rough: 0.4, metal: 0.65, seams: 0.8 }, STEEL = { paint: [0.27, 0.285, 0.31], rough: 0.3, metal: 0.8, seams: 0.7 };
const turned = (list, x, z) => { const g = new THREE.LatheGeometry(list.map(([r, y]) => new THREE.Vector2(r, y)), 48); g.translate(x, 0, z); return g; };
// Light from y = `from` down to y = `to`, `wide` at the start and `end` at the world: a white heart in a coloured haze, always turned to the one who looks.
const ray = (all, own, from, to, wide, end, tint) => plain(new THREE.PlaneGeometry(2, 1, 1, 60), new THREE.ShaderMaterial({ ...ADDED, side: THREE.DoubleSide, uniforms: { ...all, ...own }, vertexShader: `uniform vec3 eye; varying vec2 q; varying float y_; void main() { float t = .5 - position.y; y_ = mix(${from.toFixed(3)}, ${to.toFixed(3)}, t); vec4 w = modelMatrix * vec4(0., y_, 0., 1.); vec3 way = normalize(mat3(modelMatrix) * vec3(0., 1., 0.)), side = normalize(cross(way, eye - w.xyz)); q = vec2(position.x, t); w.xyz += side * position.x * mix(${wide.toFixed(3)}, ${end.toFixed(3)}, t) * 4. * length(modelMatrix[0].xyz); gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `varying vec2 q; varying float y_; uniform float seconds, ringing; ${NOISE} void main() { float d = abs(q.x) * 4., n = cloudy(vec3(q.x * 3., y_ * 2.5 + seconds * 5., seconds), 3); float heart = smoothstep(.75, .3, d), haze = exp(-d * .95) * (.45 + .6 * n) * smoothstep(4., 2., d); gl_FragColor = vec4((vec3(1., .97, .92) * heart * 1.2 + vec3(${tint.join(",")}) * haze * 2.2) * ringing, 0.); }` }));

// `reach`: how far it is from the bow to the ground, in the ship's own lengths (the ship is about four long).
export const createLaserShip = ({ reach = 13 } = {}) => {
  const { all, own } = bases(), dice = sameDice(23), parts = [], dark = [], light = [], lamps = [], firing = [{ at: [0, 2.85 - reach, 0], size: 7, tint: [1, 0.66, 0.4] }, { at: [0, 2.8, 0], size: 0.95, tint: BLUE }];
  const pale = made(all, own, { ...PALE, plates: 11, lamps: 0.6 }), fine = made(all, own, { ...PALE, plates: 24, lamps: 0.6 }), black = made(all, own, { ...BLACK, plates: 34, lamps: 3 }), steel = made(all, own, { ...STEEL, plates: 30, lamps: 0 }), fire = hot(all, own);
  for (const one of [-1, 1]) {
    // One half of the bow and hull: a blade that thickens towards the stern. A line of light down its side.
    const wide = (t) => 0.02 + 0.33 * Math.min(1, t * 1.35) ** 0.85, high = (t) => 0.03 + 0.34 * Math.sin(Math.min(1, t * 1.15) * 1.57) * (1 - 0.2 * t), mid = (t) => 0.1 + 0.1 * Math.min(1, t * 2) + wide(t) * 0.5;
    const half = sweep((t) => V(one * mid(t), 1.85 + 3.95 * t, 0), () => X, wide, high, 100, 0.36); parts.push(plain(half.shape, pale)); clutter(half, dice, 300, 0.02, light);
    const line = sweep((t) => { const k = 0.12 + 0.62 * t; return V(one * (mid(k) + wide(k) * 0.5), 1.85 + 3.95 * k, 0); }, () => X, () => 0.012, (t) => 0.012 + 0.018 * t, 50); parts.push(plain(line.shape, fire));
    const rail = sweep((t) => V(one * (mid(t * 0.5) - wide(t * 0.5) * 0.5), 1.95 + 1.9 * t, 0), () => X, () => 0.03, (t) => 0.03 + 0.1 * t, 40); parts.push(plain(rail.shape, steel));
    // The wing: thin, with straight edges, its front swept back from the middle of the hull; raised plates on it, a line of light, and an upright one at its end.
    const flat = (list, z, deep, edge, of) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(list.map(([x, y]) => new THREE.Vector2(one * x, y))), { depth: deep, bevelEnabled: true, bevelSize: edge, bevelThickness: edge * 0.45, bevelSegments: 1 }); g.translate(0, 0, z - deep / 2); parts.push(plain(g, of)); };
    flat([[0.3, 3.55], [0.75, 4.35], [1.85, 5.72], [1.85, 6.02], [0.95, 5.72], [0.3, 5.85]], 0, 0.02, 0.05, pale); flat([[0.55, 4.35], [1.0, 4.98], [1.0, 5.2], [0.55, 4.95]], 0, 0.085, 0.012, steel); flat([[0.55, 5.05], [1.0, 5.3], [1.0, 5.5], [0.55, 5.6]], 0, 0.085, 0.012, fine); flat([[1.08, 5.08], [1.62, 5.74], [1.62, 5.78], [1.08, 5.52]], 0, 0.08, 0.01, fine);
    const edge = sweep((t) => V(one * (1.04 - 0.02 * t), 5.05 + 0.48 * t, 0.055), () => X, () => 0.014, () => 0.012, 6); parts.push(plain(edge.shape, fire));
    const tip = new THREE.ExtrudeGeometry(new THREE.Shape([[5.45, 0], [5.95, 0.42], [6.2, 0.42], [6.1, 0], [6.16, -0.24], [5.96, -0.24]].map(([y, z]) => new THREE.Vector2(y, z))), { depth: 0.02, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.012, bevelSegments: 1 }); tip.applyMatrix4(new THREE.Matrix4().makeBasis(Y, V(0, 0, 1), X)); tip.translate(one * 1.88 - 0.01, 0, 0); parts.push(plain(tip, steel)); lamps.push({ at: [one * 1.89, 6.22, 0.42], size: 0.1, tint: [1, 0.35, 0.25] });
    for (const z of [-0.17, 0.17]) {
      const x = one * 0.36; parts.push(plain(turned([[0.02, 4.75], [0.07, 4.8], [0.12, 5.0], [0.145, 5.3], [0.145, 5.8], [0.13, 5.86]], x, z), fine), plain(turned([[0.115, 5.82], [0.13, 5.9], [0.165, 6.12], [0.15, 6.14], [0.1, 5.9], [0.02, 5.86]], x, z), steel));
      for (let n = 0; n < 5; n += 1) parts.push(plain(turned([[0.14, 5.2 + n * 0.13], [0.158, 5.21 + n * 0.13], [0.158, 5.25 + n * 0.13], [0.14, 5.26 + n * 0.13]], x, z), black)); lamps.push({ at: [x, 6.08, z], size: 0.5, tint: BLUE });
    }
  }
  // Between the halves: the works of the laser, dark and crowded, in rings; and the bridge on top.
  const keel = sweep((t) => V(0, 2.85 + 3.0 * t, 0), () => X, () => 0.3, (t) => 0.1 + 0.3 * Math.sin(Math.min(1, t * 1.3) * 1.57), 60, 0.3); parts.push(plain(keel.shape, black)); clutter(keel, dice, 1100, 0.026, dark);
  for (let n = 0; n < 6; n += 1) { const g = new THREE.TorusGeometry(0.1 + 0.012 * n, 0.018, 8, 48); g.rotateX(Math.PI / 2); g.translate(0, 2.5 + 0.09 * n, 0); parts.push(plain(g, n % 2 ? steel : fire)); }
  const spine = sweep((t) => V(0, 3.7 + 2.1 * t, 0.14 + 0.1 * Math.min(1, t * 1.6)), () => X, (t) => 0.06 + 0.14 * Math.min(1, t * 1.6), () => 0.12, 40, 0.4); parts.push(plain(spine.shape, fine)); clutter(spine, dice, 240, 0.02, light);
  const bridge = sweep((t) => V(0, 5.0 + 0.55 * t, 0.36), () => X, (t) => 0.09 + 0.12 * t, (t) => 0.04 + 0.16 * Math.min(1, t * 1.5), 24, 0.4); parts.push(plain(bridge.shape, fine)); for (let n = 0; n < 9; n += 1) lamps.push({ at: [(n - 4) * 0.018, 5.16, 0.425], size: 0.02, tint: [1, 0.8, 0.55] });
  parts.push(many(BOX(), black, dark), many(BOX(), fine, light), lights(all, lamps), lights({ ...all, much: own.ringing }, firing), ray(all, own, 2.8, 2.8 - reach, 0.16, 0.4, [0.16, 0.48, 1])); return ended(all, own, parts);
};
