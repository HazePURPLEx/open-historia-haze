/*! Open Historia — sketch of a superweapon: the Storm Crown © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A hub with nine curved arms that hang down round a world's sky, each ending in a needle. 150 km across. Frame in km, y up.
import * as THREE from "three";
import { sameDice } from "../../../src/runtime/space/age/galaxyShape.js";
import { nozzle } from "../../../src/Game/Space/weapons/look/nozzle.js";
import { forge, IS, way } from "../../../src/Game/Space/weapons/look/forge.js";
import { bolt, CALM, glows, LIMB, limbSides, line, PALE, round, sections, threads, TRENCH, TURN } from "./parts.js";

const UP = [0, 1, 0], DOWN = [0, -1, 0], ARMS = 9, M = 0.018;
const tipOf = (n) => { const a = ((n + 0.5) / ARMS) * TURN, deep = n % 2 ? 58 : 84; return { a, deep, r: n % 2 ? 66 : 62 }; };

const arm = (F, n, dice) => {
  const { a, deep, r } = tipOf(n), out = [Math.cos(a), 0, Math.sin(a)], side = [-Math.sin(a), 0, Math.cos(a)], at = (q, y, w, h) => [out[0] * q, y, out[2] * q, w, h];
  const rows = line([at(13, 2, 5.4, 5), at(27, 8, 4.8, 5), at(43, 11.5, 4.4, 4.8), at(57, 9, 4.4, 5), at(66.5, -1, 4.2, 4.8), at(69, -17, 3.2, 3.8), at(68.5, -deep * 0.55, 2, 2.4), at(r + 2.5, -deep + 14, 0.8, 0.95), at(r, -deep, 0.05, 0.06)], 26), { rings, ways } = sections(rows, side, LIMB);
  F.loft(rings.slice(0, 22), limbSides({ keel: { size: 170, is: IS.works, what: { panes: 0.3, machines: 0.3 } } }), [null, null]);
  F.loft(rings.slice(21), limbSides({ back: { ...PALE, size: 200 }, trench: { ...TRENCH, size: 60 } }), [null, null]);
  // Hoops of dark works round it, a spur on its back at every other, and a conduit in each trench.
  for (let k = 2; k < 23; k += 1) { const { p, T, S, N, w, h } = ways[k], G = F.frame(p, T, N); if (k % 2) for (const s of [-1, 1]) F.block(F.frame(way.add(p, S, s * w * 0.74), T, S.map((v) => v * s)), 0, 0, 46, (h * 0.5) / M, 0, (w * 0.34) / M, { is: IS.works, dim: 1.2 }); else F.block(G, 0, 0, 34, (w * 1.5) / M, (h * 0.9) / M, (h * 1.13) / M, { is: IS.plate, dim: 1.1 });
  }
  for (const s of [-1, 1]) { const run = ways.slice(1, 24).map(({ p, S, N, w, h }) => way.add(way.add(p, S, s * w * 0.8), N, -h * 0.06)); F.pipe(run, 13, { is: IS.fire, many: 8 }); }
  for (const s of [-1, 1]) for (let k = 4; k < 12; k += 3) { const { p, T, S, N, w, h } = ways[k]; F.gun(F.frame(way.add(way.add(p, N, h * 0.99), S, s * w * 0.24), T, N), 40); }
  // The point of the crown that stands on its shoulder, and a lesser one before it.
  for (const [k, tall, wide] of [[9, 34, 2.3], [6, 15, 1.4]]) { const { p, N, w } = ways[k], lean = way.unit([out[0] * 0.24, 1, out[2] * 0.24]), rows = [[0, 1, 1.5], [0.2, 0.86, 1.25], [0.24, 0.66, 0.95], [0.55, 0.44, 0.62], [0.58, 0.3, 0.42], [1, 0.02, 0.03]].map(([t, a_, b_]) => [...way.add(way.add(p, N, 2), lean, tall * t), wide * a_, wide * b_]); const spire = sections(rows, side, LIMB); F.loft(spire.rings, limbSides({ keel: PALE, back: PALE, trench: { ...TRENCH, size: 60 } }), [null, null]); if (tall > 20) for (const at_ of [1, 3]) { const { p: q, T } = spire.ways[at_]; F.turned(q, T, [[-20, 90], [-14, w * 26 / (at_ + 0.6) + 90], [14, w * 26 / (at_ + 0.6) + 90], [20, 90]], { many: 20, is: IS.works }); } }
  // Two orange bands near its shoulder.
  for (const k of [3.4, 3.7]) { const i = Math.floor(k), A = ways[i], B = ways[i + 1], p = way.mix(A.p, B.p, k - i), G = F.frame(way.add(p, way.unit(way.mix(A.N, B.N, 0.5)), A.h * 1.02), A.S, way.unit(way.mix(A.N, B.N, 0.5))); F.block(G, 0, 0, (A.w * 0.7) / M, 22, -20, 12, { is: IS.red, cut: 2 }); }
  // Fins round the needle, by which the charge leaves it.
  for (let k = 20; k < 25; k += 1) { const { p, T, w } = ways[k]; F.turned(p, T, [[-9, (w / M) * 1.15], [-6, (w / M) * 1.9 + 9], [6, (w / M) * 1.9 + 9], [9, (w / M) * 1.15]], { many: 18, is: k % 2 ? IS.bright : IS.works }); }
  F.turned(ways[25].p, ways[25].T, [[0, 9, IS.fire], [90, 5, IS.fire], [240, 0.6]], { many: 10 });
};

const hub = (F, dice) => {
  const many = 54, grow = (a) => 1 + 0.05 * Math.cos(a * ARMS + Math.PI); // (Wider where an arm comes out of it.)
  round(F, [[9.5, -9], [13.5, -7.2], [17.5, -3.4], [17.5, -1.4], [15.8, -1], [15.8, 1.6], [17.2, 2], [16.2, 4.6], [12, 8], [8.6, 9.2], [6.2, 8.6], [6.6, 3], [7, -4]], [{ ...TRENCH, high: [4, 40] }, { size: 260, is: IS.blue, what: { panes: 0.4 } }, { size: 120, what: { panes: 0.7 } }, { ...TRENCH, out: UP }, { ...TRENCH }, { ...TRENCH, out: DOWN }, { size: 170, what: { panes: 0.6 } }, PALE, { size: 280, is: IS.blue, what: { machines: 0.2, panes: 0.2 } }, { size: 170, what: { machines: 0.4 } }, { ...TRENCH }, { ...TRENCH }, { ...TRENCH, high: [4, 40] }], many, { grow });
  // A keep on top of it: storeys, each smaller, and masts.
  round(F, [[0.01, 7], [6.4, 7], [6, 11], [4.6, 11.4], [4.3, 15], [3, 15.4], [2.7, 19.4], [1.3, 20.2], [0.01, 20.2]], [null, { size: 120, what: { panes: 0.75 } }, { size: 90, what: { machines: 0.4 } }, { size: 110, what: { panes: 0.75 } }, { size: 80, what: { machines: 0.4 } }, { size: 100, what: { panes: 0.75 } }, { size: 80 }, { size: 90 }, null], 18);
  F.mast(F.frame([0, 20, 0], [1, 0, 0], UP), 820); for (let n = 0; n < 12; n += 1) { const a = (n / 12) * TURN + 0.1; F.mast(F.frame([Math.cos(a) * (n % 2 ? 9.6 : 12), n % 2 ? 9 : 7.6, Math.sin(a) * (n % 2 ? 9.6 : 12)], [1, 0, 0], UP), n % 2 ? 260 : 150); }
  for (let n = 0; n < 36; n += 1) { const a = (n / 36) * TURN; F.gun(F.frame([Math.cos(a) * 14, 6.4, Math.sin(a) * 14], [Math.cos(a), -0.2, Math.sin(a)], [0.5 * Math.cos(a), 0.85, 0.5 * Math.sin(a)]), 34); }
  // Under it the great coil: rings round a hanging needle, longer than any arm's.
  for (let k = 0; k < 9; k += 1) { const y = -9 - k * 3.1, r = 8.4 - k * 0.74; F.turned([0, y, 0], DOWN, [[-46, r / M * 0.7, IS.works], [-46, r / M, IS.plate], [-24, r / M * 1.04, IS.works], [-8, r / M * 0.97, IS.fire], [8, r / M * 0.97, IS.works], [24, r / M * 1.04, IS.plate], [46, r / M, IS.works], [46, r / M * 0.7, IS.works]], { many: 48 }); for (let n = 0; n < 9; n += 1) { const a = (n / 9) * TURN + k * 0.12; F.pipe([[Math.cos(a) * r * 0.86, y, Math.sin(a) * r * 0.86], [Math.cos(a) * (r - 0.74) * 0.86, y - 3.1, Math.sin(a) * (r - 0.74) * 0.86]], 15, { is: IS.works }); } }
  F.turned([0, -6, 0], DOWN, [[0, 190], [1500, 120], [1520, 160], [1620, 160], [1640, 96], [2600, 60], [2620, 90], [2700, 90], [2720, 44], [4300, 3]], { many: 26, is: IS.bright });
  // Engines that hold it up, between the arms.
  for (let n = 0; n < ARMS; n += 1) { const a = (n / ARMS) * TURN; nozzle(F, [Math.cos(a) * 14.6, -7.4, Math.sin(a) * 14.6], way.unit([0.45 * Math.cos(a), -1, 0.45 * Math.sin(a)]), 130, true); }
  // The band that ties the arms together, half way out: a town in the round, thicker where an arm goes through it.
  round(F, [[45, 4], [50, 4.6], [53.5, 7.4], [52.2, 8], [52.2, 10.6], [53.5, 11.4], [51.5, 14.6], [47, 15.6], [43.6, 13.2], [43.6, 7]], [{ size: 240, is: IS.works, what: { machines: 0.3, panes: 0.2 } }, { size: 240, is: IS.blue, what: { panes: 0.4 } }, { ...TRENCH, out: UP }, { ...TRENCH, size: 110 }, { ...TRENCH, out: DOWN }, PALE, { size: 260, what: { machines: 0.24, panes: 0.2 } }, { size: 240, is: IS.blue }, { size: 200, what: { panes: 0.5 } }, { size: 200, what: { panes: 0.4 } }], 72);
  for (let n = 0; n < 72; n += 1) { const a = ((n + 0.5) / 72) * TURN, o = [Math.cos(a), 0, Math.sin(a)]; F.block(F.frame([o[0] * 52.2, 9.3, o[2] * 52.2], [-o[2], 0, o[0]], o), 0, 0, F.between(20, 60), 180, 0, 68, { dim: 1.1 }); if (n % 8 === 4) F.mast(F.frame([o[0] * 49, 15, o[2] * 49], [1, 0, 0], UP), 230); }
};

export const STORM = {
  across: 150, wide: 96, high: 170,
  stage: { place: "p:alpha-centauri:4", bars: { air: 1, warmth: 0.8, water: 1, life: 0.85 }, R: 6371, high: 170, at: { lng: 120, lat: -20 }, sun: [-0.85, 0.3, 0.42], eye: [68, 42, 196], look: [0, -31, 0], lens: 57, wide: 100, below: [0.13, 0.17, 0.22] },
  make: (stage) => {
    const dice = sameDice(41), F = forge({ metre: M, dice, closed: true }); hub(F, dice); for (let n = 0; n < ARMS; n += 1) arm(F, n, dice);
    const mesh = new THREE.Mesh(F.done(), stage.metal({ pale: 1.15, stain: 34 })); mesh.frustumCulled = false; mesh.userData.solid = true; stage.body.add(mesh);
    // What it does: a storm as wide as a country, wound up under it, and strokes from every needle down into it.
    const strikes = [], spots = [], cloud = -stage.high + 14;
    const strike = (from, to, own) => { strikes.push(...bolt(dice, from, to, own)); };
    for (let n = 0; n < ARMS; n += 1) { const { a, deep, r } = tipOf(n), tip = [Math.cos(a) * r, -deep - 2, Math.sin(a) * r], far = 40 + 70 * dice(), b = a + (dice() - 0.5) * 0.9; if (n % 4 !== 3) { const to = [Math.cos(b) * far, cloud, Math.sin(b) * far]; strike(tip, to, { wide: 2.6 + dice() * 1.6, much: 0.75 + 0.5 * dice(), deep: 8 }); spots.push([to[0], to[2], 0.7 + 0.6 * dice()]); } }
    strike([0, -84, 0], [6, cloud, -4], { wide: 6, much: 1.5, deep: 8, rough: 0.1 }); spots.push([6, -4, 2]);
    for (let n = 0; n < 7; n += 1) { const a = dice() * TURN, r = 90 + 260 * dice(); spots.push([Math.cos(a) * r, Math.sin(a) * r, 0.25 + 0.5 * dice()]); }
    stage.body.add(threads(stage.all, strikes)); stage.body.add(glows(stage.all, [...Array.from({ length: ARMS }, (_, n) => { const { a, deep, r } = tipOf(n); return { at: [Math.cos(a) * r, -deep, Math.sin(a) * r], size: 15, much: 0.9 }; }), { at: [0, -84, 0], size: 34, much: 1.2 }]));
    stage.over(`
      float R0 = far, turn = 3.1 * log(R0 / 40. + .25), cs = cos(turn), sn = sin(turn); vec2 w = mat2(cs, sn, -sn, cs) * q;
      float bend = cloudy(vec3(q / 150., 3.), 4) - .5, a = atan(w.y, w.x);
      #define DEEP(Q) deep(Q)
      float h = deep(q), e = max(1.4, foot * 1.2); vec2 s = normalize(vec2(dot(sun, ea), dot(sun, so))); float hs = deep(q + s * e * 2.), hx = deep(q + vec2(e, 0.)), hy = deep(q + vec2(0., e));
      vec3 f = normalize(n - (ea * (hx - h) + so * (hy - h)) / e * 5.5); float lit = smoothstep(-.12, 1., dot(f, sun)), dark = clamp((hs - h) * 1.2, 0., .4);
      hold = smoothstep(.04, .5, h); c = vec3(.86, .88, .91) * (vec3(1., .93, .82) * lit * 1.25 * (1. - dark) + vec3(.13, .17, .23) * (.6 + .6 * h));
      vec3 flash = vec3(0.); for (int k = 0; k < SPOTS; k++) { float r = length(q - spots[k].xy); flash += vec3(.34, .58, 1.) * spots[k].z * (exp(-r / 6.) * 1.5 + exp(-r / 22.) * .3 * (.2 + 1.3 * h * h)) + vec3(1.) * spots[k].z * exp(-r * r / 14.) * 1.2; }
      float wall = smoothstep(26., 13., R0); c = mix(c, vec3(.018, .03, .045), wall * .92); hold = mix(hold, .96, wall);
      c += flash * (.4 + .8 * hold); c = seenAs(c * 1.05) * 1.02; float reach = smoothstep(980., 640., R0); hold *= reach; c *= hold; c += flash * (1. - hold) * .15;`.replace(/^\s*#define.*$/m, ""), { up_: 14, uniforms: { spots: { value: spots.map((one) => new THREE.Vector3(...one)) } }, head: `const int SPOTS = ${spots.length};
      uniform vec3 spots[SPOTS];
      // How thick the cloud stands at a spot: arms wound round an eye, torn finer and finer.
      float deep(vec2 q) { float r = length(q) + .001, turn = 2.3 * log(r / 60. + .35), c = cos(turn), s = sin(turn); vec2 w = vec2(c * q.x + s * q.y, -s * q.x + c * q.y), way_ = w / r; float bend = cloudy(vec3(w / 170., 4.7), 4) - .5, arms = cloudy(vec3(way_ * 1.5 + bend * .7, log(r) * .8), 5), streak = cloudy(vec3(way_ * 2.6 + bend, log(r) * 5.5), 4), puff = cloudy(vec3(q / 30., 5.) + bend * 2., 6), fine = cloudy(vec3(q / 8., 9.) + puff * 2., 6);
        float shield = exp(-pow(r / 230., 2.)), wide = smoothstep(960., 240., r), d = shield * .75 + wide * smoothstep(.40, .70, arms + (streak - .5) * .35) * .8; float torn = (puff - .5) * 1.25 + (fine - .5) * .8 + (streak - .5) * .55; d = d + torn * smoothstep(0., .35, d) * (.75 - .3 * shield); return (1. - exp(-max(0., d) * 1.25)) * smoothstep(15., 29., r + 9. * (puff - .5)); }` });
  },
};
