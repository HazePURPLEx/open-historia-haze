/*! Open Historia — the sea the Liss live by, behind whoever one of them speaks to © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The sky and the shallow sea of their world, and a tide city far off. It drifts with `seconds`.
import { BackSide, Color, CylinderGeometry, DoubleSide, Group, LatheGeometry, Mesh, MeshStandardMaterial, PMREMGenerator, Scene, ShaderMaterial, SphereGeometry, Vector2 } from "three";
import { NOISE } from "./tide.js";

export const seaSky = () => new Mesh(new SphereGeometry(60, 48, 32), new ShaderMaterial({ side: BackSide, depthWrite: false, vertexShader: "varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", uniforms: { seconds: { value: 0 } }, fragmentShader: `uniform float seconds; varying vec3 d; ${NOISE} float cl(vec3 p) { float s = 0., a = .5; for (int n = 0; n < 6; n++) { s += wave_(p) * a; p = p * 2.07 + 5.; a *= .5; } return s; }
  void main() { vec3 n = normalize(d), c; float h = n.y; if (h > -.002) { c = mix(vec3(.62, .72, .74), vec3(.13, .30, .47), pow(smoothstep(0., .75, h), .6)); vec2 q = n.xz / (h + .12) + seconds * .004; float k = cl(vec3(q * 1.1, 2.)), m = smoothstep(.47, .72, k); float lit = smoothstep(.1, -.12, cl(vec3(q * 1.1 + vec2(.12, -.1), 2.)) - k); c = mix(c, mix(vec3(.55, .62, .66), vec3(1.02, .98, .9), lit), m * smoothstep(.0, .12, h) * .85); float far = smoothstep(.05, .0, h); c = mix(c, vec3(.74, .78, .76), far * .7); }
    else { vec2 q = n.xz / -h * 1.6; float w = cl(vec3(q.x * .8 + seconds * .05, q.y * 2.4 - seconds * .12, 1. + seconds * .15)), f = smoothstep(-.4, -.0, h); c = mix(vec3(.035, .21, .235), vec3(.30, .47, .50), f * f) * (.8 + .5 * w) + vec3(.5) * smoothstep(.62, .8, w) * .25 * (1. - f * .5); }
    gl_FragColor = vec4(c, 1.); \n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }` }));

// A tide city far off: round terraces on stilts, one over another, under a curved shell each, pale in the haze.
export const tideCity = () => {
  const g = new Group(), haze = new Color(0.60, 0.67, 0.68), deck = new LatheGeometry([[0, 0], [0.55, 0.03], [0.93, 0.1], [1, 0.16], [0.97, 0.2], [0.6, 0.22], [0, 0.3]].map(([a, b]) => new Vector2(a, b)), 40), shell = new SphereGeometry(1, 40, 24, 0.2, 2.5, 0.05, 1.75), post = new CylinderGeometry(0.02, 0.03, 1, 6); let seed = 11; const dice = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (const [cx, cz, many, big] of [[-17, -44, 15, 1.5], [15, -54, 13, 1.45], [31, -58, 8, 1.2], [-37, -58, 8, 1.2]]) for (let n = 0; n < many; n += 1) { const a = dice() * 6.28, far = 6 * Math.sqrt(dice()), x = cx + Math.cos(a) * far, z = cz + Math.sin(a) * far * 0.5, m = new MeshStandardMaterial({ color: new Color("#efe6d3").lerp(haze, 0.34 + 0.006 * -z), roughness: 0.4, side: DoubleSide, emissive: haze, emissiveIntensity: 0.2 }), put = (shape, px, py, pz, sx, sy, sz, turn = 0, lean = 0) => { const one = new Mesh(shape, m); one.position.set(px, py, pz); one.scale.set(sx, sy, sz); one.rotation.set(lean, turn, 0); g.add(one); };
    const floors = 1 + Math.floor((1 - far / 7) * 5 * dice() + 0.6); let wide = big * (0.55 + 0.6 * dice()), y = 0.9 * big; for (let k = 0; k < 5; k += 1) put(post, x + Math.cos(k * 1.257) * wide * 0.6, 0.2, z + Math.sin(k * 1.257) * wide * 0.6, 1, 1.9 * big, 1); for (let k = 0; k < floors; k += 1) { put(deck, x, y, z, wide, 1, wide); y += 0.55 * big * (0.7 + 0.5 * dice()); wide *= 0.78; put(post, x, y - 0.3, z, 6, 0.7 * big, 6); } put(shell, x, y - 0.22, z, wide * 1.15, wide * (1.5 + dice()), wide * 1.15, dice() * 6.28, -0.2); }
  g.position.y = -0.5; return g;
};
/** { group, light(scene, renderer): the light of that sky on whoever stands there; step(seconds), dispose() }. */
export const createLissHome = () => {
  const group = new Group(), sky = seaSky(), town = tideCity(); group.add(sky, town); let lit = null;
  return {
    group, sun: { at: [-4.6, 4.4, 2.6], colour: "#ffe6c4", much: 3.3 }, rim: { at: [3, 3, -4], colour: "#bfe0ff", much: 1.6 },
    light(scene, renderer) { const room = new Scene(), other = seaSky(), make = new PMREMGenerator(renderer); room.add(other); lit = make.fromScene(room, 0.03); scene.environment = lit.texture; scene.environmentIntensity = 0.8; make.dispose(); other.geometry.dispose(); other.material.dispose(); },
    step(seconds) { sky.material.uniforms.seconds.value = seconds; },
    dispose() { lit?.dispose(); const had = new Set(); group.traverse((one) => { if (one.isMesh) { had.add(one.geometry); had.add(one.material); } }); for (const one of had) one.dispose(); },
  };
};
