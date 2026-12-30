/*! Open Historia — what the weapons fitted beside a ship's own gun look like © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Draws what stands in an arsenal's `things` (fire.js) and tells of its events: { kind: "arms", what }. The lights, bursts, rings, flames and hulls are those of whoever draws the rest (battle/scene.js); here are only the shapes
// of what is fired, and three things nothing else has: a line with a coil round it (the rail gun), lightning, and a hole with its ring of fire.
import * as THREE from "three";
import { ADDED, LOOPED, NOISE, OVER } from "../../works/real/kit.js";
import { box, hullOf, tube } from "../shapes.js";
import { chosen, frontOf } from "./fire.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), ICE = [0.5, 0.78, 1], HOT = [1, 0.62, 0.28], AMBER = [1, 0.72, 0.34], ARC = [0.55, 0.85, 1], RED = [1, 0.14, 0.05];

// --- The shapes, made as the ships are (battle/models.js `bake`), so that the same light, shade and dirt lie on them.
const MINE = (the) => {
  const ball = new THREE.IcosahedronGeometry(0.62, 2); the.add(ball, "slate"); the.studs(ball, 90, 0.07, () => true, "ribs");
  for (const turn of [[0, 0, 0], [Math.PI / 2, 0, 0], [0, 0, Math.PI / 2]]) { const ring = new THREE.TorusGeometry(0.66, 0.055, 8, 26); ring.rotateX(turn[0]); ring.rotateY(turn[2]); the.add(ring, "burnt"); }
  const rows = []; for (const [x, y, z] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], ...[1, -1].flatMap((a) => [1, -1].flatMap((b) => [1, -1].map((c) => [a * 0.577, b * 0.577, c * 0.577])))]) rows.push({ at: [x * 0.55, y * 0.55, z * 0.55], to: [x * 1.12, y * 1.12, z * 1.12], thick: 0.085 }, { at: [x * 1.06, y * 1.06, z * 1.06], to: [x * 1.2, y * 1.2, z * 1.2], thick: 0.15 }); the.beams(rows, "steel");
};
const TORPEDO = (the) => {
  the.add(tube(0, 0, -1.7, 1.5, 0.36, 0.36, 22), "deck"); the.add(hullOf([{ z: -2.35, w: 0.06, top: 0.06, flat: 0.6, side: 0.03 }, { z: -2.15, w: 0.24, top: 0.24, flat: 0.55, side: 0.1 }, { z: -1.7, w: 0.37, top: 0.37, flat: 0.45, side: 0.16 }]), "orange");
  for (const z of [-1.62, -0.55, 0.75, 1.42]) the.add(tube(0, 0, z - 0.05, z + 0.05, 0.4, 0.4, 22), "ribs"); the.add(tube(0, 0, -1.35, -1.15, 0.372, 0.372, 22), "side"); the.add(box(0, 0.37, 0.1, 0.18, 0.1, 0.9), "dark"); the.add(box(0, -0.37, 0.1, 0.18, 0.1, 0.9), "dark");
  for (let n = 0; n < 4; n += 1) { const t = (n * Math.PI) / 2 + Math.PI / 4, fin = box(0, 0.6, 1.25, 0.05, 0.5, 0.62); fin.rotateZ(t); the.add(fin, "night"); } the.engine(0, 0, 1.5, 0.3, 1.1, HOT);
};
const DART = (the) => { the.add(tube(0, 0, -0.5, 0.45, 0.085, 0.085, 10), "missile"); the.add(tube(0, 0, -0.78, -0.5, 0.085, 0.012, 10), "orange"); for (let n = 0; n < 4; n += 1) { const fin = box(0, 0.15, 0.34, 0.02, 0.16, 0.2); fin.rotateZ((n * Math.PI) / 2); the.add(fin, "dark"); } };
/** For createHulls: what each is made from, and how many of it there can be. */
export const SHAPES = Object.freeze({ mine: { make: MINE }, torpedo: { make: TORPEDO }, dart: { make: DART } });
export const ROOMS = Object.freeze({ mine: 12, torpedo: 4, dart: 32 });

// --- Lines: a rail gun's (`kind` 0) and lightning (1), each always turned to whoever looks, and never thinner than can be seen.
const createLines = (all, most = 48) => {
  const flat = new THREE.PlaneGeometry(2, 2, 1, 1), g = new THREE.InstancedBufferGeometry(); g.index = flat.index; g.setAttribute("position", flat.attributes.position); const put = (name) => { const one = new THREE.InstancedBufferAttribute(new Float32Array(most * 4), 4); one.setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, one); return one; }, from = put("from_"), to = put("to_"), hue = put("hue"), how = put("how"); let used = 0;
  const m = new THREE.ShaderMaterial({ ...ADDED, side: THREE.DoubleSide, uniforms: all,
    vertexShader: "attribute vec4 from_, to_, hue, how; varying vec2 q; varying vec4 c, h; varying float path; void main() { q = vec2(position.x, position.y * .5 + .5); c = hue; h = how; path = distance(from_.xyz, to_.xyz); vec3 a = (viewMatrix * vec4(from_.xyz, 1.)).xyz, b = (viewMatrix * vec4(to_.xyz, 1.)).xyz; if (a.z > -.2 && b.z < -.2) a = mix(b, a, (b.z + .2) / (b.z - a.z)); else if (b.z > -.2 && a.z < -.2) b = mix(a, b, (a.z + .2) / (a.z - b.z)); vec3 w = mix(a, b, q.y); w += normalize(cross(b - a, w)) * position.x * (from_.w + .003 * -w.z); gl_Position = projectionMatrix * vec4(w, 1.); }",
    fragmentShader: `precision highp float; varying vec2 q; varying vec4 c, h; varying float path; uniform float seconds; ${NOISE}
      void main() { float x = q.x, along = q.y * path, age = h.x, a; vec3 tint = c.rgb;
        if (h.z < .5) { float left = 1. - age, turn = along * .42 - age * 5., wide = .16 + .66 * pow(age, .55), clear = 1. - smoothstep(.5, 2.4, fwidth(turn)), dust = cloudy(vec3(along * .11, x * 1.6, h.y + age * 1.4), 4);
          float heart = exp(-x * x * (900. - 780. * age)) * pow(left, 1.4) * 2.6, coil = 0.; for (float n = 0.; n < 2.; n++) { float t = turn + n * 3.1416, d = x - sin(t) * wide; coil += exp(-d * d * (260. - 190. * age)) * (.45 + .55 * cos(t)) ; }
          float haze = exp(-x * x * (14. - 9. * age)) * smoothstep(.34, .8, dust) * .55; a = heart + (coil * clear * .9 + haze) * pow(left, 1.7); a *= smoothstep(1., .75, abs(x)) * smoothstep(0., .004, q.y) * smoothstep(1., .6, q.y); tint = mix(tint, vec3(.95, .98, 1.), clamp(heart * .6, 0., 1.)); }
        else { float beat = floor(seconds * 24.) * 3.7 + h.y, still = 4. * q.y * (1. - q.y); a = 0.; for (float n = 0.; n < 3.; n++) { float bend = (cloudy(vec3(along * .16, beat + n * 9., n), 4) - .5) * 1.7 + (wave(vec3(along * .9, beat, n * 5.)) - .5) * .3, d = x - bend * still * (.6 + n * .5); a += (exp(-d * d * 1400.) * 1.7 + exp(-abs(d) * 9.) * .22) * (n < .5 ? 1. : .42 * step(.42, wave(vec3(along * .08, beat, n)))); } a *= pow(1. - age, .8) * (.7 + .3 * dice(vec3(beat, 1., 2.))) * smoothstep(1., .8, abs(x)); tint = mix(tint, vec3(1.), clamp(a - .6, 0., .8)); }
        gl_FragColor = vec4(tint * a * c.a, 0.); }` }), mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 9; g.instanceCount = 0;
  return { mesh, begin: () => { used = 0; }, add: (a, b, wide, tint, bright, kind, age, seed) => { if (used >= most) return; from.setXYZW(used, a.x, a.y, a.z, wide); to.setXYZW(used, b.x, b.y, b.z, 0); hue.setXYZW(used, ...tint, bright); how.setXYZW(used, age, seed, kind, 0); used += 1; }, end: () => { g.instanceCount = used; for (const one of [from, to, hue, how]) { one.clearUpdateRanges(); one.addUpdateRange(0, used * 4); one.needsUpdate = true; } }, dispose: () => { g.dispose(); flat.dispose(); m.dispose(); } };
};

// --- A ball of lightning (`kind` 0), and a hole that light itself falls into, with what it has torn off going round it in a glowing ring (1): the line of sight is bent on its way past, so the ring's far side stands up over it.
const createBalls = (all, most = 6) => {
  const flat = new THREE.PlaneGeometry(2, 2), g = new THREE.InstancedBufferGeometry(); g.index = flat.index; g.setAttribute("position", flat.attributes.position); const put = (name) => { const one = new THREE.InstancedBufferAttribute(new Float32Array(most * 4), 4); one.setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, one); return one; }, spot = put("spot"), axis = put("axis"), how = put("how"); let used = 0;
  const m = new THREE.ShaderMaterial({ ...OVER, depthWrite: false, uniforms: { ...all, still: { value: 0 } },
    vertexShader: "attribute vec4 spot, axis, how; varying vec3 p, c; varying vec4 n, h; varying vec2 q; void main() { q = position.xy; c = spot.xyz; n = vec4(axis.xyz, spot.w); h = how; vec4 w = viewMatrix * vec4(c, 1.); w.xy += position.xy * spot.w; p = (inverse(viewMatrix) * w).xyz; gl_Position = projectionMatrix * w; }",
    fragmentShader: `precision highp float; varying vec3 p, c; varying vec4 n, h; varying vec2 q; uniform vec3 eye; uniform float seconds; ${LOOPED}
      void main() { float d = length(q); if (d > 1.) discard; float r = n.w, age = h.y, much = h.z;
        if (h.x < .5) { float t = seconds * 3.4 + age, ang = atan(q.y, q.x), arcs = 0.; for (int k = 0; k < 3 + still; k++) { float s = float(k) * 7.3, bend = cloudy(vec3(q * 3.2 + s, t + s), 3); arcs += exp(-abs(fract(bend * 3. + ang * .3183 * float(k + 1)) - .5) * 26.) * smoothstep(.95, .25, d) * .7; } float shell = exp(-pow((d - .42 + .07 * wave(vec3(q * 5., t * 2.))) * 15., 2.)), heart = exp(-d * d * 26.); vec3 v = vec3(.45, .8, 1.) * (arcs + shell * .8 + exp(-d * 4.6) * .7) + vec3(1.) * heart * 1.5; gl_FragColor = vec4(v * much * smoothstep(1., .7, d), 0.); return; }
        // (In lengths of the hole itself, whose edge is at 1.)
        float unit = r / 9.; vec3 at = (eye - c) / unit, way = normalize(p - eye), up = normalize(n.xyz); float toMiddle = -dot(at, way); at += way * max(0., toMiddle - 10.); vec3 sum = vec3(0.); float hid = 0., spin = seconds * 5.; bool fell = false; vec3 cross_ = cross(at, way); float h2 = dot(cross_, cross_);
        for (int k = 0; k < 64 + still; k++) { float far = length(at); if (far < 1.) { fell = true; break; } if (far > 13. && dot(at, way) > 0.) break; float stepped = clamp(far * .16, .06, .8); vec3 next = at + way * stepped; way = normalize(way - 1.5 * h2 * at / pow(far, 5.) * stepped); float s0 = dot(at, up), s1 = dot(next, up);
          if (s0 * s1 < 0.) { vec3 hit = mix(at, next, s0 / (s0 - s1)); float a = length(hit); if (a > 1.7 && a < 6.6) { vec3 east = normalize(cross(up, vec3(.31, .2, .93))), north = cross(up, east); float t = atan(dot(hit, north), dot(hit, east)), swirl = t - spin / pow(a, 1.5) + 2.6 * log(a); float w = cloudy(vec3(cos(swirl) * a * 1.1, sin(swirl) * a * 1.1, a * 1.6), 5), band_ = smoothstep(1.7, 2.1, a) * smoothstep(6.6, 3., a), side = 1. + .62 * dot(normalize(cross(up, hit)), -normalize(at - next)); vec3 f = mix(vec3(1.25, .36, .07), vec3(1.3, 1.12, .92), smoothstep(4.6, 1.9, a)) * band_ * smoothstep(.28, .8, w) * pow(side, 2.4) * 2.1; sum += f * (1. - hid); hid = 1. - (1. - hid) * (1. - .75 * band_ * smoothstep(.3, .7, w)); } }
          at = next; }
        float dark = fell ? 1. : 0., b = sqrt(h2), rim = exp(-pow((b - 2.62) * 5., 2.)) * (fell ? 0. : 1.); sum += vec3(1., .86, .7) * rim * 1.1; dark = max(dark, exp(-max(0., b - 2.6) * .9) * .55); float edge = smoothstep(1., .72, d); gl_FragColor = vec4((1. - exp(-sum * 1.25)) * much * edge, max(dark, hid) * much * edge); }` }), mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 7; g.instanceCount = 0;
  return { mesh, begin: () => { used = 0; }, add: (at, r, kind, age, much, way = null) => { if (used >= most) return; spot.setXYZW(used, at.x, at.y, at.z, r); axis.setXYZW(used, way?.x || 0, way?.y ?? 1, way?.z || 0, 0); how.setXYZW(used, kind, age, much, 0); used += 1; }, end: () => { g.instanceCount = used; for (const one of [spot, axis, how]) { one.clearUpdateRanges(); one.addUpdateRange(0, used * 4); one.needsUpdate = true; } }, dispose: () => { g.dispose(); flat.dispose(); m.dispose(); } };
};

/**
 * `with_`: what whoever draws the rest lends: { all (what every shader of its shares), sparks, bursts, rings, flames, hulls, light(at, strong, lives, tint), jolt(at, much), spray(at, many, quick, tint, how), far(at) (1 close by, more the further off) }.
 * `heard(event)`: something happened. `draw(dt, { arsenal, ship, muzzle, still(one), foes })`: one picture, between begin and end of the lists it was lent.
 */
export const createArmsLook = ({ all, sparks, bursts, rings, flames, hulls, light, jolt, spray, far }) => {
  const lines = createLines(all), balls = createBalls(all), group = new THREE.Group(); group.add(lines.mesh, balls.mesh); let kept = [], seconds = 0;
  const dice = Math.random, any = () => V(dice() - 0.5, dice() - 0.5, dice() - 0.5).normalize(), m = new THREE.Matrix4(), turn = new THREE.Quaternion(), one1 = V(1, 1, 1), spot = V(), way = V(), AHEAD = V(0, 0, -1);
  const line = (from, to, wide, tint, bright, kind, lives) => { if (kept.length > 40) kept.shift(); kept.push({ from: from.clone(), to: to.clone(), wide, tint, bright, kind, lives, age: 0, seed: dice() * 90 }); };
  const flash = (at, size, lives, tint, way_ = null) => sparks.add({ at: at.clone(), way: way_ && way_.clone(), lives, size: size * far(at) ** 0.6, tint });
  const HEARD = {
    rail: ({ at, to, way: along, hits, much, ship }) => {
      line(at, to, 1.5, ICE, 1.5 * much, 0, 1.7); flash(at, 1.5, 0.14, ICE, ship?.way); light(at, 6 * much, 0.25, ICE); jolt(at, 1.1 * much); spray(at, 26, 30, ICE, { way: along.clone().multiplyScalar(40).add(ship?.way || V()), size: 0.03, lives: 0.35 });
      for (const hit of hits) { flash(hit, 2.6, 0.2, [0.8, 0.9, 1]); light(hit, 6, 0.3, ICE); spray(hit, 34, 46, AMBER, { way: along.clone().multiplyScalar(46), size: 0.055, lives: 0.8 }); rings.run({ at: hit.clone(), flat: along.clone(), r: 9, lives: 0.5, bright: 0.8 }); bursts.burn({ at: hit.clone(), r: 1.8, lives: 0.5 }); }
    },
    scatter: ({ at, way: along, ship }) => { flash(at, 3.4, 0.09, AMBER, ship?.way); light(at, 3.4, 0.12, HOT); jolt(at, 0.45); for (let n = 0; n < 5; n += 1) sparks.add({ at: at.clone().addScaledVector(along, 0.5 + n * 0.7), way: along.clone().multiplyScalar(16).add(ship?.way || V()), lives: 0.12 + 0.03 * n, size: 0.9 - n * 0.1, to: 1.5, tint: [0.9, 0.42, 0.12] }); spray(at, 16, 14, HOT, { way: along.clone().multiplyScalar(38).add(ship?.way || V()), size: 0.025, lives: 0.3 }); },
    swarm: ({ at, way: along, ship }) => { flash(at, 1.4, 0.12, [1, 0.9, 0.7], ship?.way); light(at, 1.6, 0.12, HOT); for (let n = 0; n < 4; n += 1) sparks.add({ at: at.clone(), way: along.clone().multiplyScalar(-9 * dice()).add(ship?.way || V()), lives: 0.5, size: 0.35, to: 1.3, tint: [0.26, 0.25, 0.25] }); },
    popped: ({ at, hit }) => { bursts.burn({ at: at.clone(), r: hit ? 2.6 : 1.4, lives: 0.5 }); flash(at, 4, 0.12, [1, 0.85, 0.6]); light(at, 3.2, 0.18); spray(at, 9, 30, HOT, { size: 0.05, lives: 0.5 }); },
    dropped: ({ at }) => { flash(at, 0.8, 0.12, RED); }, marked: () => {},
    mined: ({ at, wide }) => { big(at, wide, 1); rings.run({ at: at.clone(), flat: any(), r: wide * 1.6, lives: 0.8, bright: 0.8 }); },
    sparked: ({ at, ship }) => { flash(at, 1.8, 0.16, ARC, ship?.way); light(at, 4, 0.2, ARC); jolt(at, 0.3); for (let n = 0; n < 3; n += 1) line(at, at.clone().addScaledVector(any(), 3), 0.7, ARC, 0.9, 1, 0.18); },
    leapt: ({ points }) => { points.slice(1).forEach((to, n) => { for (let k = 0; k < 2; k += 1) line(points[n], to, 4.2 + k * 2, ARC, 1.1, 1, 0.55 + 0.2 * dice()); flash(to, 7, 0.3, ARC); light(to, 7, 0.45, ARC); spray(to, 16, 26, ARC, { size: 0.045, lives: 0.6 }); }); },
    fizzled: ({ at }) => { flash(at, 5, 0.25, ARC); }, torpedo: ({ at, ship }) => { flash(at, 1.2, 0.12, [0.7, 0.75, 0.8], ship?.way); jolt(at, 0.35); }, dud: ({ at }) => { spray(at, 14, 16, AMBER, { size: 0.04 }); },
    wrecked: ({ at, wide }) => { big(at, wide, 2.4); jolt(at, 3); for (let n = 0; n < 3; n += 1) rings.run({ at: at.clone(), flat: any(), r: wide * (2 + n * 0.7), lives: 1.3 + n * 0.3, bright: 1 }); for (let n = 0; n < 9; n += 1) { const out = any(); bursts.burn({ at: at.clone().addScaledVector(out, wide * 0.32), way: out.multiplyScalar(9), r: wide * (0.16 + 0.16 * dice()), lives: 1.3 + 1.1 * dice(), bright: 1.2 }); } spray(at, 120, 110, HOT, { size: 0.12, lives: 1.8, streak: 0.09 }); },
    seeded: ({ at, ship }) => { flash(at, 2.4, 0.14, AMBER, ship?.way); jolt(at, 0.4); }, opened: ({ at }) => { flash(at, 26, 0.3, [1, 0.86, 0.66]); light(at, 16, 0.5, AMBER); rings.run({ at: at.clone(), flat: V(0, 1, 0), r: 60, lives: 0.7, bright: 0.7 }); jolt(at, 1); },
    closed: ({ at, wide }) => { flash(at, wide * 1.5, 0.5, [1, 0.92, 0.8]); big(at, wide * 0.8, 1.6); jolt(at, 1.8); for (let n = 0; n < 2; n += 1) rings.run({ at: at.clone(), flat: any(), r: wide * 3, lives: 1.1, bright: 1.1 }); spray(at, 90, 150, [1, 0.8, 0.5], { size: 0.07, lives: 1.1, streak: 0.12 }); },
  };
  const big = (at, wide, much) => { bursts.burn({ at: at.clone(), r: wide * 0.5, lives: 0.9 + 0.5 * much, bright: 1.25 }); flash(at, wide * 1.2 * much ** 0.5, 0.3 + 0.12 * much, [1, 0.88, 0.7]); light(at, wide * 0.8 * much, 0.5 + 0.3 * much); spray(at, 30, 60, HOT, { size: 0.08, lives: 1 }); };
  const trail = (one, size, to, tint, lives) => sparks.add({ kind: 1, at: one.at.clone().addScaledVector(one.way, -Math.min(one.age, 4 * step_)), along: one.way.clone().multiplyScalar(Math.min(one.age, 4 * step_)), lives, size: size * far(one.at), to: to * far(one.at), tint }); let step_ = 0;
  const put = (key, one, to, size, how) => { turn.setFromUnitVectors(AHEAD, way.copy(to).normalize()); m.compose(one.at, turn, spot.setScalar(size)); hulls.put(key, m, how); return turn; };
  const DRAW = {
    pellet: (one, dt) => { const near = far(one.at), quick = one.way.length() || 1; sparks.show(spot.copy(one.at).addScaledVector(one.way, -9 / quick), 0.12 * near, [1, 0.58, 0.18], 1, way.copy(one.way).multiplyScalar(9 / quick)); sparks.show(one.at, 0.42 * near, [1, 0.72, 0.36]); if (dt > 0 && dice() < 0.1) sparks.add({ at: one.at.clone(), way: one.way.clone().multiplyScalar(0.3), lives: 0.3, size: 0.12, tint: [0.7, 0.24, 0.05] }); },
    missile: (one, dt) => { put("dart", one, one.way, 1.5, { close: true, seed: (one.id * 0.37) % 1 }); const back = spot.copy(one.at).addScaledVector(one.way, -0.8 / (one.way.length() || 1)); sparks.show(back, 0.75 * far(one.at), [1, 0.86, 0.6]); flames.add([back.x, back.y, back.z, 0.16], [turn.x, turn.y, turn.z, turn.w], [1, 0.78, 0.45, 1], [2.6]); if (dt > 0) { trail(one, 0.045, 0.2, [0.085, 0.082, 0.08], 1.5); trail(one, 0.05, 0.03, [0.9, 0.5, 0.2], 0.22); } },
    mine: (one, dt) => { m.compose(one.at, one.turn, spot.setScalar(0.95)); hulls.put("mine", m, { close: true, seed: (one.id * 0.37) % 1, hurt: 0 }); const beat = one.hunts ? Math.sin(seconds * 26) > 0 : one.live && (seconds * 1.1 + one.id * 0.3) % 1 < 0.18; if (beat) { sparks.show(one.at, Math.max(3.2, far(one.at) * 1.2), RED.map((v) => v * (one.hunts ? 1.2 : 0.9))); light(one.at, 1.6, 0.06, RED); } if (one.hunts && dt > 0) trail(one, 0.12, 0.35, [0.5, 0.2, 0.08], 0.5); },
    spark: (one, dt) => { balls.add(one.at, 4.4, 0, one.id * 2.1, 1); sparks.show(one.at, Math.max(5, far(one.at) * 1.6), ARC.map((v) => v * 0.5)); light(one.at, 3.2, 0.06, ARC); for (let n = 0; n < 2; n += 1) lines.add(one.at, spot.copy(one.at).addScaledVector(any(), 3.5 + 2 * dice()), 0.8, ARC, 0.8, 1, 0.1, dice() * 50); if (dt > 0) { trail(one, 0.22, 0.05, [0.16, 0.34, 0.5], 0.22); if (dice() < 0.5) sparks.add({ at: one.at.clone().addScaledVector(any(), 1.5), way: any().multiplyScalar(6), lives: 0.5, size: 0.16, tint: ARC }); } },
    torpedo: (one, dt) => { put("torpedo", one, one.head, 1, { close: true, seed: 0.4, burn: one.burn, mark: [0.8, 0.5, 0.06] }); const back = spot.copy(one.at).addScaledVector(one.head, -1.9); if (one.burn) { flames.add([back.x, back.y, back.z, 0.42], [turn.x, turn.y, turn.z, turn.w], [1, 0.6, 0.26, 1.2], [6.5]); sparks.show(back, 2.6 * far(one.at), [1, 0.62, 0.3]); light(back, 1.8, 0.05); if (dt > 0) { trail(one, 0.28, 1.2, [0.1, 0.09, 0.085], 2.6); trail(one, 0.2, 0.1, [1, 0.5, 0.18], 0.35); } } if (one.live && Math.sin(seconds * 14) > 0) sparks.show(spot.copy(one.at).addScaledVector(one.head, 1.3), 1.1, RED); },
    seed: (one, dt) => { balls.add(one.at, 5, 1, 0, 1, V(0.2, 1, 0.1).normalize()); sparks.show(one.at, 3.2, AMBER.map((v) => v * 0.6)); if (dt > 0) trail(one, 0.22, 0.6, [0.5, 0.3, 0.12], 0.6); },
    hole: (one, dt) => {
      const born = Math.min(1, one.age * 2.6), dies = Math.min(1, one.left * 5), size = 40 * born * (0.75 + 0.25 * dies) * (1 + 0.02 * Math.sin(seconds * 17)); balls.add(one.at, size, 1, one.age, 1, one.axis); light(one.at, 11 * born, 0.06, AMBER); if (dt <= 0) return;
      // (Dust and light on their way in, round and round.)
      for (let n = 0; n < 5; n += 1) { const out = any(); out.addScaledVector(one.axis, -out.dot(one.axis) * 0.82).normalize(); const r = 26 + 60 * dice(), round = one.axis.clone().cross(out); sparks.add({ kind: 1, at: one.at.clone().addScaledVector(out, r), way: out.clone().multiplyScalar(-r * 1.15).addScaledVector(round, r * 1.3), lives: 0.75, size: 0.11, tint: dice() < 0.4 ? [0.55, 0.7, 1] : AMBER, streak: 0.09 }); }
    },
  };
  return {
    group, heard: (one) => HEARD[one.what]?.(one),
    draw: (dt, { arsenal, ship, muzzle = null, still = null, foes = [] }) => {
      seconds += dt; step_ = dt; lines.begin(); balls.begin(); for (const one of arsenal.things) DRAW[one.kind](one, dt);
      // The rail gun gathers its charge at the muzzle.
      if (arsenal.charge > 0 && muzzle && chosen(arsenal)?.key === "rail") { const { charge } = arsenal, front = frontOf(ship, way), at = muzzle.clone().addScaledVector(front, 0.35); sparks.show(at, 0.25 + 0.75 * charge * (0.94 + 0.12 * dice()), ICE.map((v) => v * (0.3 + 0.9 * charge))); if (dt > 0) for (let n = 0; n < 3; n += 1) { const out = any().multiplyScalar(1.6 + dice()); sparks.add({ kind: 1, at: at.clone().add(out), way: out.clone().multiplyScalar(-3.6).add(ship.way), lives: 0.26, size: 0.018, tint: ICE, streak: 0.09 }); } if (charge >= 1) for (let n = 0; n < 2; n += 1) lines.add(at, spot.copy(at).addScaledVector(any(), 0.9), 0.22, ICE, 0.9, 1, 0.1, dice() * 50); light(at, 0.5 + 1.2 * charge, 0.05, ICE); }
      // Lightning crawls over whoever is shut down.
      if (still && dt > 0) for (const one of foes) if (still(one) && dice() < (one.k?.big ? 0.5 : 0.22)) { const [w, h, l] = one.k ? one.k.half : [one.r, one.r, one.r], on = () => V((dice() - 0.5) * w * 1.7, (dice() - 0.5) * h * 1.7, (dice() - 0.5) * l * 1.7).applyQuaternion(one.turn).add(one.at), a = on(), b = on(); if (a.distanceTo(b) > 14) b.sub(a).setLength(14).add(a); line(a, b, 0.5 + 0.06 * l, ARC, 1, 1, 0.16); if (dice() < 0.3) { flash(a, 1.6, 0.1, ARC); light(a, 1.4 + l * 0.1, 0.1, ARC); } }
      kept = kept.filter((one) => (one.age += dt / one.lives) < 1); for (const one of kept) lines.add(one.from, one.to, one.wide, one.tint, one.bright, one.kind, one.age, one.seed); lines.end(); balls.end();
    },
    clear: () => { kept = []; }, dispose: () => { lines.dispose(); balls.dispose(); },
  };
};
