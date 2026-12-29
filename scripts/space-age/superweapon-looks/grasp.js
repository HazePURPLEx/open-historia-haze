/*! Open Historia — sketch of a superweapon: the Grasp © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Five jointed fingers on one palm, closed round a moon 200 km wide. Frame in km, the moon's middle at 0; made with its palm up, then leant.
import * as THREE from "three";
import { sameDice } from "../../../src/runtime/space/age/galaxyShape.js";
import { nozzle } from "../../../src/Game/Space/weapons/look/nozzle.js";
import { forge, IS, way } from "../../../src/Game/Space/weapons/look/forge.js";
import { crust, lump, plume } from "../../../src/Game/Space/weapons/look/rock.js";
import { many, NOISE, ADDED } from "../../../src/Game/Space/works/real/kit.js";
import { CALM, LIMB, limbSides, line, PALE, round, sections, stand, TRENCH, TURN } from "./parts.js";

const M = 0.03, FINGERS = 5, { add } = way, UP = [0, 1, 0], DOWN = [0, -1, 0];
const JOINTS = [[52, 146, 20, 17], [112, 122, 18, 17], [147, 48, 16, 15.5], [138, -34, 13.5, 13], [101, -92, 10.5, 10.5], [57, -78, 0.4, 0.5]];
const wayOf = (n) => ((n + 0.14) / FINGERS) * TURN;
const finger = (F, n) => {
  const a = wayOf(n), side = [-Math.sin(a), 0, Math.cos(a)], P = ([r, y, w, h]) => [Math.cos(a) * r, y, Math.sin(a) * r, w, h];
  for (let k = 1; k < JOINTS.length; k += 1) {
    const from = JOINTS[k - 1], to = JOINTS[k], last = k === JOINTS.length - 1, bulge = last ? 7 : 5, mid = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2], l = Math.hypot(...mid) || 1, half = [mid[0] + (mid[0] / l) * bulge, mid[1] + (mid[1] / l) * bulge, (from[2] + to[2]) / 2 * (last ? 1 : 1.06), (from[3] + to[3]) / 2 * (last ? 0.95 : 1.12)], rows = line([P([from[0], from[1], from[2] * 0.74, from[3] * 0.74]), P(half), P([to[0], to[1], to[2] * (last ? 1 : 0.74), to[3] * (last ? 1 : 0.74)])], 8), { rings, ways } = sections(rows, side, LIMB);
    F.loft(rings, last ? limbSides({ keel: PALE, low: PALE, high: PALE, slope: PALE, back: PALE }) : limbSides({ keel: { size: 190, is: IS.works, what: { machines: 0.4, panes: 0.2 } } }), [null, null]);
    // Rams on both flanks, and plates that ride over the joint.
    if (!last) for (const s of [-1, 1]) { const A = ways[1], B = ways[7], p = (g, h) => add(add(g.p, g.S, s * g.w * 1.02), g.N, h * g.h); F.pipe([p(A, -0.05), p(ways[4], -0.05)], 74, { many: 14, is: IS.works }); F.pipe([p(ways[4], -0.05), p(B, -0.05)], 46, { many: 14, is: IS.bright }); for (const g of [A, ways[4], B]) F.turned(p(g, -0.05), g.T, [[-40, 60], [-40, 110], [40, 110], [40, 60]], { many: 14, is: IS.works }); }
    if (!last) { const g = ways[4]; F.block(F.frame(add(g.p, g.N, g.h), g.T, g.N), 0, 0, 520, (g.w * 0.62) / M, -20, 46, { is: IS.blue, cut: 14 }); F.block(F.frame(add(g.p, g.N, g.h), g.T, g.N), -120, 0, 30, (g.w * 0.66) / M, 0, 58, { is: IS.red, cut: 3 }); F.block(F.frame(add(g.p, g.N, g.h), g.T, g.N), -60, 0, 30, (g.w * 0.66) / M, 0, 58, { is: IS.red, cut: 3 }); }
    if (!last) { const p = P(to), r = to[3] * 1.0 / M, w = to[2] * 1.22 / M; F.turned(add(p, side, -to[2] * 1.22), side, [[w * 0.08, 0.1, IS.works], [w * 0.08, r * 0.4, IS.bright], [0, r * 0.44, IS.works], [0, r * 0.62, IS.fire], [w * 0.03, r * 0.65, IS.works], [w * 0.05, r * 0.94, IS.plate], [w * 0.34, r, IS.works], [w * 0.38, r * 0.86, IS.works], [w * 0.62, r * 0.86, IS.plate], [w * 0.66, r, IS.bright], [w * 1.34, r, IS.plate], [w * 1.38, r * 0.86, IS.works], [w * 1.62, r * 0.86, IS.plate], [w * 1.66, r, IS.plate], [w * 1.95, r * 0.94, IS.works], [w * 1.95, r * 0.66, IS.works], [w * 1.97, r * 0.65, IS.fire], [w * 2, r * 0.62, IS.works], [w * 2, r * 0.44, IS.bright], [w * 1.92, r * 0.4, IS.works], [w * 1.92, 0.1]], { many: 40 }); }
  }
};
const palm = (F, dice) => {
  round(F, [[8, 118], [44, 122], [64, 136], [64, 141], [60, 143], [60, 151], [65, 153], [60, 170], [40, 180], [8, 182]], [{ size: 220, is: IS.works, what: { machines: 0.5, panes: 0.1 } }, { size: 260, is: IS.works, what: { machines: 0.3, panes: 0.3 } }, { size: 160, what: { panes: 0.6 } }, { ...TRENCH, out: UP }, { ...TRENCH }, { ...TRENCH, out: DOWN }, PALE, { size: 300, is: IS.blue, what: { panes: 0.3 } }, { size: 260, what: { machines: 0.34 } }, null], 56);
  // On its back: storeys, spires and the engines that carry it and its moon.
  round(F, [[0.1, 178], [34, 178], [31, 196], [22, 198], [20, 214], [11, 216], [9, 236], [0.1, 238]], [null, { size: 170, what: { panes: 0.7 } }, { size: 140, what: { machines: 0.4 } }, { size: 150, what: { panes: 0.7 } }, { size: 120, what: { machines: 0.4 } }, { size: 130, what: { panes: 0.7 } }, { size: 100 }, null], 24);
  F.mast(F.frame([0, 237, 0], [1, 0, 0], UP), 1500); for (let n = 0; n < 14; n += 1) { const a = (n / 14) * TURN; if (n % 2) F.mast(F.frame([Math.cos(a) * 38, 180, Math.sin(a) * 38], [1, 0, 0], UP), 640); else nozzle(F, [Math.cos(a) * 49, 180, Math.sin(a) * 49], way.unit([Math.cos(a) * 0.12, 1, Math.sin(a) * 0.12]), 235, true); }
  for (let n = 0; n < 42; n += 1) { const a = ((n + 0.5) / 42) * TURN; F.gun(F.frame([Math.cos(a) * 61.5, 163, Math.sin(a) * 61.5], [Math.cos(a), 0, Math.sin(a)], way.unit([Math.cos(a), 0.4, Math.sin(a)])), 60); }
  // The press in its middle, that bears down on the moon.
  F.turned([0, 124, 0], DOWN, [[0, 900, IS.works], [120, 900, IS.plate], [150, 760, IS.bright], [420, 760, IS.works], [440, 1000, IS.steel], [640, 1000, IS.works], [660, 780, IS.fire], [700, 780, IS.works], [860, 300]], { many: 48 });
};

export const GRASP = {
  stage: { place: "venus", bars: { air: 1, warmth: 1, water: 0, life: 0 }, R: 6052, high: 1250, at: { lng: 40, lat: 12 }, sun: [-0.2, 0.42, 0.88], eye: [192, 232, 455], look: [-2, -8, 0], lens: 46, wide: 330, stain: 60, below: [0.16, 0.12, 0.07] },
  make: (stage) => {
    const dice = sameDice(23), lean = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.42, 0.2, 0.5)), F = forge({ metre: M, dice, closed: true }); for (let n = 0; n < FINGERS; n += 1) finger(F, n); palm(F, dice); stand(stage, F, { pale: 1.2 }).quaternion.copy(lean);
    // The moon in it, and the fire that opens where it gives way.
    const shape = lump(dice, [97, 97, 97], [0.006, 0.008, 0.008], 260, 130), ground = stage.shaded(crust(stage.all, { low: [0.2, 0.19, 0.18], high: [0.38, 0.37, 0.35], bare: [0.5, 0.49, 0.47], much: -0.12, by: 0.06 }), "float nl = max(dot(f, sun), 0.)"), moon = new THREE.Mesh(shape, ground); moon.quaternion.copy(lean); moon.userData.solid = true; moon.frustumCulled = false; stage.body.add(moon);
    const tips = Array.from({ length: FINGERS }, (_, n) => { const a = wayOf(n), [r, y] = JOINTS.at(-1); return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r).normalize(); });
    const open = new THREE.Mesh(shape, new THREE.ShaderMaterial({ ...ADDED, uniforms: { tips: { value: tips } }, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, vertexShader: "varying vec3 o; void main() { o = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: `precision highp float; varying vec3 o; uniform vec3 tips[${FINGERS}]; ${NOISE}
      float rift(vec3 p) { vec3 i = floor(p), f = p - i, best = vec3(0.); float one = 9.; for (int n = 0; n < 27; n++) { vec3 g = vec3(float(n % 3), float((n / 3) % 3), float(n / 9)) - 1., c = i + g, q = g + .15 + .7 * vec3(dice(c), dice(c + 1.3), dice(c + 2.9)) - f; float d = dot(q, q); if (d < one) { one = d; best = q; } } float edge = 9.; for (int n = 0; n < 27; n++) { vec3 g = vec3(float(n % 3), float((n / 3) % 3), float(n / 9)) - 1., c = i + g, q = g + .15 + .7 * vec3(dice(c), dice(c + 1.3), dice(c + 2.9)) - f, to = q - best; if (dot(to, to) > .0001) edge = min(edge, dot(.5 * (q + best), normalize(to))); } return edge; }
      void main() { float near = 0.; for (int n = 0; n < ${FINGERS}; n++) near = max(near, exp(-acos(clamp(dot(o, tips[n]), -1., 1.)) * 2.3)); near = max(near, .55 * exp(-acos(clamp(o.y, -1., 1.)) * 1.7)); vec3 bend = (vec3(cloudy(o * 5., 5), cloudy(o * 5. + 11., 5), cloudy(o * 5. + 23., 5)) - .5) * 1.5; float rough = cloudy(o * 60., 5), a = rift(o * 2.4 + bend), b = rift(o * 6.5 + bend * 1.8), wa = .003 + .055 * near * near * (.4 + rough), wb = .002 + .05 * near * near; float hot = smoothstep(wa, wa * .2, a) * smoothstep(.16, .34, near) + .8 * smoothstep(wb, wb * .2, b) * smoothstep(.26, .5, near); vec3 l = mix(vec3(1.4, .28, .03), vec3(2.2, 1.2, .4), near) * hot * (.5 + rough) + vec3(1.2, .24, .03) * (exp(-a * 16.) + exp(-b * 20.) * near) * near * near * .8; gl_FragColor = vec4(1. - exp(-l * 1.3), 0.); }` })); open.quaternion.copy(lean); open.frustumCulled = false; open.renderOrder = 2; stage.body.add(open);
    const rows = [[], []]; for (let n = 0; n < 1500; n += 1) { const t = tips[Math.floor(dice() * FINGERS)].clone().add(new THREE.Vector3(dice() - 0.5, dice() - 0.5, dice() - 0.5).multiplyScalar(0.9)).normalize().multiplyScalar(99 + 70 * dice() ** 2.4).applyQuaternion(lean), big = 0.25 + 5 * dice() ** 12; rows[n % 2].push({ at: t.toArray(), turn: [dice() * 6, dice() * 6, dice() * 6], size: big }); }
    for (const list of rows) { const one = many(lump(dice, [1, 0.7, 0.9], [0.4, 0.2, 0.05], 10, 4), stage.shaded(crust(stage.all, { low: [0.13, 0.125, 0.12], high: [0.3, 0.29, 0.275], much: -0.1, by: 1.3 }), "float nl = max(dot(f, sun), 0.)"), list); one.userData.solid = true; stage.body.add(one); }
    const jets = plume(stage.all, Array.from({ length: 7 }, (_, n) => { const a = ((n * 2) / 14) * TURN; return { at: [Math.cos(a) * 50, 187, Math.sin(a) * 50], way: [Math.cos(a) * 0.12, 1, Math.sin(a) * 0.12], long: 150, wide: 15, from: 6.2, hot: 1.5 }; }), { hue: [0.2, 0.5, 1], speed: 3 }); jets.quaternion.copy(lean); stage.body.add(jets);
  },
};
