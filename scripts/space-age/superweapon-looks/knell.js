/*! Open Historia — sketch of a superweapon: the Knell © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A tuning fork 200 km high, with two arms, two towers pointed at the ground. Frame in km, y up.
import * as THREE from "three";
import { sameDice } from "../../../src/runtime/space/age/galaxyShape.js";
import { nozzle } from "../../../src/Game/Space/weapons/look/nozzle.js";
import { forge, IS, way } from "../../../src/Game/Space/weapons/look/forge.js";
import { CALM, LIMB, limbSides, line, PALE, round, sections, stand, TRENCH, TURN } from "./parts.js";

const M = 0.012, UP = [0, 1, 0], DOWN = [0, -1, 0], APART = 23, { add } = way;
// A prong's cross-section: a slab, its inner face (y -1) sunk between two rails, a deep groove down each flank and one down its back.
const SLAB = [[-0.6, -1], [-0.6, -0.7], [0.6, -0.7], [0.6, -1], [0.92, -1], [1, -0.86], [1, -0.4], [0.8, -0.34], [0.8, 0.14], [1, 0.2], [1, 0.6], [0.7, 1], [0.24, 1], [0.24, 0.66], [-0.24, 0.66], [-0.24, 1], [-0.7, 1], [-1, 0.6], [-1, 0.2], [-0.8, 0.14], [-0.8, -0.34], [-1, -0.4], [-1, -0.86], [-0.92, -1]];
const fork = (F, dice) => {
  const leg = [[-104, 7.4, 0.5], [-95, 8, 2.6], [-83, 8.4, 5.2], [-60, 9.2, 5.8], [-36, 10, 6.4], [-12, 10.8, 7], [8, 11.6, 7.6], [24, 12, 8]], arc = Array.from({ length: 9 }, (_, n) => { const a = Math.PI * (1 - (n + 1) / 10); return [Math.cos(a) * APART, 24 + Math.sin(a) * APART, 0, 12, 8]; }), rows = [...leg.map(([y, w, h]) => [-APART, y, 0, w, h]), ...arc, ...[...leg].reverse().map(([y, w, h]) => [APART, y, 0, w, h])], { rings, ways } = sections(rows, [0, 0, 1], SLAB);
  const inner = { ...TRENCH, size: 130, what: { panes: 0.1, vents: 0.3, machines: 0.3, layers: 0.2 } }, rail = { ...PALE, size: 1500, long: 1.4 }, dark = { size: 430, long: 1.6, is: IS.blue, city: 0.3, what: { panes: 0.3, vents: 0.05, machines: 0.08, layers: 0.3 } }, plate = { size: 430, long: 1.6, what: { panes: 0.22, vents: 0.05, machines: 0.12, layers: 0.3 } }, half = [{ ...TRENCH }, rail, rail, dark, { ...TRENCH }, { ...TRENCH, size: 110 }, { ...TRENCH }, plate, dark, plate, { ...TRENCH }];
  const sides = [{ ...TRENCH }, inner, half[0], rail, rail, dark, half[4], half[5], half[6], plate, dark, plate, half[10], { ...TRENCH, size: 110 }, half[10], plate, dark, plate, half[6], half[5], half[4], dark, rail, rail];
  const outs = (g) => { const S = g.S, s = g.S.map((v) => -v), N = g.N, n = g.N.map((v) => -v); return [S, n, s, null, null, null, N, S, n, null, null, null, s, N, S, null, null, null, n, s, N, null, null, null]; };
  for (let k = 1; k < rings.length; k += 1) { const o = outs(ways[k]); F.loft([rings[k - 1], rings[k]], sides.map((one, i) => ({ ...one, ...(o[i] ? { out: o[i] } : {}) })), [null, null]); }
  // On the inner faces the hammers: bright bars across, a light behind each, closer together to the ends.
  for (const side of [-1, 1]) for (let y = -97; y < 16; y += 2.6 + (y + 97) * 0.022) { let k = 1; while (k < leg.length - 1 && leg[k][0] < y) k += 1; const [a, b] = [leg[k - 1], leg[k]], t = (y - a[0]) / (b[0] - a[0]), w = a[1] + (b[1] - a[1]) * t, h = a[2] + (b[2] - a[2]) * t, G = F.frame([side * (APART - h * 0.7), y, 0], [0, 0, 1], [-side, 0, 0]); F.block(G, 0, 0, (w * 1.16) / M, 70, 0, (h * 0.2) / M, { is: IS.bright, cut: 8 }); F.block(G, 0, 66, (w * 1.1) / M, 46, 0, 40, { is: IS.fire, cut: 2 }); }
  // Collars that hold the towers, and stays between them and the bow.
  for (const s of [-1, 1]) for (const [y, w, h] of [[-80, 8.7, 5.5], [-46, 9.9, 6.4], [-8, 11.1, 7.4]]) { const G = F.frame([s * APART, y, 0], [1, 0, 0], UP); for (const [x, z, a, b] of [[0, 1, h * 2 + 1.4, 1.4], [0, -1, h * 2 + 1.4, 1.4]]) F.block(G, 0, (z * w) / M, a / M, b / M, -190, 190, { is: IS.works, cut: 30, under: true }); F.block(G, (s * h) / M, 0, 1.4 / M, (w * 2) / M, -190, 190, { is: IS.works, cut: 30, under: true }); for (const z of [-1, 1]) { F.block(G, (s * (h + 0.75)) / M, (z * w * 0.6) / M, 14, 330, -60, -30, { is: IS.red, cut: 2, under: true }); F.block(G, (s * (h + 0.75)) / M, (z * w * 0.6) / M, 14, 330, 10, 40, { is: IS.red, cut: 2, under: true }); } }
};
const stem = (F, dice) => {
  round(F, [[0.1, 44], [15, 45.5], [17.5, 49], [17.5, 52], [15.6, 52.6], [15.6, 55.4], [17, 56], [13, 62], [9.6, 63], [9.2, 78], [10.4, 79], [10.4, 81], [8.6, 82], [6, 90], [0.1, 91]], [null, { size: 280, is: IS.steel, city: 0 }, { size: 200, what: { panes: 0.7 } }, { ...TRENCH, out: UP }, { ...TRENCH }, { ...TRENCH, out: DOWN }, PALE, { size: 200, what: { machines: 0.4 } }, { size: 320, is: IS.steel, city: 0, what: { panes: 0.2 } }, { ...TRENCH }, { size: 160, what: { panes: 0.7 } }, { ...TRENCH }, { size: 220, is: IS.blue, what: { panes: 0.4 } }, { size: 140, what: { machines: 0.5 } }, null], 40);
  for (let n = 0; n < 8; n += 1) { const a = ((n + 0.5) / 8) * TURN, o = [Math.cos(a), 0, Math.sin(a)]; F.blade(F.frame([o[0] * 9.2, 70, o[2] * 9.2], UP, o), 1100, 640, 70, { lean: 0.4, is: IS.steel }); nozzle(F, [o[0] * 13.4, 61.6, o[2] * 13.4], way.unit([o[0] * 0.5, 1, o[2] * 0.5]), 190, true); }
  // Two great arms from its shoulders, by which it holds itself still: each ends in a point, with engines along the back of it.
  for (const s of [-1, 1]) { const rows = line([[s * 12, 50, 0, 6.4, 7.6], [s * 34, 55, 0, 5.8, 6.8], [s * 56, 65, 0, 4.6, 5.4], [s * 74, 80, 0, 2.7, 3.3], [s * 84, 98, 0, 0.1, 0.12]], 14), { rings, ways } = sections(rows, [0, 0, 1], LIMB); F.loft(rings, limbSides({ keel: { size: 200, is: IS.works, what: { machines: 0.4, panes: 0.2 } } }), [null, null]);
    for (let k = 2; k < 12; k += 1) { const { p, T, S, N, w, h } = ways[k]; for (const z of [-1, 1]) F.block(F.frame(add(p, S, z * w * 0.74), T, S.map((v) => v * z)), 0, 0, 60, (h * 0.5) / M, 0, (w * 0.36) / M, { is: IS.works, dim: 1.2 }); if (k % 2 && k < 10) for (const z of [-1, 1]) { const n = N[1] > 0 ? N : N.map((v) => -v); F.turned(add(add(p, n, h * 0.7), S, z * w * 0.45), n, [[0, 170, IS.works], [180, 170, IS.plate], [200, 140, IS.works]], { many: 24 }); nozzle(F, add(add(p, n, h * 0.7 + 2.6), S, z * w * 0.45), n, 150, true); } } }
  F.mast(F.frame([0, 90, 0], [1, 0, 0], UP), 1500); for (let n = 0; n < 6; n += 1) { const a = (n / 6) * TURN; F.mast(F.frame([Math.cos(a) * 5, 90, Math.sin(a) * 5], [1, 0, 0], UP), 560); }
};

export const KNELL = {
  stage: { place: "mars", bars: { air: 0.12, warmth: 0.1, water: 0, life: 0 }, R: 3390, high: 165, at: { lng: -30, lat: -14 }, sun: [-0.34, 0.32, 0.86], eye: [106, 40, 204], look: [0, -5, 0], lens: 62, wide: 138, stain: 46, below: [0.19, 0.1, 0.055] },
  make: (stage) => {
    const dice = sameDice(61), F = forge({ metre: M, dice, closed: true }); fork(F, dice); stem(F, dice); stand(stage, F, { pale: 1.5 });
    // What it does: the ground runs out from under it in walls of dust, one behind another, and what stood between them is down.
    stage.over(`
      float r = far, a = atan(q.y, q.x); vec3 k = vec3(q / 60., 2.); float warp = cloudy(k * .8, 4) - .5, e = max(1.2, foot * 1.2); vec2 side = q / max(r, .01);
      vec2 h = walls(q), hx = walls(q + vec2(e, 0.)), hy = walls(q + vec2(0., e)); vec2 g = vec2(hx.x - h.x, hy.x - h.x) / e; vec3 f = normalize(n - (ea * g.x + so * g.y) * 7.); float lit = smoothstep(-.1, .95, dot(f, sun)), hs = walls(q + normalize(vec2(dot(sun, ea), dot(sun, so))) * 9.).x, dark = clamp((hs - h.x) * 1.6, 0., .7);
      vec3 dust = mix(vec3(.46, .27, .16), vec3(.80, .56, .38), clamp(h.x * 1.2, 0., 1.)); c = dust * (vec3(1., .93, .84) * lit * 1.5 * (1. - dark) + vec3(.07, .055, .05)); hold = clamp(h.x * 1.5, 0., .97) + h.y; hold = min(hold, .98);
      // Under the fork itself the ground is beaten to powder, and splits.
      float split = pow(1. - abs(cloudy(vec3(side * 3.4 + warp * .6, r / 160.), 5) * 2. - 1.), 22.) * smoothstep(330., 60., r) * smoothstep(9., 20., r); c = mix(c, vec3(.02, .012, .01), split * .85); hold = max(hold, split * .9);
      c = seenAs(c * 1.15) * hold;`, { up_: 1, head: `
      // x: how thick the dust stands; y: how much of the ground lies in powder.
      vec2 walls(vec2 q) { float r = length(q) + .001; vec2 s = q / r; float bend = cloudy(vec3(s * 2.2, r / 170.), 4) - .5, big = cloudy(vec3(q / 38., 8.) + bend, 5), puff = cloudy(vec3(q / 11., 4.) + big * 2.4, 6), sum = 0.; r += bend * 24. + (big - .5) * 26.; for (int n = 0; n < 5; n++) { float at = 44. + float(n) * (60. + float(n) * 9.), wide = 13. + float(n) * 4., d = (r - at) / wide; sum += (d > 0. ? exp(-d * d * 1.3) : exp(d * .5)) * (1. - float(n) * .15); } float low = smoothstep(420., 60., r) * .5 * big; return vec2(max(0., sum * (.22 + 1.5 * (puff - .3)) * 1.05 + low * puff), low * .5); }` });
  },
};
