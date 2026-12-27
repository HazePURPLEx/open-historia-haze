/*! Open Historia — how a black hole looks © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The gas that falls into one glows in a flat disc, and light bends so strongly round it that the far side of the disc is seen over the top and under the
// bottom, and every star behind it twice. Which way the light of each point of the picture came is worked out once, on the graphics card, by following it
// back round the hole (Schwarzschild's own sum), and kept in two pictures; after that a black hole costs hardly more than any other thing on the map.
// Lengths here are the hole's own: 1 is the edge nothing comes back from. Its dark is seen 2.6 wide, half across.
import * as THREE from "three";
import { NOISE } from "../works/real/kit.js";

const DARK = 2.598, HALF = 13, SIZE = 768, IN = 2.7, OUT = 10.5, RISE = (13 * Math.PI) / 180;
const PATH = `precision highp float; varying vec2 at; uniform float which;
  // (The eye is far off, and ${((RISE * 180) / Math.PI).toFixed(0)} degrees over the disc.)
  void main() {
    vec3 across = vec3(1., 0., 0.), eye = vec3(0., -${Math.cos(RISE).toFixed(6)}, ${Math.sin(RISE).toFixed(6)}), up = vec3(0., ${Math.sin(RISE).toFixed(6)}, ${Math.cos(RISE).toFixed(6)});
    vec2 b = at * ${HALF.toFixed(1)}; vec3 p = eye * 40. + across * b.x + up * b.y, v = -eye; vec3 turn = cross(p, v); float h2 = dot(turn, turn); vec4 hits = vec4(90., 90., 90., 90.); float got = 0., gone = 0.;
    for (int n = 0; n < 420; n++) {
      float r = length(p), step_ = clamp(r * .055, .02, 1.6); vec3 a = -1.5 * h2 * p / pow(r, 5.), half_ = v + a * step_ * .5, next = p + half_ * step_; float r1 = length(next); v = half_ - .75 * h2 * next / pow(r1, 5.) * step_;
      if (p.z * next.z < 0.) { vec2 on = mix(p, next, p.z / (p.z - next.z)).xy; if (got < .5) { hits.xy = on; got = 1.; } else if (got < 1.5) { hits.zw = on; got = 2.; } }
      p = next; if (r1 < 1.) { gone = 1.; if (got < .5) hits.xy = vec2(0.); if (got < 1.5) hits.zw = vec2(0.); break; } if (r1 > 46. && dot(p, v) > 0.) break;
    }
    vec3 to = normalize(v); gl_FragColor = which < .5 ? clamp(hits, -90., 90.) : vec4(dot(to, across), dot(to, up), dot(to, -eye), gone);
  }`;
const LOOK = `precision highp float; varying vec2 at; uniform sampler2D hits, ways; uniform float much, seconds, warm, seed, px; ${NOISE}
  float dice2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  // The disc at a point of it: how bright, and how much of what is behind it that hides. It goes round faster the nearer it is, in two turns of the same that take over from each other, or it would wind itself up.
  vec4 disc(vec2 q, float side) {
    float r = length(q); if (r < ${IN.toFixed(1)} || r > ${OUT.toFixed(1)}) return vec4(0.); float a = atan(q.y, q.x), quick = 1.5 / pow(r, 1.5) * 2.4, n = 0.;
    for (int k = 0; k < 2; k++) { float t = fract(seconds / 40. + float(k) * .5), b = a - quick * t * 40. * .16; vec3 p = vec3(cos(b) * 1.5, sin(b) * 1.5, r * 2.3 + seed + float(k) * 7.); float streak = cloudy(p, 5) * .62 + cloudy(vec3(p.xy * 2.6, r * 8. + seed), 4) * .38; n += streak * (1. - abs(t * 2. - 1.)); }
    float rim = smoothstep(${IN.toFixed(1)}, ${(IN + 0.5).toFixed(1)}, r) * smoothstep(${OUT.toFixed(1)}, 5.2, r), thick = rim * smoothstep(.24, .66, n + .16 * rim);
    // (What comes toward him is brighter, and bluer; what goes from him dimmer.)
    float v = .62 / sqrt(r - 1.) , toward = -(q.x / r) * v * ${Math.cos(RISE).toFixed(4)}, shift = sqrt(1. - v * v) / (1. - toward) * sqrt(1. - 1.2 / r), heat = clamp((2.05 + warm * .5) * pow(${IN.toFixed(1)} / r, .72) * mix(1., shift, .8), 0., 2.6);
    vec3 c = mix(vec3(.42, .075, .015), vec3(1., .36, .09), smoothstep(.35, .95, heat)); c = mix(c, vec3(1., .74, .42), smoothstep(.85, 1.45, heat)); c = mix(c, vec3(1., .95, .88), smoothstep(1.3, 2.2, heat));
    return vec4(c * pow(heat, 2.1) * thick * (.35 + 1.25 * n * n * 2.) * side, clamp(thick * 1.15, 0., .96));
  }
  // The stars behind it, seen by the way their light went.
  vec3 stars(vec3 to) { vec3 c = vec3(0.); vec2 q = to.xy / (1. + abs(to.z)) * 1.6 + seed; for (int k = 0; k < 2; k++) { vec2 g = q * (k == 0 ? 26. : 55.), id = floor(g); float d = dice2(id + float(k) * 31.); if (d > .8) { vec2 o = fract(g) - .5 - (vec2(dice2(id + 3.), dice2(id + 9.)) - .5) * .6; float f = max(fwidth(g.x), fwidth(g.y)), w = max(.1, f * .8); c += (1. - smoothstep(.12, .45, f)) * mix(vec3(1., .8, .6), vec3(.75, .86, 1.), dice2(id + 17.)) * exp(-dot(o, o) / (w * w)) * (d - .8) * 3.4; } } return c; }
  void main() {
    float b = length(at) * ${HALF.toFixed(1)}; if (b > ${(HALF - 0.05).toFixed(2)}) discard; vec4 hit = texture2D(hits, at * .5 + .5), way = texture2D(ways, at * .5 + .5);
    float dark = smoothstep(.35, .65, way.w), near = smoothstep(${(HALF * 0.62).toFixed(2)}, 3.4, b); vec3 c = stars(normalize(way.xyz)) * near * (1. - dark); float a = max(dark, near * .9);
    vec4 second = disc(hit.zw, .8), first = disc(hit.xy, 1.); c = c * (1. - second.a) + second.rgb; a = a + (1. - a) * second.a; c = c * (1. - first.a) + first.rgb; a = a + (1. - a) * first.a;
    // The thin bright line right round the dark: light that went round it more than once.
    float line = max(.035, 1.3 * fwidth(b)); c += vec3(1., .82, .6) * exp(-pow((b - ${(DARK + 0.03).toFixed(3)}) / line, 2.)) * .75 * min(1., .06 / line + .35) * (1. - first.a * .8);
    // And its own shine round it all.
    float glow = exp(-max(0., b - 2.4) * .42) * .1 * smoothstep(${HALF.toFixed(1)}, 7., b); c += vec3(1., .55, .25) * glow * (1. - dark); c = 1. - exp(-c * 1.25); c += (dice2(gl_FragCoord.xy * .013) - .5) / 255. * step(.004, c.r);
    gl_FragColor = vec4(max(c, 0.) * much, a * much);
  }`;

export const createHoles = (renderer, most = 24) => {
  const flat = new THREE.PlaneGeometry(2, 2), kinds = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false }, pair = [0, 1].map(() => new THREE.WebGLRenderTarget(SIZE, SIZE, kinds)); let worked = false;
  const bake = () => {
    const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, blending: THREE.NoBlending, uniforms: { which: { value: 0 } }, vertexShader: "varying vec2 at; void main() { at = position.xy; gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: PATH }), mesh = new THREE.Mesh(flat, m), stage = new THREE.Scene(), eye = new THREE.Camera(); mesh.frustumCulled = false; stage.add(mesh);
    pair.forEach((to, n) => { m.uniforms.which.value = n; renderer.setRenderTarget(to); renderer.render(stage, eye); }); renderer.setRenderTarget(null); m.dispose(); worked = true;
  };
  const group = new THREE.Group(), all = Array.from({ length: most }, () => {
    const m = new THREE.ShaderMaterial({ transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { hits: { value: pair[0].texture }, ways: { value: pair[1].texture }, much: { value: 1 }, seconds: { value: 0 }, warm: { value: 0.5 }, seed: { value: 0 }, wide: { value: new THREE.Vector2() }, roll: { value: 0 }, px: { value: 1 } }, fragmentShader: LOOK,
      vertexShader: "uniform vec2 wide; uniform float roll; varying vec2 at; void main() { at = position.xy; float c = cos(roll), s = sin(roll); vec2 q = mat2(c, s, -s, c) * position.xy; vec4 p = projectionMatrix * modelViewMatrix * vec4(0., 0., 0., 1.); gl_Position = p + vec4(q * wide * p.w, 0., 0.); }" });
    const mesh = new THREE.Mesh(flat, m); mesh.frustumCulled = false; mesh.visible = false; group.add(mesh); return { m, mesh };
  });
  return {
    group, order: (n) => { for (const { mesh } of all) mesh.renderOrder = n; },
    // `rows`: [{ one (holes.js), x, y (as everything on the map is placed), size: its dark in points of a picture of w by h, much }].
    draw: (rows, w, h, seconds) => {
      if (rows.length && !worked) bake();
      all.forEach(({ m, mesh }, n) => { const row = rows[n]; mesh.visible = Boolean(row); if (!row) return; const { uniforms: u } = m, half = (row.size / DARK) * HALF; mesh.position.set(row.x, row.y, 0); u.wide.value.set((half / w) * 2, (half / h) * 2); u.much.value = row.much; u.seconds.value = seconds; u.warm.value = row.one.warm; u.seed.value = (row.one.mass * 7.3) % 40; u.roll.value = row.one.roll; });
    },
    again: () => { worked = false; },
    dispose: () => { flat.dispose(); for (const one of pair) one.dispose(); for (const { m } of all) m.dispose(); },
  };
};
