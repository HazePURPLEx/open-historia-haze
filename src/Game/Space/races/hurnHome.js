/*! Open Historia — the canyon behind the Hurn who speak to him © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Rust red and windy, with fortresses cut into the rock: walls of a canyon one behind the other, each paler in the dust, with fires in the windows. It drifts with `seconds`.
import { BackSide, Group, Mesh, PMREMGenerator, Scene, ShaderMaterial, SphereGeometry } from "three";
import { NOISE } from "./tide.js";

const canyon = () => new Mesh(new SphereGeometry(60, 48, 32), new ShaderMaterial({ side: BackSide, depthWrite: false, uniforms: { seconds: { value: 0 } }, vertexShader: "varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: `varying vec3 d; uniform float seconds; ${NOISE}
  float cl(vec3 p) { return wave_(p) * .5 + wave_(p * 2.03) * .25 + wave_(p * 4.1) * .13 + wave_(p * 8.3) * .07 + wave_(p * 16.) * .05; }
  // How high the rock of a wall stands at a place along it: steps of flat tops, with a fortress here and there whose towers are straight.
  float top(float a, float k, out float fort) { float r = cl(vec3(a * 2.2 + k * 7.3, k * 3.1, .5)), step_ = floor(r * 7.) / 7. + .06 * smoothstep(.0, .3, fract(r * 7.)); float place = smoothstep(.56, .62, wave_(vec3(a * 1.7 + k * 5.7, k * 9., 2.))), wide = 15. + 3. * k, n = floor(a * wide), u = abs(fract(a * wide) - .5) * 2., t = dice_(vec3(n, k, 3.)), broad = .45 + .4 * dice_(vec3(n, k, 7.)); fort = place * step(.2, t) * step(u, broad); float horn = pow(max(0., 1. - abs(u - broad * .82) / .16), 1.6); return step_ * .62 + .012 * cl(vec3(a * 60., k, 1.)) + fort * (.035 + .11 * t * (1. - .5 * u / broad) + .055 * horn); }
  void main() {
    vec3 n = normalize(d); float a = atan(n.x, -n.z), h = n.y; vec3 low = vec3(.36, .150, .070), sun = normalize(vec3(-.42, .16, -.9)); float s = max(0., dot(n, sun));
    vec3 c = mix(low, vec3(.115, .062, .060), pow(smoothstep(-.02, .75, h), .55)); float w = cl(vec3(a * 2.4 - seconds * .02, h * 9., 4.)); c *= .78 + .55 * smoothstep(.3, .75, w); c += vec3(1., .46, .16) * (.38 * pow(s, 9.) + 1.6 * smoothstep(.9988, .9993, s));
    for (int i = 0; i < 5; i += 1) {
      float k = float(i), far = 1. - k / 4.4, fort, y = top(a * (1. + .22 * far) + k * 1.9, k, fort) * (.62 - .10 * k) - .10 - .085 * k + .07 * far, in_ = smoothstep(.0022, -.0022, h - y); if (in_ <= 0.) continue; float under = y - h;
      float band = cl(vec3(a * 3., h * (34. + 9. * k) + .6 * cl(vec3(a * 9., k, 2.)), k)), crack = cl(vec3(a * 46., h * 7., k + 5.)); vec3 rock = mix(vec3(.17, .062, .034), vec3(.40, .165, .080), smoothstep(.3, .7, band)) * (.55 + .75 * crack); rock *= mix(1., .34, smoothstep(.0, .22, under)) * (.65 + .8 * s); rock = mix(rock, vec3(.045, .032, .032) * (.6 + crack), fort * smoothstep(.13, .06, under));
      vec2 q = vec2(a * (120. - 8. * k), h * (46. + 3. * k)), cell = floor(q); q.x += .7 * dice_(vec3(cell.y, k, 4.)); cell = floor(q); vec2 o = abs(fract(q) - .5); float lit = step(.80, dice_(vec3(cell, k))) * fort * smoothstep(.13, .09, o.x + .12 * max(0., fract(q.y) - .5)) * smoothstep(.36, .30, o.y) * smoothstep(.006, .016, under) * step(under, .115), flick = .75 + .25 * sin(seconds * (2. + 3. * dice_(vec3(cell, 8.))) + cell.x);
      rock = mix(rock, low * (.72 + .5 * pow(s, 4.)), pow(far, 1.5) * .74); rock += vec3(1.5, .52, .10) * lit * flick * (1. - .55 * far); c = mix(c, rock, in_);
    }
    float dust = cl(vec3(a * 5. - seconds * .10, h * 14. - seconds * .01, seconds * .03)); c = mix(c, low * 1.08, smoothstep(.12, -.30, h) * (.35 + .6 * dust)); c = mix(c, vec3(.11, .05, .032), smoothstep(-.22, -.5, h));
    gl_FragColor = vec4(c, 1.); \n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }` }));

/** { group, eye: from where they are seen, light(scene, renderer), step(seconds), dispose() }: as lissHome.js. */
export const createHurnHome = () => {
  const group = new Group(), sky = canyon(); group.add(sky); let lit = null;
  return {
    group, eye: { at: [0.28, 1.72, 3.05], to: [0.02, 2.02, 0] }, sun: { at: [-3.4, 3.4, 3.4], colour: "#ffd2a4", much: 4.6 }, rim: { at: [2.6, 3.2, -3.4], colour: "#ff7a3a", much: 5.5 },
    light(scene, renderer) { const room = new Scene(), other = canyon(), make = new PMREMGenerator(renderer); room.add(other); lit = make.fromScene(room, 0.03); scene.environment = lit.texture; scene.environmentIntensity = 2.6; make.dispose(); other.geometry.dispose(); other.material.dispose(); },
    step(seconds) { sky.material.uniforms.seconds.value = seconds; }, dispose() { lit?.dispose(); sky.geometry.dispose(); sky.material.dispose(); },
  };
};
