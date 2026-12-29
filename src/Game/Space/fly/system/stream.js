/*! Open Historia — the sky while the hyperdrive is on © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Milky Way drawn out along his way, blue where he is going and amber beside him, with the far stars as thin lines in it. It lies behind every world. Like the lines of dust near his ship (fly/scene.js) it comes
// as he gets away from a world and is gone again as he slows down by the next: `much`, 0 to 1.
import * as THREE from "three";
import { ADDED, NOISE } from "../../works/real/kit.js";

// Which way the Milky Way lies and where its bright middle is, as seen from the Earth's path (the galaxy's north at longitude 180, latitude 30; its middle at 267, -5.5).
const BAND = new THREE.Vector3(-0.867, 0.497, -0.013).normalize(), HEART = new THREE.Vector3(-0.052, -0.096, 0.994).normalize();
const STREAM = `precision highp float; varying vec3 d; uniform float much, gone, dim; uniform mat3 turn; uniform vec3 band, heart; ${NOISE}
  void main() { vec3 n = normalize(turn * d); float off = acos(clamp(-n.z, -1., 1.)); vec2 q = n.xy / max(1e-4, length(n.xy)); float deep = log(max(off, .01)), a = atan(q.y, q.x) / 6.2831853 + .5; vec3 o = vec3(0.);
    // The band, smeared along his way: the light of one place of it lies over all it has come by.
    float sum = 0., gold = 0.; for (float k = 0.; k < 9.; k += 1.) { float t = off * (1. - .62 * much * k / 9.); vec3 p = vec3(q * sin(t), -cos(t)); p = p * turn; float b = dot(p, band), near = smoothstep(-.4, 1., dot(p, heart)), body = exp(-pow(abs(b) / mix(.12, .22, near), 1.5)); if (body < .02) continue; float rift = 1. - .75 * smoothstep(.48, .66, cloudy(p * 6. + 3., 3)) * exp(-pow(b / .09, 2.)); body *= rift * (.35 + 1.3 * cloudy(p * 15., 3)) * (1. - k / 12.); sum += body; gold += body * near; } sum /= 5.5; gold /= 5.5;
    float thread = cloudy(vec3(q * 26., deep * .9 + gone * .7), 4), fine = cloudy(vec3(q * 90., deep * 1.3 + gone), 3), hair = mix(1., .35 + 1.7 * thread * thread + .9 * (fine - .4), much);
    vec3 ahead = vec3(.34, .60, 1.), beside_ = vec3(1., .60, .22); float side = smoothstep(.25, 1.35, off); o += (mix(vec3(.55, .74, .95), vec3(1., .74, .40), clamp(gold / max(sum, .01), 0., 1.)) * .45 + mix(ahead, beside_, side) * .55) * sum * hair * .85;
    // A little of it where there is no band: a thin veil of the same two colours.
    o += mix(ahead * .6, beside_ * .5, side) * smoothstep(.42, .8, thread) * .10 * smoothstep(.06, .5, off);
    // The far stars as lines.
    for (float k = 0.; k < 2.; k += 1.) { float many = 100. + 80. * k, cell = floor(a * many), own = dice(vec3(cell, k, 3.)), two = dice(vec3(cell, k, 9.)), x = (fract(a * many) - .5) * 2. + (two - .5) * .8, t = fract(deep * (.34 + .2 * two) * -1. + gone * (.3 + .3 * own) + own * 7.), line = smoothstep(0., .22, t) * smoothstep(.7, .3, t), w = max(1., .012 / max(off, .01)); o += mix(mix(ahead, vec3(1.), .5), mix(beside_, vec3(1.), .45), side * two) * line * exp(-x * x * 30. / w) * step(.7, own) * own * own * .42 * smoothstep(.05, .4, off); }
    // Soft light where he is going, too faint to hide a world.
    o += ahead * exp(-off * 6.) * .10; o *= mix(vec3(1.), vec3(1.06, .92, .62), side); o = 1. - exp(-o * 1.6); gl_FragColor = vec4(o * much * dim + (dice(vec3(gl_FragCoord.xy, 5.)) - .5) / 255. * much, 0.); }`;

export const createStream = () => {
  const uniforms = { much: { value: 0 }, gone: { value: 0 }, dim: { value: 1 }, turn: { value: new THREE.Matrix3() }, band: { value: new THREE.Vector3() }, heart: { value: new THREE.Vector3() } }, own = new THREE.Matrix4();
  const material = new THREE.ShaderMaterial({ ...ADDED, side: THREE.BackSide, depthTest: false, uniforms, vertexShader: "varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: STREAM }), mesh = new THREE.Mesh(new THREE.SphereGeometry(8000, 32, 20), material); mesh.frustumCulled = false; mesh.renderOrder = -9.5; mesh.visible = false; let much = 0;
  return {
    mesh, get much() { return much; },
    /** `want`: how much of it there should be; `turn`: which way his ship points; `back`: from the sky's frame to the one he flies in (drive.js); `eye`; `calm`: he asked for less motion. */
    set: ({ want, turn, back, eye, dt, calm }) => {
      much += (want - much) * (1 - Math.exp(-(want < much ? 3 : 1.4) * dt)); if (want === 0 && much < 0.004) much = 0; mesh.visible = much > 0; if (!mesh.visible) return;
      mesh.position.copy(eye); uniforms.much.value = much; uniforms.gone.value += dt * much * (calm ? 0.08 : 0.8); uniforms.dim.value = calm ? 0.7 : 1; uniforms.turn.value.setFromMatrix4(own.makeRotationFromQuaternion(turn.clone().invert())); uniforms.band.value.copy(BAND).applyQuaternion(back); uniforms.heart.value.copy(HEART).applyQuaternion(back);
    },
    dispose: () => { mesh.geometry.dispose(); material.dispose(); },
  };
};
