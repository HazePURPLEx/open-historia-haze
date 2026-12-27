/*! Open Historia — two shapes for the weapon that breaks worlds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Trial looks, for the owner to choose from; not joined to the game. All are measured by the world they break: that is one in size. Each is made of heavy
// dark plate with thousands of blocks on it, so that its size can be seen, and none of them fires anything.
import * as THREE from "three";
import { ADDED, BOX, hull, lights, many, NOISE, plain, shared, workOf } from "../../../../src/Game/Space/works/real/kit.js";
import { sameDice } from "../../../../src/runtime/space/age/galaxyShape.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
// Plate that is lit from under by what it does (`heat`, from where the world is, `world`), and light of its own in cuts (`more`).
const made = (all, own, what) => { const m = hull(all, { grow: "0.", ...what, uniforms: own, more: `c = paint * (1. + (tone - .5) * .34 + (small - .5) * .22 * fine + (dust - .5) * .22) * (1. - .55 * shut); rough = clamp(how.x + (tone - .5) * .2, .15, 1.); ${what.more || ""} { vec3 to_ = world - p; float far_ = length(to_); own += c * vec3(1., .43, .14) * heat * max(0., dot(f, to_ / far_) + .15) * 3.2 / (.4 + far_ * far_); }` }); m.fragmentShader = `uniform float heat, ringing; uniform vec3 world; ${m.fragmentShader}`; return m; };
// A cut in the plate with fire under it, that runs along it while the thing works.
const hot = (all, own) => new THREE.ShaderMaterial({ uniforms: { ...all, ...own }, vertexShader: "varying vec3 o; void main() { o = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: `varying vec3 o; uniform float ringing, seconds; ${NOISE} void main() { float n = cloudy(o * 9. - vec3(0., seconds * .6, 0.), 3); gl_FragColor = vec4(mix(vec3(.9, .3, .07), vec3(1., .86, .6), smoothstep(.3, .75, n)) * (.12 + .95 * ringing), 1.); }` });
// A bar with cut corners along a path. `at(t)`: where; `side(t)`: which way its width lies; `wide(t)`, `deep(t)`: how large. Flat faces, sharp edges.
const sweep = (at, side, wide, deep, steps, cut = 0.22) => {
  const rings = [], ways = []; for (let n = 0; n <= steps; n += 1) { const t = n / steps, p = at(t), way = at(Math.min(1, t + 0.004)).sub(at(Math.max(0, t - 0.004))).normalize(), s = side(t).clone().addScaledVector(way, -side(t).dot(way)).normalize(), u = way.clone().cross(s), w = wide(t) / 2, d = deep(t) / 2, k = Math.min(w, d) * 2 * cut; ways.push([p, s, u, w, d]); rings.push([[w, d - k], [w - k, d], [-w + k, d], [-w, d - k], [-w, -d + k], [-w + k, -d], [w - k, -d], [w, -d + k]].map(([a, b]) => p.clone().addScaledVector(s, a).addScaledVector(u, b))); }
  const out = [], tri = (...all) => all.forEach((v) => out.push(v.x, v.y, v.z)); for (let n = 0; n < steps; n += 1) for (let k = 0; k < 8; k += 1) { const a = rings[n][k], b = rings[n][(k + 1) % 8], c = rings[n + 1][k], d = rings[n + 1][(k + 1) % 8]; tri(a, b, c, b, d, c); }
  for (const [ring, turn] of [[rings[0], 1], [rings[steps], 0]]) for (let k = 1; k < 7; k += 1) if (turn) tri(ring[0], ring[k + 1], ring[k]); else tri(ring[0], ring[k], ring[k + 1]);
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(out), 3)); g.computeVertexNormals(); return { shape: g, ways };
};
const turnOf = (x, y, z) => { const e = new THREE.Euler().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); return [e.x, e.y, e.z]; };
// Blocks, hatches and pipes on the faces of such a bar. `many_`: how many; `face`: 0 its broad sides, 1 its edges, 2 both.
const clutter = ({ ways }, dice, many_, size, out, only = null) => { for (let n = 0; n < many_; n += 1) { const at = dice() * (ways.length - 1), k = Math.floor(at), t = at - k, [p, s, u, w, d] = ways[k], q = ways[Math.min(ways.length - 1, k + 1)], little = Math.min(size, w * 0.45), broad = only === null ? dice() < w / (w + d) : only, one = dice() < 0.5 ? -1 : 1, here = p.clone().lerp(q[0], t), big = little * (0.35 + 1.9 * dice() ** 4), long = Math.min(0.17, big * (0.8 + 2.4 * dice())), high = big * (0.18 + 0.4 * dice()); if (broad) here.addScaledVector(u, one * (d + high * 0.3)).addScaledVector(s, (dice() * 2 - 1) * (w * 0.8 - big / 2)); else here.addScaledVector(s, one * (w + high * 0.3)).addScaledVector(u, (dice() * 2 - 1) * (d * 0.75 - big / 2)); out.push({ at: here.toArray(), turn: broad ? turnOf(s, u, s.clone().cross(u)) : turnOf(u, s, u.clone().cross(s)), size: [big, high, long] }); } };
// A spoonful of a dead star: black, with the light behind it bent into a thin ring, and a slow haze round it.
const heartOf = (all, own, r) => {
  const g = new THREE.Group(), black = plain(new THREE.SphereGeometry(r, 64, 48), new THREE.ShaderMaterial({ uniforms: all, vertexShader: "varying vec3 n, p; void main() { n = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }", fragmentShader: "varying vec3 n, p; uniform vec3 eye; void main() { float e = 1. - max(0., dot(normalize(n), normalize(eye - p))); gl_FragColor = vec4(vec3(.002) + vec3(1., .93, .82) * smoothstep(.72, 1., e), 1.); }" }));
  const halo = plain(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ ...ADDED, uniforms: { ...all, ...own }, vertexShader: `varying vec2 q; void main() { q = position.xy; vec4 w = modelViewMatrix * vec4(0., 0., 0., 1.); w.xy += q * ${(r * 5).toFixed(4)} * length(modelMatrix[0].xyz); gl_Position = projectionMatrix * w; }`, fragmentShader: `varying vec2 q; uniform float seconds, ringing; ${NOISE} void main() { float d = length(q) * 5., a = atan(q.y, q.x), n = cloudy(vec3(cos(a) * 2., sin(a) * 2., d * 1.4 - seconds * .35), 5); float ring = exp(-pow((d - 1.12) * 9., 2.)) * 1.7 + exp(-max(0., d - 1.) * 1.9) * (.18 + .75 * n * n) * step(1., d); gl_FragColor = vec4(mix(vec3(1., .72, .42), vec3(1., .95, .88), ring * .6) * ring * (.45 + .75 * ringing) * smoothstep(5., 2.6, d), 0.); }` })); g.add(black, halo); return g;
};
const bases = () => { const all = shared(), own = { heat: { value: 0 }, ringing: { value: 0 }, world: { value: V(0, 0, 0) } }; return { all, own }; };
const ended = (all, own, parts, moves = () => {}) => { const work = workOf(all, parts, { moves }), set = work.set; work.set = ({ rings = 0, hot = 0, ...more }) => { own.ringing.value = rings; own.heat.value = hot; set(more); }; return work; };
const IRON = { paint: [0.3, 0.31, 0.33], rough: 0.4, metal: 0.6, seams: 0.9 }, DARK = { paint: [0.13, 0.135, 0.145], rough: 0.46, metal: 0.6, seams: 0.8 }, STEEL = { paint: [0.2, 0.21, 0.23], rough: 0.3, metal: 0.8, seams: 0.7 }, WORN = { paint: [0.34, 0.27, 0.19], rough: 0.36, metal: 0.8, seams: 0.6 };

// --- The claw: three blades, each longer than the world is wide, and the dead star held between their roots. The world lies between the points, at 0; its root is up. --
export const createClaw = () => {
  const { all, own } = bases(), dice = sameDice(57), parts = [], small = [], big = [], lamps = [];
  const iron = made(all, own, { ...IRON, plates: 22, lamps: 2 }), dark = made(all, own, { ...DARK, plates: 40, lamps: 3 }), worn = made(all, own, { ...WORN, plates: 30, lamps: 1 }), glow = hot(all, own);
  for (let n = 0; n < 3; n += 1) {
    const a = (n / 3) * Math.PI * 2 + 0.5, out = V(Math.cos(a), 0, Math.sin(a)), side = V(-Math.sin(a), 0, Math.cos(a)), at = (t) => { const b = 0.16 + t * 2.0, r = 1.62 + 0.2 * Math.sin(t * Math.PI) - 0.42 * t ** 3; return out.clone().multiplyScalar(Math.sin(b) * r).add(V(0, Math.cos(b) * r + 0.42 * (1 - t) ** 2, 0)); };
    const WIDE = (t) => 0.012 + 0.6 * Math.sin(Math.min(1, t * 1.9 + 0.2) * Math.PI / 2) * (1 - t ** 1.7), blade = sweep(at, () => side, WIDE, (t) => 0.012 + 0.19 * (1 - t ** 1.7), 90, 0.42); parts.push(plain(blade.shape, iron)); clutter(blade, dice, 620, 0.03, small); clutter(blade, dice, 90, 0.075, big, true);
    // A spine down its back, and a cut of light down the side towards the world.
    const spine = sweep((t) => at(t * 0.86).add(at(t * 0.86).setY(at(t * 0.86).y * 0.9).normalize().multiplyScalar(0.1 * (1 - t * 0.6))), () => side, (t) => 0.1 * (1 - 0.75 * t), (t) => 0.13 * (1 - 0.7 * t), 50); parts.push(plain(spine.shape, worn)); clutter(spine, dice, 260, 0.02, small);
    const cut = sweep((t) => { const p = at(0.08 + 0.9 * t); return p.addScaledVector(p.clone().normalize(), -0.098 * (1 - (0.08 + 0.9 * t) ** 1.7) - 0.006); }, () => side, (t) => 0.05 * (1 - t) + 0.008, () => 0.02, 70); parts.push(plain(cut.shape, glow));
    for (let k = 1; k < 9; k += 1) for (const one of [-1, 1]) { const t = 0.12 + (k / 9) * 0.8; lamps.push({ at: at(t).addScaledVector(side, one * WIDE(t) * 0.51).toArray(), size: 0.03, tint: [1, 0.55, 0.38] }); }
    lamps.push({ at: at(1).toArray(), size: 0.1, tint: [1, 0.6, 0.36] });
    const brace = sweep((t) => out.clone().multiplyScalar(0.1 + 0.62 * t).add(V(0, 2.55 - 0.72 * t ** 1.5, 0)), () => side, () => 0.09, () => 0.07, 12); parts.push(plain(brace.shape, worn)); clutter(brace, dice, 80, 0.018, small);
  }
  // Its root: a stack of heavy hoops, and the engines behind.
  for (const [r, y, h] of [[0.4, 2.12, 0.09], [0.34, 2.3, 0.12], [0.24, 2.5, 0.14]]) { const g = new THREE.LatheGeometry([[r - 0.1, y - h / 2], [r, y - h / 2 + 0.02], [r + 0.02, y], [r, y + h / 2 - 0.02], [r - 0.1, y + h / 2], [r - 0.1, y - h / 2]].map(([x, z]) => new THREE.Vector2(x, z)), 120); parts.push(plain(g, dark)); for (let k = 0; k < 90; k += 1) { const a = dice() * 6.2832; small.push({ at: [Math.cos(a) * r, y + (dice() - 0.5) * h * 0.7, Math.sin(a) * r], turn: [0, -a, 0], size: [0.03 + 0.03 * dice(), 0.012 + 0.02 * dice(), 0.02 + 0.05 * dice()] }); } }
  const mast = sweep((t) => V(0, 2.4 + 0.85 * t, 0), () => V(1, 0, 0), (t) => 0.2 * (1 - 0.7 * t), (t) => 0.2 * (1 - 0.7 * t), 30, 0.3); parts.push(plain(mast.shape, iron)); clutter(mast, dice, 260, 0.024, small);
  const heart = heartOf(all, own, 0.13); heart.position.y = 1.86; parts.push(many(BOX(), dark, small), many(BOX(), iron, big), lights(all, lamps), heart);
  return ended(all, own, parts);
};

// --- The crown of spears: a heavy hoop round the world, twice as wide as it, and nine spears that slide in from it until their points are in the ground. ------------
export const createSpears = () => {
  const { all, own } = bases(), dice = sameDice(83), parts = [], small = [], big = [], lamps = [], N = 9, R = 2.15, Y = V(0, 1, 0), slides = [];
  const iron = made(all, own, { ...IRON, plates: 22, lamps: 2 }), dark = made(all, own, { ...DARK, plates: 40, lamps: 3 }), worn = made(all, own, { ...WORN, plates: 30, lamps: 1 }), steel = made(all, own, { ...STEEL, plates: 34, lamps: 1 }), glow = hot(all, own);
  const round = (r, y, a) => V(Math.cos(a) * r, y, Math.sin(a) * r);
  for (let n = 0; n < N; n += 1) {
    const a = (n / N) * Math.PI * 2 + 0.2, step = (Math.PI * 2) / N, out = round(1, 0, a), side = V(-Math.sin(a), 0, Math.cos(a));
    // The hoop, a length of it from one spear to the next: thick at the spears, thinner between.
    const arc = sweep((t) => round(R, 0, a + t * step), () => Y, (t) => 0.2 + 0.16 * Math.abs(t - 0.5) ** 1.5 * 2.8, (t) => 0.13 + 0.09 * Math.abs(t - 0.5) * 2, 36, 0.3); parts.push(plain(arc.shape, iron)); clutter(arc, dice, 420, 0.028, small); clutter(arc, dice, 36, 0.07, big, false);
    for (const up of [-1, 1]) { const rail = sweep((t) => round(R + 0.02, up * 0.17, a + (0.1 + t * 0.8) * step), () => Y, () => 0.05, () => 0.07, 24); parts.push(plain(rail.shape, worn)); } const seam = sweep((t) => round(R - 0.078 - 0.045 * Math.abs(t - 0.5) * 1.4, 0, a + (0.16 + t * 0.68) * step), () => Y, () => 0.028, () => 0.02, 24); parts.push(plain(seam.shape, glow));
    // The house a spear slides in, and its engine behind.
    const house = sweep((t) => out.clone().multiplyScalar(R + 0.62 - 0.98 * t), () => side, (t) => (t < 0.2 ? 0.2 : t < 0.78 ? 0.36 : 0.26), (t) => (t < 0.2 ? 0.24 : t < 0.78 ? 0.46 : 0.3), 50, 0.28); parts.push(plain(house.shape, dark)); clutter(house, dice, 420, 0.03, small); clutter(house, dice, 40, 0.07, big); lamps.push({ at: out.clone().multiplyScalar(R + 0.66).toArray(), size: 0.2, tint: [0.62, 0.8, 1] }, { at: out.clone().multiplyScalar(R + 0.1).add(V(0, 0.26, 0)).toArray(), size: 0.04, tint: [1, 0.55, 0.38] });
    // The spear: four-sided, long, with fire in its cuts; its point is at the ground when it is all the way in.
    const g = new THREE.Group(), own_ = [], thick = (t) => 0.004 + 0.17 * Math.min(1, (1 - t) / 0.62) ** 0.85, spear = sweep((t) => out.clone().multiplyScalar(R - 0.25 - (R - 0.25 - 0.97) * t), () => side, thick, thick, 60, 0.12); g.add(plain(spear.shape, steel)); clutter(spear, dice, 130, 0.016, own_); g.add(many(BOX(), dark, own_));
    for (const [w, u] of [[side, Y], [Y, side]]) for (const one of [-1, 1]) { const cut = sweep((t) => { const k = 0.08 + 0.84 * t; return out.clone().multiplyScalar(R - 0.25 - (R - 0.25 - 0.97) * k).addScaledVector(u, one * thick(k) * 0.5); }, () => w, (t) => 0.026 * (1 - t) + 0.004, () => 0.008, 20); g.add(plain(cut.shape, glow)); }
    g.add(lights(all, [{ at: out.clone().multiplyScalar(0.985).toArray(), size: 0.26, tint: [1, 0.62, 0.34] }])); parts.push(g); slides.push([g, out]);
  }
  parts.push(many(BOX(), dark, small), many(BOX(), iron, big), lights(all, lamps));
  // (`ringing` drives them in: at 0 the points stand clear of the world, at 1 they are in it.)
  return ended(all, own, parts, () => { for (const [g, out] of slides) g.position.copy(out).multiplyScalar(0.5 * (1 - own.ringing.value)); });
};
