/*! Open Historia — a great work as it would look, on a card © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A small picture with a graphics card behind it (WorkPicture.jsx shows a still one until this is there, or where it can't be). The work itself is the same
// that stands on the map.
import * as THREE from "three";
import { sameDice, starsOf } from "../../../../runtime/space/age/galaxyShape.js";
import { fireOf } from "../../zoom/sky.js";
import { MADE } from "./index.js";
import { NOISE, SEEN } from "./kit.js";
import { createRing, ROUND_IN } from "./ring.js";

// From where each is seen (`at`, `to`, `up`, `lens` in degrees), and where its star stands and how large (`star`: { at, size }). The Ring is measured by its star and
// has it in its middle: he is just over its own ground, and looks to where it goes round behind the star.
const SUN = [1, 0.93, 0.78];
const FROM = Object.freeze({
  ring: { round: 7, at: [0.4, -5.7, 1.25], to: [-3.2, -1.7, 0], up: [0.25, 0.1, 1], lens: 56 },
  lighthouse: { at: [0.7, 0.9, 1.5], to: [0.16, 0.4, 0], up: [0.3, 1, 0], lens: 48, star: { at: [7, -3.6, -9], size: 0.8 }, sun: [0.75, 0.1, 0.62] },
  voice: { at: [0.5, -0.62, 1.9], to: [0.02, 0.18, 0], up: [-0.5, 1, 0], lens: 54, star: { at: [-9, 1.5, -6], size: 0.8 } },
  cage: { at: [0, 0, 5.6], to: [-1.05, 0.35, 0], up: [0.1, 1, 0], lens: 41, star: { at: [0, 0, 0], size: 1 } },
  well: { at: [0.6, 0.5, 7.2], to: [1.25, 1.15, 0], up: [0, 1, 0], lens: 38, star: { at: [0, 0, 0], size: 1 } },
  crown: { at: [0.3, 0.1, 5.6], to: [-0.55, 0.36, 0], up: [0.14, 1, 0], lens: 36, star: { at: [0, 0, 0], size: 1 } },
  library: { at: [0.1, 0.15, 3.3], to: [-0.42, 0.02, 0], up: [0.1, 1, 0], lens: 33, star: { at: [-16, 5, -6], size: 0.7 }, sun: [-0.86, 0.38, 0.33] },
  house: { at: [0.7, 1.42, 1.5], to: [-0.22, 0.9, 0], up: [0.2, 1, 0], lens: 42, star: { at: [16, 5, -9], size: 0.7 }, sun: [0.82, 0.3, -0.52] },
  lanterns: { at: [-0.55, 0.12, 2.5], to: [-0.2, 0.03, 0], up: [0.12, 1, 0], lens: 29 },
  bridge: { at: [-0.25, 0.1, 3], to: [-0.12, 0.08, 0], up: [0.05, 1, 0], lens: 34, star: { at: [-15, 7, -8], size: 0.7 }, sun: [-0.6, 0.5, 0.62] },
  cradle: { at: [0, 0, 3.2], to: [-0.16, 0.02, 0], up: [0.05, 1, 0], lens: 33 },
  sunderer: { at: [2.0, 4.2, 8.4], to: [0, 3.95, 0], up: [-1, 0.1, 0], lens: 22, star: { at: [-14, 9, -9], size: 0.8 }, sun: [0.55, 0.2, 0.8] },
  rookery: { at: [2.7, 1.15, 4.4], to: [-0.25, -0.02, 0], up: [0, 1, 0], lens: 25, sun: [0.35, 0.75, 0.6] },
  winter: { at: [0.6, 0, 5.2], to: [0.42, -0.1, 0], up: [0, 1, 0], lens: 34, star: { at: [-7.2, 4.6, -30], size: 2.5 }, sun: [-0.37, 0.2, -0.9], world: { at: [2.1, -0.5, 0.35], size: 0.85, hue: [0.62, 0.7, 0.78], sun: [-0.85, 0.3, 0.12], ice: true } },
  legion: { at: [2.3, 0.75, 4.1], to: [-0.22, -0.2, 0], up: [0.04, 1, 0], lens: 27, sun: [0.5, 0.7, 0.5], world: { at: [-3, -27.4, -9], size: 26, hue: [0.2, 0.27, 0.36] } },
  comets: { at: [0.3, 0.3, 5], to: [-0.2, 0.1, 0], up: [0, 1, 0], lens: 24, star: { at: [-15, 13, -16], size: 0.8 }, sun: [-0.55, 0.6, 0.6] },
  stone: { at: [-1.2, 0.7, 4.2], to: [-0.42, 0, 0], up: [0, 1, 0], lens: 25, sun: [0.5, 0.7, 0.5] },
  flare: { at: [0.6, 0.5, 4.6], to: [-0.35, 0, 0], up: [0, 1, 0], lens: 24, star: { at: [-6.4, -4.2, -8], size: 3.2 }, sun: [-0.55, 0.2, 0.75] },
  dark: { at: [-2.1, 1.1, 3.6], to: [-0.4, 0, 0.1], up: [0, 1, 0], lens: 31, sun: [-0.3, 0.7, 0.6] },
  thief: { sets: { reach: 0.95, round: 1.6 }, at: [0.8, 1.25, 4.6], to: [-0.35, -0.18, 0], up: [0, 1, 0], lens: 25, sun: [-0.55, 0.6, 0.6], world: { at: [0, -2.55, 0], size: 1.6, hue: [0.3, 0.24, 0.2] } },
  shore: { at: [0, 0, 5.6], to: [-0.9, 0.25, 0], up: [0.1, 1, 0], lens: 37, star: { at: [0, 0, 0], size: 1 } },
  seed: { at: [0.6, 0.5, 4.2], to: [-0.32, 0, 0], up: [0, 1, 0], lens: 26, sun: [-0.55, 0.6, 0.6] },
  storm: { sets: { reach: 1.55 }, at: [0.9, 0.75, 4.2], to: [-0.4, -0.28, 0], up: [0, 1, 0], lens: 28, sun: [-0.85, 0.35, 0.42], world: { at: [0, -27.6, -4], size: 26, hue: [0.2, 0.27, 0.36] } },
  knell: { at: [1.9, 0.4, 3.7], to: [-0.55, 0, 0], up: [0, 1, 0], lens: 32, sun: [-0.34, 0.32, 0.86], world: { at: [-3, -27.6, -6], size: 26, hue: [0.4, 0.22, 0.13] } },
  maw: { at: [2.5, 0.35, 2.7], to: [-0.25, -0.05, 0.1], up: [0, 1, 0], lens: 26, sun: [0.1, 0.55, 0.8] },
  scythe: { sets: { reach: 0.62 }, at: [0.8, 0.1, 3.4], to: [-0.4, -0.08, 0], up: [0, 1, 0], lens: 30, sun: [0.42, 0.34, 0.72], world: { at: [0, -26.62, 0], size: 26, hue: [0.2, 0.27, 0.36] } },
  grasp: { sets: { held: 1, open: 0 }, at: [1.6, 1.9, 4.3], to: [-0.6, 0.02, 0], up: [0, 1, 0], lens: 35, sun: [-0.2, 0.42, 0.88] },
  hush: { at: [1.6, 0.55, 3.5], to: [-0.45, -0.02, 0], up: [0, 1, 0], lens: 31, sun: [-0.7, 0.4, 0.5], world: { at: [-2, -28, -6], size: 26, hue: [0.05, 0.07, 0.1] } },
  moon: { at: [0, 0.16, 5.2], to: [-0.42, 0, 0], up: [0, 1, 0], lens: 25, sun: [-0.62, 0.42, 0.66] },
  yard: { at: [1.75, 0.62, 1.75], to: [0.1, -0.02, 0], up: [-0.06, 1, 0], lens: 40, star: { at: [-14, 5.2, -9], size: 0.8 }, sun: [-0.62, 0.62, 0.34], world: { at: [-26, -23, -34], size: 26, hue: [0.2, 0.27, 0.36] } },
});
const FEW = 190;
// The world it hangs over (`world`: { at, size, hue }): land, cloud and a thin air, by the same light, so that its size can be seen.
export const worldOf = ({ at, size, hue, ice = false, bare = false, sun: own }, light, tint) => {
  const sun = own || light, m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { sun: { value: new THREE.Vector3(...sun).normalize() }, hue: { value: new THREE.Vector3(...hue) }, tint: { value: new THREE.Vector3(...tint) } }, vertexShader: "varying vec3 n, p; void main() { n = normal; vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: `varying vec3 n, p; uniform vec3 sun, hue, tint; ${NOISE} ${SEEN} void main() { vec3 f = normalize(n), v = normalize(cameraPosition - p); float land = cloudy(f * 5. + 3., 8), cloud = smoothstep(.5, .78, cloudy(f * vec3(7., 13., 7.) + 2. * cloudy(f * 6., 4), 8)), nl = dot(f, sun), day = smoothstep(-.08, .3, nl) * max(nl, .02), rim = pow(1. - max(dot(f, v), 0.), 4.); vec3 c = mix(hue * ${ice ? ".85" : ".5"}, mix(hue, vec3(${ice ? ".52, .57, .62" : ".42, .36, .27"}), .6), ${bare ? "smoothstep(.3, .72, land) * .8) * (.62 + .75 * cloudy(f * 16. + 4. * land, 6)" : "smoothstep(.47, .56, land)"}); c = mix(c, vec3(.8), cloud * ${bare ? ".0" : ".8"}); gl_FragColor = vec4(seenAs(tint * c * day * 1.5 + (hue + .12) * rim * smoothstep(-.15, .35, nl) * 1.7), 1.); }` }), mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 96), m); mesh.position.set(...at); mesh.scale.setScalar(size); mesh.renderOrder = 0.5; return mesh;
};
// (While the Ring is being built, what stands of it ends in front of him: so far round it is turned, in parts of a round.)
const ENDS = 0.6;
// Null where there is no 3D, or only a slow one (`slow`: that will do). `draw({ seconds, built })`.
export const createWorkGl = (canvas, key, w, h, ratio, { slow = false } = {}) => {
  const from = FROM[key]; let renderer = null; try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, failIfMajorPerformanceCaveat: !slow, powerPreference: "high-performance" }); } catch { return null; }
  renderer.setClearColor(0x05070a, 1); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(from.lens, w / h, 0.05, 400), lean = new THREE.Euler(), fire = fireOf(), hoop = key === "ring", work = hoop ? createRing(renderer, { round: from.round }) : MADE[key](renderer, { card: true }), tint = from.tint || SUN;
  camera.up.set(...from.up); camera.position.set(...from.at); camera.lookAt(...from.to); camera.updateMatrixWorld();
  const star = from.star || (hoop ? { at: [0, 0, 0], size: 1 } : { at: [0, 0, 900], size: 1 }), spot = new THREE.Vector3(...star.at), far = -spot.clone().applyMatrix4(camera.matrixWorldInverse).z; fire.mesh.position.copy(spot); fire.mesh.visible = far > 0; if (far > 0) fire.size(((h / 2) * star.size) / far / Math.tan((from.lens * Math.PI) / 360), w, h); fire.m.uniforms.hot.value = 1; fire.m.uniforms.solid.value = 1; fire.m.uniforms.tint.value.setRGB(...tint);
  const dice = sameDice(key.length * 97 + key.charCodeAt(0)), { tint: tints, big } = starsOf(FEW, 41), g = new THREE.BufferGeometry(), flat = Float32Array.from({ length: FEW * 3 }, (_, n) => (n % 3 === 2 ? 0 : dice() * 2 - 1));
  g.setAttribute("position", new THREE.BufferAttribute(flat, 3)); g.setAttribute("tint0", new THREE.BufferAttribute(tints, 3, true)); g.setAttribute("big", new THREE.BufferAttribute(big, 1));
  const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending, uniforms: { ratio: { value: ratio } }, vertexShader: "attribute vec3 tint0; attribute float big; uniform float ratio; varying vec3 tint; varying float seen; void main() { tint = tint0; seen = .16 + .34 * big * big; gl_PointSize = (.8 + big * .75) * ratio; gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: "varying vec3 tint; varying float seen; void main() { float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(tint, seen * smoothstep(1., .2, d)); }" }), stars = new THREE.Points(g, m);
  stars.frustumCulled = false; stars.renderOrder = 0; const round = Boolean(work.front); work.order(round ? 1 : 3, round ? 3 : 4); fire.mesh.renderOrder = 2; scene.add(stars, fire.mesh, work.back); if (round) scene.add(work.front);
  // (Where its star is behind it, the light comes round a little: else there would be nothing to see but its edge.)
  const sun = from.sun || [star.at[0], star.at[1], star.at[2] + 9];
  const planet = from.world ? worldOf(from.world, sun, tint) : null; if (planet) scene.add(planet);
  return {
    draw: ({ seconds = 0, built = 1 }) => { work.set({ ...from.sets, lean, sun, eye: camera.position, tint, built, seconds: hoop && built < 1 ? (ENDS - built) * ROUND_IN : seconds }); renderer.render(scene, camera); },
    dispose: () => { work.dispose(); fire.dispose(); g.dispose(); m.dispose(); planet?.geometry.dispose(); planet?.material.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
  };
};
