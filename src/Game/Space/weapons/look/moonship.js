/*! Open Historia — a moon that was built, as it would look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A sphere of grey plate, all of it made: panels from pole to pole, streets of small windows, a trench round its middle where ships dock, and one great
// round dish. Nothing stands out of it. It moves by what lies in the trench, which glows a little then. Made in kit.js's frame.
import * as THREE from "three";
import { BEAM, BOX, hull, lights, many, plain, shared, workOf } from "../../works/real/kit.js";
import { gunTowers } from "./gunTower.js";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";

// Its size; half the trench's height and how deep it goes; which way the dish looks, how wide it is (radians) and how deep.
const R = 0.95, GAP = 0.03, IN = 0.075, DISH = new THREE.Vector3(0.46, -0.44, 0.77).normalize(), WIDE = 0.37, DEEP = 0.13;
const vec = (v) => `vec3(${[v.x, v.y, v.z].map((one) => one.toFixed(5)).join(", ")})`;
// The panels: rows from pole to pole, each cut into as many as fit. `cut` gives which one a point lies in (xyz) and how far off its edges are, along and up.
const PANELS = `
  vec4 cutOf(float la, float lo, float rows, float long_, out vec2 edge) { float r = la / 3.14159265 * rows, row = floor(r), at = (row + .5) / rows * 3.14159265, many_ = max(5., floor(cos(at) * rows * 2. / (long_ * (.45 + 1.7 * dice(vec3(floor(row / 2.), rows, 5.)))))), c = fract(lo / 6.2831853 + .5 + .37 * step(.7, dice(vec3(row, rows, 1.)))) * many_, id = floor(c); edge = vec2((.5 - abs(fract(c) - .5)) / many_ * 6.2831853 * cos(at), (.5 - abs(fract(r) - .5)) / rows * 3.14159265); return vec4(row, id, rows, dice(vec3(row, id, rows))); }
  float line(float d, float wide, float px) { return (1. - smoothstep(wide - px * .5, wide + px, d)) * min(1., wide * 1.6 / px); }`;
const SKIN = `vec3 q_ = normalize(o); float la = asin(clamp(q_.y, -1., 1.)), lo = atan(q_.z, q_.x), px = max(length(fwidth(o)), .00002) / ${R}; vec2 e1, e2, e3;
  vec3 east = normalize(vec3(-q_.z, 0., q_.x)), north = cross(east, q_); if (north.y < 0.) north = -north;
  vec4 big = cutOf(la, lo, 18., 2.1, e1), mid = cutOf(la, lo, 72., 1.7, e2), low = cutOf(la, lo, 330., 1.6, e3); float near2 = 1. - smoothstep(.006, .028, px), near3 = 1. - smoothstep(.0016, .0075, px);
  float worn = cloudy(q_ * 9., 5), deck = step(.62, dice(vec3(floor(mid.xy / vec2(3., 4.)), 4.)));
  c = paint * (1. + (big.w - .5) * .2 + (mid.w - .5) * .17 * near2 + (low.w - .5) * .13 * near3 + (worn - .5) * .42); c *= 1. - .3 * step(.86, mid.w) * near2 - .16 * step(.9, big.w);
  c *= 1. - .62 * line(min(e1.x, e1.y), .0021, px); c *= 1. - .5 * near2 * line(min(e2.x, e2.y), .0009, px); c *= 1. - .32 * near3 * line(min(e3.x, e3.y), .00028, px);
  rough = clamp(.52 + (mid.w - .5) * .2 + (worn - .5) * .2, .25, 1.);
  f = normalize(f + mat3(1.) * (n * 0.) + ((mid.w - .5) * .05 * near2 + (low.w - .5) * .07 * near3) * normalize(cross(n, vec3(.3, .8, .2))) + ((dice(vec3(low.yx, 8.)) - .5) * .07 * near3) * normalize(cross(n, vec3(.8, .1, .4))));
  float town = smoothstep(.5, .72, cloudy(q_ * 5.3 + 4., 4)); vec2 e4; vec4 win = cutOf(la, lo, 1250., 1.3, e4); float on_ = step(1. - (.05 + .24 * town) * step(.4, dice(vec3(floor(win.xy / vec2(1., 9.)), 2.))) , win.w), dot2 = mix(.16, smoothstep(.0002, .0007, min(e4.x * .8, e4.y)), 1. - smoothstep(.0007, .0026, px));
  own += mix(vec3(.72, .87, 1.), vec3(.22, .56, 1.), step(.78, dice(vec3(win.yx, 6.)))) * on_ * dot2 * (.5 + 1.1 * dice(vec3(win.xy, 9.))) * 1.25;
  float row_ = line(abs(abs(la) - .055), .0012, px) + line(abs(abs(la) - .56), .0009, px) * .5; { float cut_ = min(abs(abs(la) - .53), abs(abs(la) - 1.12)); float in_ = 1. - smoothstep(.0085 - px, .0085 + px, cut_); c *= 1. - .72 * in_; own += vec3(.3, .6, 1.) * in_ * .2 * step(.55, dice(vec3(floor(lo * 240.), floor(la * 500.), 2.))); f = normalize(f + north * (1. - smoothstep(.0, .013, cut_)) * .25); }
  own += vec3(.6, .8, 1.) * row_ * step(.45, dice(vec3(floor(lo * 170.), sign(la), 3.))) * .55;`;
const cap = (a) => Math.asin(a / R);
// `push` in `set`: how hard it is moving, 0 to 1.
export const createMoonship = () => {
  const all = shared(), dice = sameDice(58), parts = [], push = { value: 0 }, own = { push }, skinned = (more, what = {}) => { const m = hull(all, { paint: [0.42, 0.43, 0.445], rough: 0.5, metal: 0.42, plates: 1, seams: 0, lamps: 0, grow: "0.", uniforms: own, ...what, more }); m.fragmentShader = m.fragmentShader.replace("void main()", `uniform float push; ${PANELS} void main()`); return m; };
  // The two halves, open where the dish lies.
  const lip = cap(GAP), skin = skinned(`if (dot(normalize(o), ${vec(DISH)}) > ${Math.cos(WIDE).toFixed(6)}) discard; ${SKIN}`), half = Math.PI / 2 - lip;
  parts.push(plain(new THREE.SphereGeometry(R, 256, 96, 0, Math.PI * 2, 0, half), skin), plain(new THREE.SphereGeometry(R, 256, 96, 0, Math.PI * 2, Math.PI / 2 + lip, half), skin));
  // The trench: its floor, and its two walls with the lit decks of the docks in them.
  const edge = R * Math.cos(lip), floor_ = R - IN, dock = `float lo = atan(o.z, o.x), px = length(fwidth(o)), deep = (length(o.xz) - ${floor_.toFixed(4)}) / ${(edge - floor_).toFixed(4)}; vec2 at_ = vec2(lo * 60., o.y * 90.); float bay = dice(vec3(floor(lo * 22.), sign(o.y), 1.)); c = paint * (.55 + .5 * dice(vec3(floor(at_), 2.)) + .3 * bay); c *= 1. - .5 * line(abs(fract(lo * 22.) - .5) / 22., .0016, px); shade = mix(.12, .7, smoothstep(.2, 1., deep)); vec2 w_ = vec2(lo * 420., o.y * 330. + deep * 40.), in2 = fract(w_) - .5; own += vec3(.66, .84, 1.) * step(.7, dice(vec3(floor(w_), 5.))) * mix(.2, smoothstep(.45, .2, max(abs(in2.x), abs(in2.y))), smoothstep(.006, .002, px)) * 1.1;`;
  const flat = (from, to, y, up) => { const g = new THREE.RingGeometry(from, to, 256, 2); g.rotateX(up ? -Math.PI / 2 : Math.PI / 2); g.translate(0, y, 0); return g; }, wall = skinned(dock, { paint: [0.27, 0.275, 0.285] });
  parts.push(plain(flat(floor_, edge, -GAP, true), wall), plain(flat(floor_, edge, GAP, false), wall), plain(new THREE.CylinderGeometry(floor_, floor_, GAP * 2, 256, 1, true), skinned(`${dock} own += vec3(.3, .6, 1.) * .34 * step(.78, bay) * smoothstep(.024, .012, abs(o.y)) + vec3(.14, .26, .46) * push * (.08 + .5 * smoothstep(.016, .0, abs(o.y))) * (.8 + .2 * wave(vec3(lo * 14. - seconds * .6, 0., 0.)));`, { paint: [0.2, 0.205, 0.215] })));
  // The dish: a wide shallow bowl of rings and leaves, a rim round it, and what it gathers on standing in its middle.
  const RIM = R * Math.sin(WIDE), LEVEL = R * Math.cos(WIDE), turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), DISH), put = (shape) => { shape.applyQuaternion(turn); return shape; }, into = `vec3 d_ = ${vec(DISH)}, s_ = normalize(cross(d_, vec3(0., 1., 0.))), u_ = cross(d_, s_); float wide_ = length(o - d_ * dot(o, d_)) / ${RIM.toFixed(5)}, round_ = atan(dot(o, u_), dot(o, s_)), px = length(fwidth(o)) / ${RIM.toFixed(5)};`;
  const bowl = []; for (let n = 0; n <= 48; n += 1) { const t = n / 48; bowl.push(new THREE.Vector2(RIM * t, LEVEL - DEEP * (1 - t * t) + 0.002)); } const lathe = (points, m) => parts.push(plain(put(new THREE.LatheGeometry(points, 180)), m));
  lathe(bowl, skinned(`${into} float leaf = round_ / 6.2831853 * 32., ring_ = wide_ * 9., t_ = dice(vec3(floor(leaf), floor(ring_), 3.)), t2 = dice(vec3(floor(leaf * 4.), floor(ring_ * 5.), 5.)); c = paint * (.86 + .22 * t_ + .16 * t2 * smoothstep(.02, .006, px)); c *= 1. - .55 * line(abs(fract(ring_ + .5) - .5) / 9., .0045, px) - .4 * line(abs(fract(leaf + .5) - .5) / 32. * 6.28 * wide_, .0035, px) * step(.17, wide_); c *= mix(.45, 1., smoothstep(.1, .3, wide_)); float hit = dot(normalize(n), sun) * .5 + .5 * dot(sun, normalize(p)); shade = mix(1., smoothstep(-.1, .55, hit + (wide_ - .5) * .4), .7); own += vec3(.35, .65, 1.) * line(abs(wide_ - .955), .006, px) * step(.5, dice(vec3(floor(leaf * 5.), 1., 1.))) * .7;`, { paint: [0.36, 0.37, 0.385], both: true }));
  lathe([[RIM + 0.022, LEVEL - 0.02], [RIM + 0.018, LEVEL + 0.006], [RIM + 0.004, LEVEL + 0.011], [RIM - 0.008, LEVEL + 0.006], [RIM - 0.012, LEVEL - 0.012]].map(([x, y]) => new THREE.Vector2(x, y)), skinned(`${into} c = paint * (.85 + .35 * dice(vec3(floor(round_ * 24.), 1., 2.))); c *= 1. - .5 * line(abs(fract(round_ * 24.) - .5) / 24., .003, px);`, { both: true, paint: [0.46, 0.47, 0.485] }));
  lathe([[0.0, 0.05], [0.006, 0.05], [0.009, 0.04], [0.01, 0.018], [0.028, 0.014], [0.034, 0.0], [0.052, -0.004]].map(([x, y]) => new THREE.Vector2(x, y + LEVEL - DEEP)), hull(all, { paint: [0.4, 0.41, 0.42], plates: 60, seams: 0.6, lamps: 4, both: true, grow: "0." }));
  // Low blocks on the plate, thickest along the trench, and the machinery inside that. None is higher than a hill would be on a moon.
  const blocks = [], pipes = [], docked = [];
  for (let n = 0; n < 9000; n += 1) { const lo = dice() * Math.PI * 2, la = (dice() < 0.55 ? lip + 0.012 + 0.1 * dice() ** 1.6 : Math.asin(dice() * 0.97) + lip) * (dice() < 0.5 ? 1 : -1), w = new THREE.Vector3(Math.cos(la) * Math.cos(lo), Math.sin(la), Math.cos(la) * Math.sin(lo)); if (Math.abs(la) < lip + 0.01 || w.dot(DISH) > Math.cos(WIDE + 0.04)) continue; const high = 0.001 + 0.005 * dice() ** 5; blocks.push({ at: w.clone().multiplyScalar(R + high * 0.3).toArray(), way: w.toArray(), spin: -lo, size: [0.0014 + 0.005 * dice() ** 3, high, 0.0014 + 0.009 * dice() ** 3] }); }
  for (let n = 0; n < 900; n += 1) { const lo = dice() * Math.PI * 2, side = dice() < 0.5 ? 1 : -1, r = floor_ + 0.008 + dice() * (IN - 0.026), tall = 0.004 + 0.012 * dice(); blocks.push({ at: [Math.cos(lo) * r, side * (GAP - tall / 2), Math.sin(lo) * r], turn: [0, -lo, 0], size: [0.004 + 0.014 * dice(), tall, 0.004 + 0.02 * dice()] }); }
  for (const y of [-0.019, 0.019]) for (let n = 0; n < 220; n += 1) { const a = (n / 220) * Math.PI * 2, b = ((n + 1) / 220) * Math.PI * 2, r = floor_ + 0.01; pipes.push({ at: [Math.cos(a) * r, y, Math.sin(a) * r], to: [Math.cos(b) * r, y, Math.sin(b) * r], thick: 0.0028 }); }
  const plate = hull(all, { paint: [0.4, 0.41, 0.425], rough: 0.5, metal: 0.4, plates: 70, seams: 0.5, lamps: 5, grow: "0." }); parts.push(many(BOX(), plate, blocks), many(BEAM(), plate, pipes));
  // Ships at the trench and round it, so small that its size can be seen.
  for (let n = 0; n < 60; n += 1) { const lo = dice() * Math.PI * 2, out = dice() < 0.6 ? 0.012 * dice() : 0.03 + 0.28 * dice() ** 2, y = (dice() - 0.5) * (out < 0.02 ? 0.03 : 0.5 * out + 0.03); docked.push({ at: [Math.cos(lo) * (R + out), y, Math.sin(lo) * (R + out)], size: 0.004 + 0.003 * dice(), tint: dice() < 0.7 ? [0.8, 0.92, 1.1] : [0.35, 0.62, 1.1] }); }
  // Gun towers in two rows, over the trench and under it, looking out.
  const towers = []; for (const one of [1, -1]) for (let n = 0; n < 16; n += 1) { const lo = ((n + (one > 0 ? 0 : 0.5)) / 16) * Math.PI * 2, la = one * (lip + 0.075), w = new THREE.Vector3(Math.cos(la) * Math.cos(lo), Math.sin(la), Math.cos(la) * Math.sin(lo)); if (w.dot(DISH) > Math.cos(WIDE + 0.06)) continue; towers.push({ at: w.clone().multiplyScalar(R - 0.001).toArray(), way: w.toArray(), spin: Math.PI / 2 - lo, size: 0.042 }); }
  parts.push(gunTowers(all, towers, { pale: 2.2 }), lights(all, docked));
  const work = workOf(all, parts, {}), { set } = work; work.set = ({ push: hard = 0, ...more }) => { push.value = hard; set(more); }; return work;
};
