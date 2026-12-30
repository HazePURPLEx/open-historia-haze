/*! Open Historia — the air that glows round a ship as it comes down © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The air in front of a ship out of space is pressed together until it shines: bright close to the hull, then orange and a dull rose, and it is torn away backwards past whoever
// looks on from behind. Two parts: a sheath round the ship, and what streams past the camera. Both are light only, laid over the picture. Lengths are the ship's (fly/ships.js).
import * as THREE from "three";
import { ADDED, NOISE } from "../works/real/kit.js";

const HEAT = "vec3 hot(float t) { return mix(mix(vec3(.34, .05, .035), vec3(1., .30, .10), smoothstep(0., .45, t)), vec3(1., .86, .70), smoothstep(.45, 1., t)); }";
export const createGlow = () => {
  const all = { much: { value: 0 }, seconds: { value: 0 } }, group = new THREE.Group();
  // The sheath: a bell open to the rear, its narrow end just ahead of the nose. (`t`: 0 at its tip to 1 at its end.)
  const rows = 40, bell = new THREE.CylinderGeometry(1, 1, 1, 48, rows, true); { const at = bell.attributes.position, t_ = new Float32Array(at.count); for (let n = 0; n < at.count; n += 1) { const t = 0.5 - at.getY(n), a = Math.atan2(at.getZ(n), at.getX(n)), wide = 0.05 + 0.6 * Math.sqrt(t) + 0.55 * t * t; t_[n] = t; at.setXYZ(n, Math.cos(a) * wide * 1.15, Math.sin(a) * wide * 0.72, -0.62 + t * 2.7); } bell.setAttribute("t", new THREE.BufferAttribute(t_, 1)); bell.computeVertexNormals(); }
  const sheath = new THREE.ShaderMaterial({ ...ADDED, side: THREE.DoubleSide, uniforms: { ...all, eye: { value: new THREE.Vector3() } }, vertexShader: "attribute float t; varying float v; varying vec3 o, p, n; void main() { v = t; o = position; vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; n = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: `precision highp float; varying float v; varying vec3 o, p, n; uniform vec3 eye; uniform float much, seconds; ${NOISE} ${HEAT} void main() { float a = atan(o.y, o.x), edge = pow(1. - abs(dot(normalize(n), normalize(eye - p))), 1.6), run = o.z * 1.1 - seconds * 5.5; vec3 q = vec3(cos(a) * 2.2, sin(a) * 2.2, run * .55); float w = cloudy(q + vec3(0., 0., 3.), 5), s = cloudy(vec3(cos(a) * 7., sin(a) * 7., run * .22), 4), k = smoothstep(.30, .78, w * .6 + s * .5) * (.25 + .9 * edge) * smoothstep(1., .25, v) * smoothstep(0., .05, v); float t = clamp(1.05 - v * 1.25 + (w - .5) * .7, 0., 1.); gl_FragColor = vec4(hot(t) * k * much * 1.15, 0.); }` });
  const shell = new THREE.Mesh(bell, sheath); shell.frustumCulled = false; shell.renderOrder = 7; group.add(shell);
  // What goes by the camera, out from where he is heading: long torn tongues, thickest at the edge of the picture.
  const by = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { ...all, from: { value: new THREE.Vector2() }, wide: { value: 1 }, calm: { value: 0 } }, vertexShader: "varying vec2 q; void main() { q = position.xy; gl_Position = vec4(position.xy, 0., 1.); }",
    fragmentShader: `precision highp float; varying vec2 q; uniform vec2 from; uniform float much, seconds, wide, calm; ${NOISE} ${HEAT} void main() { vec2 d = (q - from) * vec2(wide, 1.); float r = length(d), a = atan(d.y, d.x), deep = log(max(r, .02)), go = seconds * (calm > .5 ? .25 : 1.); vec3 c = vec3(cos(a), sin(a), 0.);
      float bend = cloudy(vec3(c.xy * 1.6, deep * 1.1 - go * 1.3), 4) - .5, w = cloudy(vec3(c.xy * 3.2 + bend * .9, deep * 1.5 - go * 2.1), 5), s = cloudy(vec3(c.xy * 13. + bend * 3., deep * .8 - go * 2.6), 4), k = smoothstep(.36, .82, w * .62 + s * .46) * smoothstep(.22, 1.55, r), haze = smoothstep(.1, 1.7, r) * .5 + .12;
      vec3 o = hot(clamp(.22 + k * .75, 0., 1.)) * k * 1.05 + vec3(.62, .17, .075) * haze * (.55 + .7 * w); float hold = clamp(k * .75 + haze * .55, 0., .92); gl_FragColor = vec4((1. - exp(-o * 1.5)) * much, hold * much); }` });
  const flat = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), by), alone = new THREE.Scene(), eye = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), spot = new THREE.Vector3(); flat.frustumCulled = false; alone.add(flat);
  return {
    group, /** What it draws over the whole picture, to be made ready before. */ alone, eye,
    /** `at`: the ship's middle and `way` where it is going, as the camera's picture has them; `much`: how hot, 0 to 1. */
    set({ much, seconds, camera, at, way, long, calm }) { all.much.value = much; all.seconds.value = seconds; group.visible = much > 0.003; if (!group.visible) return; group.position.copy(at); group.quaternion.setFromUnitVectors(spot.set(0, 0, -1), way); group.scale.setScalar(long * 0.72); sheath.uniforms.eye.value.copy(camera.position); spot.copy(way).multiplyScalar(500).add(camera.position).project(camera); by.uniforms.from.value.set(Math.max(-1.5, Math.min(1.5, spot.x)), Math.max(-1.5, Math.min(1.5, spot.y))); by.uniforms.wide.value = camera.aspect; by.uniforms.calm.value = calm ? 1 : 0; },
    /** Over the whole picture, last of all. */
    over(renderer) { if (group.visible) renderer.render(alone, eye); },
    dispose() { bell.dispose(); sheath.dispose(); by.dispose(); flat.geometry.dispose(); },
  };
};
