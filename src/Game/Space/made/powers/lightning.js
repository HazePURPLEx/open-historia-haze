/*! Open Historia — the Fate Engine's powers: lightning from one place to another © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A bolt is a broken line with forks, worked out anew some times a second, as real lightning strikes again along nearly the same way. All of them are one draw. In whatever lengths its caller has: between ships as between people.
// `calm` (Reduce motion): each keeps one shape and only fades. How much harm it does is its caller's.
import * as THREE from "three";
import { ADDED } from "../../works/real/kit.js";
import { listOf } from "../../fly/battle/listOf.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), BLUE = [0.5, 0.74, 1], AGAIN = 0.07;
/** The corners of a broken line from `a` to `b`, `deep` times halved: each new corner is thrown aside by `off` of its piece's length. Pure but for `dice`. */
export const broken = (a, b, { deep = 5, off = 0.13, dice = Math.random } = {}) => {
  let line = [a.clone(), b.clone()]; for (let n = 0; n < deep; n += 1) { const next = [line[0]]; for (let k = 1; k < line.length; k += 1) { const from = line[k - 1], to = line[k], long = from.distanceTo(to), side = V(dice() - 0.5, dice() - 0.5, dice() - 0.5), way = to.clone().sub(from); if (long > 1e-6) side.addScaledVector(way, -side.dot(way) / (long * long)); next.push(from.clone().add(to).multiplyScalar(0.5).addScaledVector(side, 2 * off * long), to); } line = next; } return line;
};
export const createLightning = (all, { most = 6000, calm = false } = {}) => {
  const m = new THREE.ShaderMaterial({ ...ADDED, side: THREE.DoubleSide, uniforms: all,
    vertexShader: "attribute vec4 from_, to_, hue; varying vec2 q; varying vec4 c; varying float thin; void main() { vec3 a = (viewMatrix * vec4(from_.xyz, 1.)).xyz, b = (viewMatrix * vec4(to_.xyz, 1.)).xyz; if (a.z > -.2 && b.z < -.2) a = mix(b, a, (b.z + .2) / (b.z - a.z)); else if (b.z > -.2 && a.z < -.2) b = mix(a, b, (a.z + .2) / (a.z - b.z)); float up = position.y * .5 + .5; vec3 w = mix(a, b, up), side = normalize(cross(b - a, w) + vec3(1e-6)); float least = .007 * -w.z, wide = clamp(from_.w, least, .02 * -w.z); thin = clamp(from_.w / least, .35, 1.); w += side * position.x * wide + normalize(b - a) * position.y * wide * .03; q = vec2(position.x, up); c = vec4(hue.rgb, to_.w); gl_Position = projectionMatrix * vec4(w, 1.); }",
    fragmentShader: "precision highp float; varying vec2 q; varying vec4 c; varying float thin; void main() { float d = abs(q.x), heart = exp(-d * d * 420.), glow = exp(-d * 5.) * .34 * smoothstep(1., .7, d); gl_FragColor = vec4((vec3(1.) * heart * 1.9 + c.rgb * (heart + glow)) * c.a * thin, 0.); }" });
  const list = listOf(new THREE.PlaneGeometry(2, 2), m, { from_: 4, to_: 4, hue: 4 }, most); list.mesh.renderOrder = 9; let bolts = [];
  const shape = (one) => { if (one.starts) one.a.copy(one.starts()); const far = one.a.distanceTo(one.b), deep = Math.max(3, Math.min(7, Math.round(Math.log2(far * 2.4 + 6)))), main = broken(one.a, one.b, { deep, off: one.off }); one.lines = [{ line: main, much: 1 }]; for (let n = 0; n < one.forks; n += 1) { const from = Math.floor((0.1 + 0.7 * Math.random()) * (main.length - 1)), long = far * (0.1 + 0.16 * Math.random()), way = one.b.clone().sub(one.a).normalize().add(V(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(1.9)).normalize(); one.lines.push({ line: broken(main[from], main[from].clone().addScaledVector(way, long), { deep: Math.max(2, deep - 2) }), much: 0.45 }); } };
  return {
    mesh: list.mesh, clear: () => { bolts = []; },
    /** `wide`: how wide with its glow; `late`: so many seconds from now; `lives`: how long it stands; `forks`: how many branches; `off`: how far it strays, as a part of its length; `starts()`: where it begins now, if that moves, like a hand. */
    strike: (a, b, { wide = 1, late = 0, lives = 0.7, forks = 4, tint = BLUE, off = 0.13, starts = null } = {}) => { if (bolts.length < 90) bolts.push({ a: a.clone(), b: b.clone(), wide, age: -late, lives, forks, tint, off, starts, again: 0, lines: null }); },
    draw: (dt) => {
      list.begin(); bolts = bolts.filter((one) => (one.age += dt) < one.lives);
      for (const one of bolts) { if (one.age < 0) continue; one.again -= dt; if (!one.lines || (!calm && one.again <= 0)) { one.again = AGAIN; shape(one); } const left = (1 - one.age / one.lives) ** 0.8; for (const { line, much } of one.lines) for (let n = 1; n < line.length; n += 1) { const ends = much < 1 ? 1 - (n / line.length) * 0.8 : 1; list.add([line[n - 1].x, line[n - 1].y, line[n - 1].z, one.wide * (0.5 + 0.5 * much)], [line[n].x, line[n].y, line[n].z, left * much * ends], [...one.tint, 0]); } }
      list.end();
    },
    dispose: list.dispose,
  };
};
