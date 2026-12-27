/*! Open Historia — the Great Library and the House of All Worlds, as they would look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Two moons that were made into something. The Library is a dark one with a great crack in it, and down both walls of the crack, terrace under terrace, the lit
// windows of its reading rooms. The House is one whose whole face is a single pale city, tallest at its top.
import * as THREE from "three";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { ADDED, BOX, hull, lights, many, NOISE, OVER, plain, SEEN, shared, VERTEX, workOf } from "./kit.js";

const BALL = 0.92;
const ball = () => new THREE.SphereGeometry(BALL, 192, 128);
const HILLS = `float bowl(vec3 q, float each) { vec3 i = floor(q), f = fract(q); float sum = 0.; for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) { vec3 b = vec3(float(x), float(y), float(z)), at = b + .2 + .6 * vec3(dice(i + b), dice(i + b + 9.), dice(i + b + 23.)); float r = .16 + .34 * dice(i + b + 41.), d = length(f - at) / r; if (dice(i + b + 57.) < each) sum += (d < 1. ? (d * d - .75) * .8 : .2 * exp(-(d - 1.) * 5.)) * r; } return sum; }
  float high(vec3 q) { return bowl(q * 3.2, .6) * .3 + bowl(q * 8., .55) * .13 + bowl(q * 19., .5) * .055 + cloudy(q * 7., 6) * .05; }`;

// The crack is walked into, a step at a time, from where the eye meets the moon: how wide it is by where along it one is, and how deep it goes.
export const createLibrary = () => {
  const all = shared(), m = new THREE.ShaderMaterial({ ...OVER, uniforms: all, vertexShader: VERTEX.replace("m = normalize(f);", "m = normalize(f); eyeIn = (inverse(modelMatrix) * vec4(eye, 1.)).xyz; sunIn = normalize(transpose(mat3(modelMatrix)) * sun);").replace("varying vec3 o", "uniform vec3 eye, sun; varying vec3 eyeIn, sunIn; varying vec3 o"),
    fragmentShader: `precision highp float; varying vec3 o, p, n, m, eyeIn, sunIn; uniform vec3 tint; uniform float much, built, seconds; ${NOISE} ${SEEN} ${HILLS}
    const float R = ${BALL.toFixed(3)};
    // How far one is outside the crack: below 0 is in it. It runs from pole to pole over the side towards him, bent as cracks are, and narrows as it goes down.
    float line(vec3 q) { float y = q.y / R; return q.x - .1 - .13 * sin(y * 2.3 + .6) - .055 * sin(y * 6.1) - .03 * (wave(vec3(y * 9., 1., 4.)) - .5) - .012 * (wave(vec3(y * 31., 1., 4.)) - .5); }
    float gap(vec3 q) { float y = q.y / R, deep = clamp((R - length(q)) / .62, 0., 1.), step_ = floor(deep * 15.) / 15., half_ = .205 * pow(max(0., 1. - y * y * 1.18), .75) * (1. - .8 * step_); return abs(line(q)) - (q.z > 0. ? half_ : -1.); }
    void main() { vec3 at = o, way = normalize(o - eyeIn), q = normalize(o); float open = gap(at); vec3 light; float room = step(1. - built, .001 + .999 * step(0., built));
      if (open >= 0.) { vec3 e = vec3(.004, 0., 0.); float h = high(q); vec3 g = vec3(high(q + e.xyy) - h, high(q + e.yxy) - h, high(q + e.yyx) - h) / .004; vec3 f = normalize(q - (g - q * dot(g, q)) * 1.0); float nl = dot(f, sunIn), day = max(nl, 0.) * smoothstep(-.03, .12, dot(q, sunIn)); vec3 c = mix(vec3(.17, .165, .16), vec3(.3, .285, .265), smoothstep(.3, .72, cloudy(q * 3.1, 6))) * (.82 + .36 * cloudy(q * 40., 3));
        light = tint * c * day * 2.5 + c * vec3(.045, .055, .075); float lip = exp(-open * 38.) * built; light += vec3(1., .56, .24) * lip * .1; 
        vec3 b = floor(q * 150.); float town = exp(-open * 13.) * step(.965, dice(b)) * built; light += vec3(1., .7, .4) * town * .55 * (1. - day); }
      else { float t = 0.; bool wall = false; for (int k = 0; k < 90; k++) { t += .0085; at = o + way * t; open = gap(at); if (open >= 0. || length(at) < R - .62) { wall = true; break; } } float deep = (R - length(at)) / .62, side = sign(line(at)); vec3 f = normalize(vec3(-side, 0., .25)); float floor_ = deep * 15., on = fract(floor_), along = at.y * 190.; vec3 id = vec3(floor(floor_ * 4.), floor(along), side); vec2 in_ = vec2(fract(floor_ * 4.), fract(along)) - .5; float far = fwidth(at.y) * 190.; far = min(far, 3.);
        float hall = dice(vec3(floor(floor_), floor(along / 11.), side)), lit = step(.42, dice(id)) * step(.24, hall), pane = mix(smoothstep(.46, .3, max(abs(in_.x), abs(in_.y))), .4, smoothstep(.4, 1.4, far)); vec3 warm = mix(vec3(1., .54, .2), vec3(1., .8, .52), dice(id + 5.)); float ledge = smoothstep(.16, .02, on), pier = smoothstep(.12, .03, abs(fract(along / 11.) - .5) * 2.);
        vec3 c = vec3(.2, .18, .16) * (.7 + .6 * dice(vec3(floor(along / 3.), id.x, 2.))); light = c * (tint * max(dot(f, sunIn), 0.) * smoothstep(.55, 0., deep) * 1.1 + vec3(1., .55, .25) * .22) + warm * lit * pane * (1. - ledge) * (1. - .8 * pier) * (.75 + .5 * hall) * 1.05 * step(deep, built * 1.02 - .02) + vec3(1., .66, .34) * ledge * .24 * built; light += vec3(1., .5, .2) * deep * deep * .55 * built; if (built < .02) light *= .4; }
      vec3 v = normalize(eyeIn - o); float edge = smoothstep(0., .06, dot(q, v)); gl_FragColor = vec4(seenAs(light) * much * edge, much * edge); }` });
  return workOf(all, [plain(ball(), m), lights(all, [[0.12, 0.2, 0.96], [0.2, -0.35, 0.93], [0.02, 0.62, 0.78]].map((at) => ({ at, size: 0.6, tint: [0.16, 0.085, 0.035], when: 1 })), { heart: 0.7, wide: 0.3, over: true })], {});
};

export const createHouse = () => {
  const all = shared(), dice = sameDice(122), stone = [0.66, 0.63, 0.57], streets = "vec3 g_ = normalize(o); float down_ = acos(clamp(g_.y, -1., 1.)), turn_ = atan(g_.z, g_.x) / 6.28319, w_ = .0035 + fwidth(down_), way_ = 0.; way_ += smoothstep(w_, 0., abs(fract(turn_ * 10. + .5) - .5) / 10. * 6.28 * sin(down_)); way_ += smoothstep(w_, 0., abs(fract(down_ * 5.) - .5) / 5.); way_ += .45 * smoothstep(w_, 0., abs(fract(turn_ * 40. + .5) - .5) / 40. * 6.28 * sin(down_)) * step(.35, down_); own += vec3(1., .66, .34) * min(way_, 1.3) * (1. - .85 * shade) * .8;", night = "shade = smoothstep(-.06, .16, dot(normalize(p - heart), toSun)); lamps_ *= 1. - .8 * shade;", ground = hull(all, { paint: [0.4, 0.38, 0.34], rough: 0.7, metal: 0.05, plates: 38, seams: 0.8, lamps: 42, grow: "o.y * .5 + .5", more: `${night} ${streets}` }), wall = hull(all, { paint: stone, rough: 0.55, metal: 0.05, plates: 70, seams: 0.5, lamps: 34, grow: "o.y * .5 + .42", more: night }), parts = [plain(ball(), ground)], rows = [], lamps = [];
  // Its towers: everywhere, but thickest and tallest round the top, and along great roads that run down from there.
  for (let n = 0; n < 26000; n += 1) {
    const up = 1 - 2 * ((n + 0.5) / 26000), a = n * 2.399963 + dice() * 0.02, r = Math.sqrt(1 - up * up), way = [Math.cos(a) * r, up, Math.sin(a) * r], down = Math.acos(up), road = Math.abs(((a / (Math.PI * 2)) * 10) % 1 - 0.5) < 0.05 / (0.3 + r), ring = Math.abs((down * 5) % 1 - 0.5) < 0.05; if ((road || ring) && down > 0.2) { if (dice() < 0.3) lamps.push({ at: way.map((v) => v * (BALL + 0.004)), size: 0.014, tint: [1, 0.74, 0.44], when: 0.6 }); continue; }
    const high = 0.005 + 0.016 * dice() ** 4 + (0.2 * Math.exp(-((down / 0.13) ** 2)) + 0.07 * Math.exp(-((down / 0.36) ** 2))) * dice() ** 2.4 + 0.03 * Math.exp(-((down - 0.72) ** 2) * 900) * dice(), wide = 0.003 + 0.007 * dice() ** 1.5; rows.push({ at: way.map((v) => v * (BALL + high * 0.45)), way, spin: Math.floor(dice() * 4) * 0.4, size: [wide, high, wide * (0.7 + 0.6 * dice())] });
  }
  parts.push(many(BOX(), wall, rows));
  // The spire in the middle of it, thin as a needle and a third as long as the moon is wide, and the light at its point.
  const spire = new THREE.LatheGeometry([[0.052, 0], [0.05, 0.05], [0.036, 0.06], [0.033, 0.13], [0.024, 0.14], [0.021, 0.24], [0.026, 0.246], [0.026, 0.254], [0.014, 0.262], [0.011, 0.4], [0.005, 0.42], [0.003, 0.56], [0.0008, 0.62]].map(([r, y]) => new THREE.Vector2(r, y)), 32); spire.translate(0, BALL - 0.01, 0);
  parts.push(plain(spire, wall), lights(all, [{ at: [0, BALL + 0.61, 0], size: 0.15, tint: [1.2, 1.05, 0.8], when: 1 }, ...lamps]));
  const air = new THREE.ShaderMaterial({ ...ADDED, side: THREE.BackSide, uniforms: all, vertexShader: VERTEX, fragmentShader: "varying vec3 o, p, n, m; uniform vec3 sun, eye, tint; uniform float much, built; void main() { vec3 f = normalize(n); float d = max(0., -dot(f, normalize(eye - p))), a = pow(min(1., d * 2.1), 3.) * smoothstep(-.25, .5, dot(f, sun)); gl_FragColor = vec4(vec3(.62, .74, .9) * tint * a * .34 * much * built, 0.); }" }), veil = plain(new THREE.SphereGeometry(BALL * 1.07, 96, 64), air); parts.push(veil);
  return workOf(all, parts, {});
};
