/*! Open Historia — what is behind those who speak to him, for the peoples with a found body © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A sky and what stands before it, in four rows one behind the other, each paler in the air between. One drawing for all of them; HOMES says how each people's looks: `kind` 0 a bazaar of domes and towers, 1 a wood of
// great trees, 2 a hall of ribs with a window on the stars, 3 a city of straight towers, 4 a hive. (The Liss and the Hurn have their own: lissHome.js, hurnHome.js.)
import { BackSide, Color, Group, Mesh, PMREMGenerator, Scene, ShaderMaterial, SphereGeometry, Vector3 } from "three";
import { NOISE } from "./tide.js";

const home = (kind, low, high, stands, light, sun, more) => Object.freeze({ kind, low, high, stands, light, sun, ...more });
export const HOMES = Object.freeze({
  // (Dusk over the desert, dark bronze and brass, orange lamps.)
  kessari: home(0, "#b06a2c", "#1c2a44", "#3a2616", "#ff8a2a", "#ffc27a", { eye: { at: [0.15, 1.95, 4.3], to: [0.12, 1.62, 0] }, key: { colour: "#ffd9ac", much: 2.6 }, rim: { colour: "#ff9a48", much: 3 } }),
  velune: home(2, "#8a5a44", "#3a3058", "#2a2240", "#ffb860", "#ffd9a0", { eye: { at: [0.3, 1.95, 4.4], to: [0.3, 1.6, 0] }, key: { colour: "#ffe6c4", much: 2.6 }, rim: { colour: "#f0a63c", much: 3 } }),
  ennu: home(2, "#0a0c0f", "#040506", "#15181b", "#cfe3ea", "#dfeef2", { eye: { at: [0.2, 2.1, 4.2], to: [0.25, 1.95, 0] }, key: { at: [1.6, 3.6, 4], colour: "#e6eef0", much: 2 }, rim: { colour: "#bcd2da", much: 3 } }),
  green: home(1, "#7f9a5a", "#c8d6a0", "#2a3a1e", "#ffe9a8", "#fff2c4", { eye: { at: [0.12, 1.72, 3.3], to: [0, 1.5, 0] }, key: { colour: "#fff0cc", much: 2.8 }, rim: { colour: "#d8f0a8", much: 2.6 } }),
  violet: home(2, "#0c0e16", "#05060b", "#1a1c28", "#8fa8e8", "#c4d0f4", { eye: { at: [0.3, 1.72, 3.5], to: [0.28, 1.5, 0] }, key: { colour: "#dfe4f4", much: 2.6 }, rim: { colour: "#8f9ce8", much: 3.4 } }),
  ordin: home(3, "#8d989c", "#39444a", "#4a5256", "#eaf6ff", "#f4fbff", { eye: { at: [0.3, 1.8, 5.2], to: [0.3, 1.5, 0] }, key: { colour: "#f2f6f8", much: 2.6 }, rim: { colour: "#cfe6f0", much: 3 } }),
  naiun: home(1, "#0e2c46", "#3f86a8", "#0c1a30", "#7cd8f5", "#a8e6f8", { leaves: ["#14283f", "#57639a"], eye: { at: [0.3, 1.9, 4.4], to: [0.2, 1.62, 0] }, key: { colour: "#e2f0f6", much: 3.6 }, rim: { colour: "#7cd8f5", much: 3.4 } }),
  // (They have no home: a wet wood where they lie in camp.)
  orrukai: home(1, "#5d665c", "#8a9390", "#2e3628", "#c4d6dc", "#dfe8e4", { leaves: ["#2c3526", "#5b6650"], eye: { at: [0.35, 2.05, 4.3], to: [0.28, 1.72, 0] }, key: { colour: "#eef3ee", much: 3 }, rim: { colour: "#8fc4ec", much: 3 } }),
  ouranth: home(2, "#6a5636", "#3a3444", "#4e4230", "#ffe2a0", "#fff8ea", { eye: { at: [0.3, 2.9, 6.6], to: [0.1, 2.5, 0] }, key: { colour: "#fff6e4", much: 2.4 }, rim: { colour: "#d9c8f6", much: 3 } }),
  thrum: home(4, "#1a0c08", "#080403", "#24140e", "#e2401c", "#ff7a3a", { eye: { at: [0.3, 1.7, 5.4], to: [0.35, 1.25, 0] }, key: { colour: "#ffc9a4", much: 2.4 }, rim: { colour: "#e2401c", much: 4 } }),
});

const LEAVES = ["#40592f", "#7c9440"], shell = ({ kind, low, high, stands, light, sun, leaves = LEAVES }) => new Mesh(new SphereGeometry(60, 48, 32), new ShaderMaterial({ side: BackSide, depthWrite: false, defines: { KIND: kind }, uniforms: { shade: { value: new Color(leaves[0]) }, leaf: { value: new Color(leaves[1]) }, low: { value: new Color(low) }, high: { value: new Color(high) }, stands: { value: new Color(stands) }, light: { value: new Color(light) }, sunny: { value: new Color(sun) }, way: { value: new Vector3(-0.46, 0.2, -0.87).normalize() } },
  vertexShader: "varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: `varying vec3 d; uniform vec3 shade, leaf, low, high, stands, light, sunny, way; ${NOISE}
  float cl(vec3 p) { return wave_(p) * .5 + wave_(p * 2.03) * .25 + wave_(p * 4.1) * .13 + wave_(p * 8.3) * .07 + wave_(p * 16.) * .05; }
  float edge(float x, float w) { return smoothstep(-w, w, x); }
  // How far inside what stands there a point is (above 0: in it), in row k, and where on it: x across, 0 its middle, y up from its foot.
  float in_(float a, float h, float k, out vec2 at, out vec3 its) {
  #if KIND == 0
    float wide = 5.5 + 2.2 * k, n = floor(a * wide), u = (fract(a * wide) - .5) * 2.; its = vec3(dice_(vec3(n, k, 3.)), dice_(vec3(n, k, 7.)), dice_(vec3(n, k, 11.)));
    float foot = .02 + .05 * k + .16 * its.x, w = .5 + .4 * its.y, r = w / wide * .5, x = u / wide * .5, body = min(foot - h, r * .92 - abs(x)), dome = r * r - x * x - (h - foot) * (h - foot) * (its.z > .5 ? .55 : 1.3), thin = r * .1 * (1. - smoothstep(foot + r * .8, foot + r * 2.4, h)) - abs(x) , tower = its.z > .72 ? min(foot + .16 - h, .008 - abs(x - r * 1.2)) : -1.; at = vec2(x / r, h); its.z = step(foot, h);
    return max(max(body, dome * 4.), max(h < foot + r * 2.4 ? thin : -1., tower));
  #elif KIND == 1
    float wide = 3.4 + 1.9 * k, bend = .05 * (cl(vec3(a * 2., h * 2., k)) - .5), n = floor((a + bend) * wide), u = (fract((a + bend) * wide) - .5) * 2.; its = vec3(dice_(vec3(n, k, 3.)), dice_(vec3(n, k, 7.)), 0.); float w = .10 + .22 * its.x; w *= 1. + 1.4 * smoothstep(.02, -.25, h) + .7 * smoothstep(.35, .8, h); at = vec2((u - .5 * (its.y - .5)) / w, h);
    float trunk = (w - abs(u - .5 * (its.y - .5))) / wide, crown = cl(vec3(a * 6. + k * 9., h * 7., k)) - .62 + .55 * smoothstep(.22, .75, h) - .07 * k, bush = cl(vec3(a * 11. + k * 5., h * 13., k + 4.)) - .52 - (h + .10 - .03 * k) * 3.; its.z = step(trunk, max(crown, bush) * .2); return max(trunk, max(crown, bush) * .2);
  #elif KIND == 3
    float wide = 7. + 3. * k, n = floor(a * wide), u = (fract(a * wide) - .5) * 2.; its = vec3(dice_(vec3(n, k, 3.)), dice_(vec3(n, k, 7.)), dice_(vec3(n, k, 11.))); float foot = .06 + .05 * k + .34 * its.x * its.x, w = .62 + .28 * its.y; at = vec2(u / w, h); return min(foot - h, (w - abs(u)) / wide * .5);
  #else
    at = vec2(0.); its = vec3(0.); return -1.;
  #endif
  }
  void main() {
    vec3 n = normalize(d); float a = atan(n.x, -n.z), h = n.y, s = max(0., dot(n, way)); vec3 c = mix(low, high, pow(smoothstep(-.05, .7, h), .6));
  #if KIND == 2
    // (A dark hall of ribs; between two of them the window.)
    float open = smoothstep(.62, .60, abs(a + .1)) * smoothstep(.52, .50, abs(h - .14)); vec3 g = floor(n * 190.); float star = step(.9965, dice_(g)) * dice_(g + 3.); vec3 out_ = high * .6 + light * star * 1.7 + light * .16 * cl(n * 3.) * cl(n * 5. + 2.); float rib = abs(fract(a * 5.2 + .5) - .5) / 5.2, bar = smoothstep(.016, .013, rib);
    float seam = smoothstep(.004, .0, abs(abs(h - .14) - .535)) + smoothstep(.003, .0, abs(fract(h * 6.) - .5) / 6.) * .25; vec3 wall = stands * (.35 + .5 * cl(vec3(a * 3., h * 9., 1.))) * (1. - .5 * smoothstep(.0, .9, abs(a))); c = mix(wall, out_, open * (1. - bar)); c = mix(c, stands * .55, bar * open); c += light * (seam * .5 * (1. - open) + .8 * smoothstep(.02, .0, abs(rib - .017)) * open * .12);
    c = mix(c, stands * .3, smoothstep(-.2, -.5, h));
  #elif KIND == 4
    // (Walls that were eaten hollow: holes in holes, and what glows is behind them.)
    c = low * .5;
    for (int i = 3; i >= 0; i -= 1) { float k = float(i), hole = cl(vec3(n * (3.2 + 1.5 * k) + k * 7.)) - .47 - .035 * k, rough = cl(n * 26. + k); vec3 wall = stands * (.35 + 1.1 * rough) * (1. - .16 * k); wall += light * .8 * smoothstep(.05, .0, abs(hole)) * smoothstep(.4, .7, rough); c = mix(c + light * .05 * k, wall, smoothstep(.012, -.012, hole)); }
    c *= .5 + .7 * s;
  #else
    c += sunny * (.42 * pow(s, 7.) + .22 * pow(s, 40.)); c *= .86 + .3 * cl(vec3(a * 2., h * 8., 4.));
    for (int i = 4; i >= 0; i -= 1) {
      float k = float(i), far = k / 4.6; vec2 at; vec3 its; float on = in_(a + k * 2.37, h + .10 - .012 * k, k, at, its), inside = edge(on, .0016); if (inside <= 0.) continue;
      vec3 b = stands * (.5 + .9 * cl(vec3(at.x * 3. + k, h * 30., k))) * (.55 + .75 * smoothstep(.9, -.8, at.x) * (.4 + s)), mist = mix(low, sunny, .35 * pow(s, 3.)) * .9;
    #if KIND == 1
      b = mix(b, mix(shade, leaf, cl(vec3(a * 60., h * 60., k))) * (.6 + s), its.z);
    #else
      vec2 q = vec2(at.x * 4., h * (KIND == 0 ? 52. : 78.)), cell = floor(q), o = abs(fract(q) - .5); float lit = step(KIND == 0 ? .72 : .45, dice_(vec3(cell, k + its.x * 40.))) * smoothstep(.30, .22, o.x) * smoothstep(.34, .26, o.y) * step(abs(at.x), .86) * (KIND == 0 ? 1. - its.z : 1.);
      if (KIND == 0) b = mix(b, mix(vec3(.05, .13, .30), vec3(.42, .25, .09), step(.5, its.y)) * (.45 + 1.1 * smoothstep(.8, -.6, at.x)), its.z * .85);
      b += light * lit * (KIND == 0 ? 1.1 : .55) * (1. - .45 * far);
    #endif
      c = mix(c, mix(b, mist, pow(far, .8) * .82), inside);
    }
    c = mix(c, stands * .45, smoothstep(-.16, -.42, h) * .9);
  #endif
    gl_FragColor = vec4(c, 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }` }));

/** { group, eye, sun, rim, light(scene, renderer), step(), dispose() }: as lissHome.js. `id`: of HOMES. It is seen out of focus, as it would be behind somebody who stands near. */
export const createHomeBehind = (id) => {
  const how = HOMES[id]; let lit = null;
  return {
    group: new Group(), eye: how.eye, sun: { at: [-3, 3.2, 3.8], ...how.key }, rim: { at: [2.8, 3, -3.4], ...how.rim },
    light(scene, renderer) { const room = new Scene(), sky = shell(how), make = new PMREMGenerator(renderer); room.add(sky); lit = make.fromScene(room, 0, 0.1, 100, { size: 1024 }); scene.environment = scene.background = lit.texture; scene.backgroundBlurriness = how.soft ?? 0.1; scene.backgroundIntensity = how.shows ?? 0.8; scene.environmentIntensity = how.kind === 2 || how.kind === 4 ? 6 : 2; make.dispose(); sky.geometry.dispose(); sky.material.dispose(); },
    step() {}, dispose() { lit?.dispose(); },
  };
};
