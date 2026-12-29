/*! Open Historia — the stage for sketches of new superweapons: a world, its star, shadows and light © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// All of it is in kilometres and at true size. The weapon stands at 0 in a frame of its own: x east, y up from the ground, z south. The world lies `high` under it.
// The world, the stars and the metal are the game's own (fly/planet.js, fly/earth.js, weapons/look/forge.js); the shadow the weapon throws on itself is new here.
import * as THREE from "three";
import { threads } from "./parts.js";
import { createSky } from "../../../src/Game/Space/fly/earth.js";
import { createGiant, createWorld } from "../../../src/Game/Space/fly/planet.js";
import { placeToFly } from "../../../src/Game/Space/fly/places.js";
import { armour } from "../../../src/Game/Space/weapons/look/forge.js";
import { NOISE, SEEN, shared } from "../../../src/Game/Space/works/real/kit.js";

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const RAD = Math.PI / 180, SHADOW = 4096;

/** `at`: { lng, lat }; `R`: how large the world is; `sun`: the way to its star in the weapon's frame; `eye`, `look`: in the weapon's frame; `wide`: how far the weapon reaches from 0. */
export const createStage = async (renderer, { place, bars, R, high, at, sun, eye, look, lens = 45, roll = 0, wide, stain = 30, sunny = 1, below = [0.1, 0.14, 0.2], giant = null, sunSize = 1, change = null, hide = false }) => {
  const a = at.lng * RAD, b = at.lat * RAD, up = V(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)), east = V(Math.cos(a), 0, -Math.sin(a)), south = east.clone().cross(up);
  const turn = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(east, up, south)), out = (v) => V(...v).applyQuaternion(turn);
  const far = new THREE.Scene(), near = new THREE.Scene(), body = new THREE.Group(), middle = up.clone().multiplyScalar(-(R + high)), toSun = out(sun).normalize(), eyeAt = out(eye), camera = new THREE.PerspectiveCamera(lens, 16 / 9, 1, 900000);
  body.quaternion.copy(turn); near.add(body); camera.position.copy(eyeAt); camera.up.copy(up); camera.lookAt(out(look)); camera.rotateZ(roll * RAD); camera.updateMatrixWorld();
  const its = await placeToFly({ place, bars }), given = { ...its.world, sunny }; change?.(given); const world = createWorld(given, R, middle), sky = createSky(renderer, toSun, { ours: false, size: sunSize, balls: [{ at: middle, r: R }] });
  far.add(sky.group); if (!hide) far.add(world.shell); let beside = null;
  if (giant) { beside = createGiant({ ...its.giant, ...giant.own, pole: out(giant.pole).toArray(), sunny }, giant.r, out(giant.at)); far.add(beside.shell); }
  // The shadow: how far from the star each thing that catches its light is.
  const from = new THREE.OrthographicCamera(-wide, wide, wide, -wide, 0, wide * 4), shade = new THREE.WebGLRenderTarget(SHADOW, SHADOW, { depthTexture: new THREE.DepthTexture(SHADOW, SHADOW, THREE.FloatType) }); from.position.copy(toSun).multiplyScalar(wide * 2); from.up.copy(Math.abs(toSun.dot(up)) > 0.95 ? east : up); from.lookAt(0, 0, 0); from.updateMatrixWorld();
  const all = shared(), cast = { shadeMap: { value: shade.depthTexture }, toShade: { value: new THREE.Matrix4().multiplyMatrices(from.projectionMatrix, from.matrixWorldInverse) }, shadeStep: { value: wide * 2 / SHADOW }, under: { value: up.clone().negate() }, below: { value: V(...below) } };
  all.sun.value.copy(toSun); all.eye.value.copy(eyeAt); all.tint.value.setRGB(1, 0.96, 0.9);
  const HEAD = `uniform sampler2D shadeMap; uniform mat4 toShade; uniform float shadeStep; uniform vec3 under, below;
    float sunlit(vec3 at, vec3 face) { vec4 s = toShade * vec4(at + face * shadeStep * 2.2, 1.); vec3 q = s.xyz * .5 + .5; if (any(lessThan(q, vec3(0.))) || any(greaterThan(q, vec3(1.)))) return 1.; float sum = 0.; float turn_ = dice(vec3(gl_FragCoord.xy, 7.)) * 6.28; mat2 m_ = mat2(cos(turn_), sin(turn_), -sin(turn_), cos(turn_)); for (int n = 0; n < 12; n++) { float k = float(n) + .5, r = sqrt(k / 12.) * 1.7, w = k * 2.39996; sum += step(q.z - .00025, texture2D(shadeMap, q.xy + m_ * vec2(cos(w), sin(w)) * r / ${SHADOW.toFixed(1)}).r); } return sum / 12.; }`;
  const LIGHT = "shade *= sunlit(p, normalize(n)); own += c * below * max(0., .35 + .65 * dot(f, under));";
  const WARM = "{ float what_ = floor(spot_.z + .001); if (what_ == 3. || what_ == 5. || what_ == 9. || what_ >= 12.) own = own.bgr * vec3(1.15, .8, .5); }"; // (Its fire orange, not blue.)
  // Any of the game's other stone with the weapon's shadow on it.
  const shaded = (m, find) => { Object.assign(m.uniforms, cast); if (!m.fragmentShader.includes(find)) throw new Error(`Not in the shader: ${find}`); m.fragmentShader = m.fragmentShader.replace(find, `${find} * sunlit(p, normalize(n))`).replace(/void main\(\)/, `${HEAD} void main()`); return m; };
  // The game's own metal, with that shadow on it and the light that comes back from the world. `soot`: how large the stains are, in km.
  const metal = ({ pale = 1, stain: its_ = stain, more = "", warm = false } = {}) => { const m = armour({ ...all, charge: { value: 1 } }, { pale, head: `uniform float charge; ${HEAD}`, more: `${warm ? WARM : ""} ${more} ${LIGHT}`, uniforms: cast }); m.fragmentShader = m.fragmentShader.replace("mix(1., .34, smoothstep(1.72, 2.12, o.x))", "1.").replace("cloudy(o * 2.6, 3)", `cloudy(o * ${(1 / its_).toFixed(5)}, 3)`); m.side = THREE.DoubleSide; return m; };
  // Something drawn on a ball round the world, `up_` km over its ground: `code` works out `c` (light) and `hold` (how much it hides) from n (the way from the middle), d (his look), mu (how high the star is), foot (km a dot covers), q (km east and south of the spot under the weapon), far (km from it over the ground).
  const over = (code, { up_ = 0, order = -4, uniforms = {}, head = "", added = false } = {}) => {
    const own = { eye: { value: eyeAt.clone().sub(middle).divideScalar(R + up_) }, sun: { value: toSun }, zen: { value: up }, ea: { value: east }, so: { value: south }, point: { value: 0.001 }, ...uniforms };
    const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: added ? THREE.OneFactor : THREE.OneMinusSrcAlphaFactor, uniforms: own, vertexShader: "varying vec3 to; uniform vec3 eye; void main() { to = position - eye; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: `precision highp float; varying vec3 to; uniform vec3 eye, sun, zen, ea, so; uniform float point; ${NOISE} ${SEEN} ${head} void main() { vec3 d = normalize(to), c = vec3(0.); float hold = 0., b = dot(eye, d), hit = b * b - (dot(eye, eye) - 1.); if (hit < 0. || -b - sqrt(hit) < 0.) discard; float t = -b - sqrt(hit); vec3 n = normalize(eye + d * t); float slant = max(.03, dot(n, -d)), foot = point * t * ${R.toFixed(1)} / sqrt(slant), mu = dot(n, sun), far = acos(clamp(dot(n, zen), -1., 1.)) * ${R.toFixed(1)}; vec2 q = vec2(dot(n, ea), dot(n, so)); q *= far / max(1e-6, length(q)); ${code} gl_FragColor = vec4(c, hold); }` });
    const one = new THREE.Mesh(new THREE.SphereGeometry(1.03, 64, 40), m); one.position.copy(middle); one.scale.setScalar(R + up_); one.frustumCulled = false; one.renderOrder = order; far.add(one); one.own = own; overs.push(one); return one;
  };
  const overs = [];
  return {
    all, cast, body, near, far, metal, shaded, over, lines: (rows) => body.add(threads(all, rows)), HEAD, LIGHT, up, east, south, toSun, eye: eyeAt, camera, R, high, out,
    draw: (width, height, seconds = 3) => {
      camera.aspect = width / height; const reach = eyeAt.length(); camera.near = Math.max(0.05, (reach - wide * 1.6) * 0.5, reach * 0.004); camera.far = 900000; camera.updateProjectionMatrix(); all.seconds.value = seconds;
      const tall = height, angle = 2 * Math.tan((lens * RAD) / 2), seen = { eye: eyeAt, sun: toSun, tall, lens: angle, seconds }; world.set(seen); beside?.set(seen); sky.set({ ...seen, ratio: height / 900 }); for (const one of overs) one.own.point.value = angle / tall;
      const black = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), had = []; near.traverse((it) => { if (it.isMesh || it.isPoints) { had.push([it, it.visible]); it.visible = it.visible && it.userData.solid === true; } }); near.overrideMaterial = black; renderer.setRenderTarget(shade); renderer.clear(); renderer.render(near, from); renderer.setRenderTarget(null); near.overrideMaterial = null; for (const [it, seen_] of had) it.visible = seen_;
      renderer.autoClear = false; renderer.clear(); const long = camera.far; renderer.render(far, camera); renderer.clearDepth(); camera.far = reach + wide * 6; camera.updateProjectionMatrix(); renderer.render(near, camera); camera.far = long;
    },
  };
};
