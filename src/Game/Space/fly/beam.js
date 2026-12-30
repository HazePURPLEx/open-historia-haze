/*! Open Historia — the beam of his ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same one in space (scene.js) and in the air of a world (land/guns.js).
import * as THREE from "three";
import { NOISE } from "../works/real/kit.js";

/** `set(beam, seconds, wide)`: `beam` is { from, to } or null; `wide`: how large the ship is that it comes from. */
export const createBeam = () => {
  const g = new THREE.PlaneGeometry(2, 1, 1, 1), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: { from: { value: new THREE.Vector3() }, to: { value: new THREE.Vector3() }, wide: { value: 1 }, seconds: { value: 0 }, path: { value: 1 } }, vertexShader: "uniform vec3 from, to; uniform float wide; varying vec2 q; void main() { q = vec2(position.x, position.y + .5); vec3 a = (viewMatrix * vec4(from, 1.)).xyz, b = (viewMatrix * vec4(to, 1.)).xyz; vec3 w = mix(a, b, q.y); w += normalize(cross(b - a, w)) * position.x * (.34 * wide + .0022 * -w.z); gl_Position = projectionMatrix * vec4(w, 1.); }",
    fragmentShader: `precision highp float; varying vec2 q; uniform float seconds, path; ${NOISE} void main() { float d = abs(q.x), n = cloudy(vec3(q.x * 2., q.y * path * .35 - seconds * 26., seconds * 3.), 3), heart = smoothstep(.2, .05, d), haze = exp(-d * 4.4) * (.55 + .7 * n) * smoothstep(1., .55, d); gl_FragColor = vec4(vec3(1., .92, .7) * heart * 1.2 + vec3(1., .36, .06) * haze * 1.5, 0.); }` });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 9; mesh.visible = false; return { mesh, set: (beam, seconds, wide = 1) => { mesh.visible = Boolean(beam); if (!beam) return; m.uniforms.from.value.copy(beam.from); m.uniforms.to.value.copy(beam.to); m.uniforms.path.value = beam.from.distanceTo(beam.to) / wide; m.uniforms.wide.value = wide; m.uniforms.seconds.value = seconds; }, dispose: () => { g.dispose(); m.dispose(); } };
};
