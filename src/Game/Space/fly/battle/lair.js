/*! Open Historia — the hollow asteroid the pirates live in © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What stands behind them where he fights them at their base: a rock three kilometres wide with a way in, and lamps where somebody lives. Nobody flies into it: it is one more ball for battle.js, so
// ships and shots stop at it. Its shape and pictures are made by scripts/space-age/pirates/rock.py; without them the battle is fought all the same, with nothing there.
import * as THREE from "three";
import { NOISE, SEEN } from "../../works/real/kit.js";
import { STONE, stoneOf, stoneReady } from "../../parts/stone.js";
import { METRES } from "../../../../runtime/space/shipSizes.js";

const BASE = `${import.meta.env?.BASE_URL || "/"}space-age/pirates/`, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// Half as wide as it is, in the lengths of a battle, and how wide the way in is beside that.
export const WIDE = 1500 / METRES; const MOUTH = 0.078, DEEP = 0.34, TINTS = [[1, 0.6, 0.24], [1, 0.16, 0.08], [0.5, 0.75, 1]];

let kept = null;
const picture = (loader, name) => loader.loadAsync(`${BASE}${name}.webp`).then((one) => { one.wrapS = one.wrapT = THREE.RepeatWrapping; one.flipY = false; one.anisotropy = 4; one.needsUpdate = true; return one; });
/** Its shape and its two pictures, fetched once: null where they can't be had. */
export const loadLair = () => (kept ||= (async () => {
  const loader = new THREE.TextureLoader(), [answer, stone, bumps, inside] = await Promise.all([fetch(`${BASE}rock.bin`), picture(loader, "rock"), picture(loader, "rock-bumps"), picture(loader, "hall"), stoneReady()]); if (!answer.ok) throw new Error(`The rock: ${answer.status}`);
  return { ...readRock(await answer.arrayBuffer()), stone, bumps, inside };
})().catch((error) => { console.warn("[lair]", error); kept = null; return null; }));
/** What rock.py wrote: { spots, corners, ground, lamps, at, normal, uv, index }. */
export const readRock = (all) => {
  const long = new DataView(all).getUint32(0, true), words = JSON.parse(new TextDecoder().decode(new Uint8Array(all, 4, long))), { spots, corners } = words; let from = 4 + long; const next = (Kind, many) => { const one = new Kind(all, from, many); from += Math.ceil(one.byteLength / 4) * 4; return one; };
  return { ...words, at: next(Int16Array, spots * 3), normal: next(Int8Array, spots * 3), uv: next(Uint16Array, spots * 2), index: next(Uint16Array, corners) };
};

// So far beyond the middle of the battle, with room for the largest ship of their line to sail its oval before it.
const BEHIND = 1450;
/** Where it stands in a battle: behind the second side and a little to the right, its way in towards the first, and higher where a world is in its way. `place`: where.js withBattle's. As a ball: { at, r, low, km }. */
export const lairBall = ({ battle: { at, up, ahead }, balls }) => {
  const u = V(...up).normalize(), f = V(...ahead); f.addScaledVector(u, -f.dot(u)).normalize(); const spot = V(...at).addScaledVector(f, BEHIND).addScaledVector(f.clone().cross(u), 250).addScaledVector(u, 70), r = WIDE * 0.9;
  for (let tries = 0; tries < 60 && balls.some((one) => spot.distanceTo(V(...(one.at || [0, 0, 0]))) < one.r + r + 110); tries += 1) spot.addScaledVector(u, 40); return { at: spot, r, low: 8, km: METRES / 1000 };
};

// Where turrets stand on it: round the way in, in its own frame, each on the ground there: [{ at, up }].
const ROUND = 0.235;
export const postsOn = ({ at, normal }, many = 8) => Array.from({ length: many }, (_, n) => {
  const turn = ((n * 0.625 + 0.09) % 1) * Math.PI * 2, x = Math.cos(turn) * ROUND, y = Math.sin(turn) * ROUND; let best = 0, near = 9;
  for (let k = 0; k < at.length; k += 3) { if (at[k + 2] < 0) continue; const off = Math.hypot(at[k] / 32767 - x, at[k + 1] / 32767 - y); if (off < near) { near = off; best = k; } }
  const spot = V(at[best], at[best + 1], at[best + 2]).divideScalar(32767), up = V(normal[best], normal[best + 1], normal[best + 2]).normalize().multiplyScalar(0.35).add(V(x * 1.3, y * 1.3, 1)).normalize(); return { at: spot.multiplyScalar(Math.max(1, 0.906 / spot.length())), up };
});

const VERTEX = "varying vec3 o, p, n, m; varying vec2 q; varying mat3 turn; void main() { o = position; m = normal; turn = mat3(normalize(modelMatrix[0].xyz), normalize(modelMatrix[1].xyz), normalize(modelMatrix[2].xyz)); q = uv; n = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }";
/** `made`: loadLair's; `all`: the lights of a battle (scene.js); `ball`: lairBall's; `from`: where the first side comes from, or `lies` how it lies, where nobody fights there. { group, posts (where turrets stand on it, for battle.js), set({ eye, seconds, sparks }), dispose }. */
export const createLair = (made, all, ball, from, lies = null) => {
  const group = new THREE.Group(), rock = new THREE.BufferGeometry(); rock.setAttribute("position", new THREE.BufferAttribute(made.at, 3, true)); rock.setAttribute("normal", new THREE.BufferAttribute(made.normal, 3, true)); rock.setAttribute("uv", new THREE.BufferAttribute(made.uv, 2, true)); rock.setIndex(new THREE.BufferAttribute(made.index, 1));
  const { ground, lamps } = made, lit = { sun: all.sun, eye: all.eye, earth: all.earth, below: all.below, seconds: all.seconds };
  const stone = new THREE.ShaderMaterial({ uniforms: { ...lit, ...stoneOf(), stone: { value: made.stone }, bumps: { value: made.bumps } }, vertexShader: VERTEX, fragmentShader: `precision highp float; varying vec3 o, p, n, m; varying vec2 q; varying mat3 turn; uniform vec3 sun, eye, earth, below; uniform sampler2D stone, bumps; ${NOISE} ${SEEN} ${STONE}
    void main() { float in_ = length(o.xy); if (o.z > 0. && in_ < ${MOUTH.toFixed(3)}) discard; float near = smoothstep(1.5, .3, distance(eye, p) / 240.); vec3 v = normalize(eye - p), f = normalize(n), g = f, k = texture2D(bumps, q, 1.6 + 2. * near).xyz * 2. - 1.;
      vec3 a = dFdx(p), b = dFdy(p); vec2 s = dFdx(q), t = dFdy(q); vec3 c1 = cross(b, f), c2 = cross(f, a), x = c1 * s.x + c2 * t.x, y = c1 * s.y + c2 * t.y; float big = inversesqrt(max(max(dot(x, x), dot(y, y)), 1e-12)); f = normalize(mat3(x * big, y * big, f) * vec3(k.xy * 1.15, k.z));
      // (Close by, its own pictures are too coarse: real rock takes over there, in its real size.)
      vec3 tone, face; stoneAt(o * ${(WIDE * METRES).toFixed(1)}, normalize(m), distance(eye, p) * ${METRES.toFixed(2)}, tone, face); f = normalize(mix(f, normalize(n), near * .97) + (turn * face - normalize(n)) * mix(.35, 1., near));
      vec3 c = pow(texture2D(stone, q, .8 + 4.6 * near).rgb, vec3(2.)) * vec3(3.5, 3.1, 2.75) * (.72 + .55 * cloudy(o * 5.5, 4)); c = mix(c, vec3(dot(c, vec3(.33))) * vec3(1.06, 1., .93), .6 * near) * mix(vec3(1.), tone, .4 + .6 * near); float nl = max(0., dot(f, sun)) * smoothstep(-.06, .2, dot(g, sun)); vec3 h = normalize(sun + v), light = c * (vec3(1., .95, .87) * nl * 2.3 + below * .7 * max(0., dot(f, earth) * .8 + .2) + vec3(.016, .019, .026)) + vec3(.05) * pow(max(0., dot(f, h)), 14.) * nl;
      // (The lamps of the way in fall on the stone round it.)
      if (o.z > 0.) light += c * vec3(1.6, .72, .24) * .9 * exp(-(in_ - ${MOUTH.toFixed(3)}) * 30.) * max(0., .35 + .65 * dot(normalize(vec3(-o.xy, .05)), normalize(o * .2 + vec3(0., 0., .2)))); gl_FragColor = vec4(seenAs(light), 1.); }` });
  // The way in: walls of old steel with ribs, a row of lamps on each side that goes far inside, and at the end of it the hall they live in (hideout/hide.js, as one sees it from there).
  const hall = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...lit, inside: { value: made.inside } }, vertexShader: VERTEX, fragmentShader: `precision highp float; varying vec3 o, p, n; varying vec2 q; uniform vec3 sun, eye, earth, below; uniform float seconds; uniform sampler2D inside; ${NOISE} ${SEEN} float some(vec2 at) { return fract(sin(dot(at, vec2(12.9898, 78.233))) * 43758.5453); }
    void main() { vec3 f = normalize(n), v = normalize(eye - p); if (dot(f, v) < 0.) f = -f; float in_ = (${ground.toFixed(4)} - o.z) / ${DEEP.toFixed(2)}, round_ = atan(o.y, o.x) / 6.28318 + .5, rib = smoothstep(.36, .42, abs(fract(in_ * 11.) - .5)), plate = some(floor(vec2(round_ * 26., in_ * 22.))), wall = length(o.xy);
      vec3 c = mix(vec3(.105, .112, .122), vec3(.15, .12, .095), plate * plate * plate) * (.7 + .5 * plate) * (1. - .55 * rib);
      // (Rust in the seams and running from them, and the joints between the plates.)
      float dirt = cloudy(o * 90., 4), part = abs(fract(round_ * 26.) - .5) * 2., joint = smoothstep(.97, .99, part), old = smoothstep(.42, .75, dirt + .28 * part); c = mix(c, vec3(.125, .066, .036) * (.6 + .8 * dirt), old * .7) * (.75 + .5 * cloudy(o * 420., 3)) * (1. - .7 * joint); float day = max(0., dot(f, sun)) * exp(-max(0., in_) * 14.); vec3 light = c * (vec3(1., .95, .87) * day * 2. + below * .4 * exp(-max(0., in_) * 9.));
      // (Four rows of lamps, each lighting the wall beside it.)
      float row = abs(fract(round_ * 4.) - .5), lamp = smoothstep(.022, .012, row) * smoothstep(.3, .24, abs(fract(in_ * 11. + .5) - .5)), near = exp(-row * 9.); if (in_ > 0. && wall > ${(MOUTH * 0.9).toFixed(4)}) light += (vec3(1.5, .72, .26) * (lamp * 2.4 + c * near * 2.2)) * exp(-in_ * 1.5); gl_FragColor = vec4(seenAs(light), 1.); if (in_ > .985 && in_ < 1.) { vec2 at = o.xy / ${(MOUTH * 0.93).toFixed(5)}; gl_FragColor = vec4(texture2D(inside, vec2(.5 + at.x * .5, .5 - at.y * .5)).rgb * smoothstep(1., .9, length(at)), 1.); } }` });
  const pipe = (r1, r2, z1, z2, open = true) => { const g = new THREE.CylinderGeometry(r1, r2, z1 - z2, 72, 1, open); g.rotateX(Math.PI / 2); g.translate(0, 0, (z1 + z2) / 2); return g; }, shapes = [pipe(MOUTH, MOUTH * 0.92, ground + 0.022, ground - DEEP), pipe(MOUTH * 1.16, MOUTH * 1.24, ground + 0.022, ground - 0.06), new THREE.RingGeometry(MOUTH, MOUTH * 1.16, 72).translate(0, 0, ground + 0.022), new THREE.CircleGeometry(MOUTH * 0.93, 48).translate(0, 0, ground - DEEP + 0.001)];
  // Two landings that stand out into it, and four arms that hold the ring.
  for (const [side, z] of [[1, 0.05], [-1, 0.13]]) shapes.push(new THREE.BoxGeometry(MOUTH * 0.75, 0.006, 0.05).translate(side * MOUTH * 0.62, -MOUTH * 0.3, ground - z)); for (let n = 0; n < 4; n += 1) shapes.push(new THREE.BoxGeometry(0.05, 0.016, 0.02).translate(MOUTH * 1.45, 0, ground + 0.004).rotateZ((n + 0.5) * (Math.PI / 2)));
  group.add(new THREE.Mesh(rock, stone), ...shapes.map((shape) => new THREE.Mesh(shape, hall))); group.position.copy(ball.at); group.scale.setScalar(WIDE);
  // (Its way in looks at whoever comes, and a little past them, so that one sees into it from the side.)
  if (lies) group.quaternion.copy(lies); else { group.quaternion.setFromUnitVectors(V(0, 0, 1), from.clone().sub(ball.at).normalize()); group.rotateY(-0.36); group.rotateX(-0.12); } group.updateMatrixWorld(true);
  const posts = postsOn(made).map(({ at, up }) => ({ at: at.applyMatrix4(group.matrixWorld).toArray(), up: up.applyQuaternion(group.quaternion).toArray() }));
  const spots = lamps.map(([x, y, z, size, kind], n) => ({ at: V(x, y, z).applyMatrix4(group.matrixWorld), out: V(x, y, z).applyQuaternion(group.quaternion).normalize(), size, tint: TINTS[kind], beats: kind === 1, n })), ring = Array.from({ length: 12 }, (_, n) => { const a = (n * Math.PI) / 6; return V(Math.cos(a) * MOUTH * 1.08, Math.sin(a) * MOUTH * 1.08, ground + 0.026).applyMatrix4(group.matrixWorld); }), heart = V(0, 0, ground - 0.05).applyMatrix4(group.matrixWorld), front = V(0, 0, 1).applyQuaternion(group.quaternion), look = V();
  return {
    group, posts,
    set: ({ eye, seconds, sparks }) => {
      for (const { at, out, size, tint, beats, n } of spots) { look.copy(eye).sub(at); const far = look.length(), faces = Math.max(0, look.dot(out) / far); if (faces < 0.03) continue; const much = Math.min(1, faces * 3) * (beats ? (Math.sin(seconds * 2.4 + n) > 0.3 ? 1.3 : 0.12) : 1.2); sparks.show(at, Math.max(size * 1.7, far * 0.0046 * size), tint.map((v) => v * much)); }
      look.copy(eye).sub(heart); const far = look.length(), faces = look.dot(front) / far; if (faces > 0.1) { ring.forEach((at) => sparks.show(at, Math.max(1.6, far * 0.0022), TINTS[0])); const off = Math.min(1, Math.max(0, (far - 50) / 150)); if (off > 0) sparks.show(heart, 46, TINTS[0].map((v) => v * 0.22 * faces * off)); }
    },
    dispose: () => { group.removeFromParent(); rock.dispose(); for (const one of shapes) one.dispose(); stone.dispose(); hall.dispose(); },
  };
};
