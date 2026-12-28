/*! Open Historia — the light that rushes by on the way to another world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// It lies over the sky and the worlds and behind the ship: first a few streaks, then nothing else, while the days of the way are worked out and the next world is made ready.
import * as THREE from "three";
import { NOISE } from "../works/real/kit.js";

export const createRush = () => {
  const uniforms = { much: { value: 0 }, seconds: { value: 0 }, turn: { value: new THREE.Matrix3() }, calm: { value: 0 } }, own = new THREE.Matrix4();
  const material = new THREE.ShaderMaterial({ side: THREE.BackSide, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, premultipliedAlpha: true, uniforms, vertexShader: "varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `precision highp float; varying vec3 d; uniform float much, seconds, calm; uniform mat3 turn; ${NOISE}
      void main() { vec3 n = normalize(turn * d); float r = length(n.xy) / max(.02, 1. - n.z), a = atan(n.y, n.x) / 6.2831853 + .5, deep = -log(max(r, 1e-3)); vec3 o = vec3(0.);
        for (float n_ = 0.; n_ < 4.; n_ += 1.) { float many = 70. + 46. * n_, cell = floor(a * many), own = dice(vec3(cell, n_, 3.)), own2 = dice(vec3(cell, n_, 9.)), off = (fract(a * many) - .5) * 2., t = fract(deep * (.34 + .2 * own2) + seconds * (.55 + .5 * own) * (1. - .82 * calm) + own * 7.), line = smoothstep(0., .1, t) * smoothstep(.75, .2, t), thin = exp(-off * off * (5. + 26. * own2)); o += mix(vec3(1., .82, .6), vec3(.72, .86, 1.), own2) * line * thin * step(.56, own) * (.3 + .95 * own * own); }
        float haze = cloudy(vec3(n.xy / max(r, .02) * 2.4, deep * 1.6 + seconds * .8 * (1. - .82 * calm)), 5), mouth = exp(-r * 6.5); o = o * smoothstep(.02, .3, r) + mix(vec3(.02, .06, .13), vec3(.16, .1, .05), haze) * haze * smoothstep(1.7, .1, r) * .8 + vec3(1., .93, .82) * mouth * 1.1;
        float k = smoothstep(0., 1., much * 1.5 - .5 * smoothstep(0., 1.2, r) * (1. - much)); gl_FragColor = vec4((1. - exp(-o * 1.5)) * min(1., much * 1.4), k); }` });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(8000, 32, 20), material); mesh.frustumCulled = false; mesh.renderOrder = 60; mesh.visible = false;
  return {
    mesh,
    // `much`: how far it has come over all else, 0 to 1; `turn`: the way the ship points; `calm`: he asked for less motion.
    set: ({ much, turn, eye, seconds, calm }) => { mesh.visible = much > 0.002; if (!mesh.visible) return; mesh.position.copy(eye); uniforms.much.value = much; uniforms.seconds.value = seconds; uniforms.calm.value = calm ? 1 : 0; uniforms.turn.value.setFromMatrix4(own.makeRotationFromQuaternion(turn.clone().invert())); },
    dispose: () => { mesh.geometry.dispose(); material.dispose(); },
  };
};
