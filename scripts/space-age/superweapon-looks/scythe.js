/*! Open Historia — sketch of a superweapon: the Scythe © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A curved blade 210 km long out of one heavy hull, its lower edge white hot. It flies along x and cuts as it goes. Frame in km, y up.
import * as THREE from "three";
import { sameDice } from "../../../src/runtime/space/age/galaxyShape.js";
import { nozzle } from "../../../src/Game/Space/weapons/look/nozzle.js";
import { forge, IS, way } from "../../../src/Game/Space/weapons/look/forge.js";
import { ADDED, NOISE, plain } from "../../../src/Game/Space/works/real/kit.js";
import { CALM, PALE, stand, TRENCH, TURN } from "./parts.js";

const M = 0.016, R = 104, HORNS = [-0.62, 1.42], STEPS = 40;
// How deep the blade is at an angle from its lowest point (0): broad where it leaves the hull, and a point in front.
const deep = (a) => { const t = (a - HORNS[0]) / (HORNS[1] - HORNS[0]); return 40 * Math.pow(Math.max(0, 1 - t ** 1.7), 0.8) * (0.9 + 0.1 * Math.cos(t * 9)); };
const at = (a, r, z) => [Math.sin(a) * r, -Math.cos(a) * r, z];
const crescent = (F, dice, fine = STEPS) => {
  const cut = (a) => { const d = deep(a) + 0.05, w = d * 0.135; return [[R, 0], [R - d * 0.1, w * 0.3], [R - d * 0.36, w * 0.72], [R - d * 0.37, w * 0.5], [R - d * 0.47, w * 0.56], [R - d * 0.48, w * 0.86], [R - d * 0.74, w], [R - d * 0.93, w * 0.86], [R - d, w * 0.5], [R - d, -w * 0.5], [R - d * 0.93, -w * 0.86], [R - d * 0.74, -w], [R - d * 0.48, -w * 0.86], [R - d * 0.47, -w * 0.56], [R - d * 0.37, -w * 0.5], [R - d * 0.36, -w * 0.72], [R - d * 0.1, -w * 0.3]].map(([r, z]) => at(a, r, z)); };
  const edge = { size: 200, is: IS.steel, city: 0, gap: 3, high: [3, 5], what: CALM }, blade = { ...PALE, size: 1200 }, armour = { size: 330, what: { panes: 0.26, machines: 0.1 } }, side = [edge, blade, { ...TRENCH }, { ...TRENCH }, { ...TRENCH }, armour, { size: 300, is: IS.blue, what: { panes: 0.3 } }, { size: 200, what: { panes: 0.6 } }];
  for (let n = 1; n <= fine; n += 1) { const a = HORNS[0] + ((HORNS[1] - HORNS[0]) * (n - 1)) / fine, b = HORNS[0] + ((HORNS[1] - HORNS[0]) * n) / fine, m = (a + b) / 2, inn = at(m, -1, 0), small = deep(m) < 9 ? { size: 150 } : {}, groove = (k) => (k === 2 ? { out: inn } : k === 4 ? { out: inn.map((v) => -v) } : {}); F.loft([cut(a), cut(b)], [...side.map((one, k) => ({ ...one, ...small, ...groove(k), ...(k === 3 ? { out: [0, 0, 1] } : {}) })), { size: 220, is: IS.works, what: { machines: 0.5, panes: 0.2 } }, ...[...side].reverse().map((one, k) => ({ ...one, ...small, ...(k === 3 ? { out: inn.map((v) => -v) } : k === 5 ? { out: inn } : k === 4 ? { out: [0, 0, -1] } : {}) }))], [null, null]);
    const d = deep(m), w = d * 0.135; if (d < 4) continue;
    // Ribs that hold the pale edge, a conduit in the groove, and things along its inner side.
    for (const s of [-1, 1]) { const G = F.frame(at(m, R - d * 0.42, w * 0.53 * s), at(m + Math.PI / 2, 1, 0), [0, 0, s]); F.block(G, 0, 0, 70, (d * 0.12) / M, 0, (w * 0.3) / M, { is: IS.works, dim: 1.2 }); F.pipe([at(a, R - deep(a) * 0.42, (deep(a) * 0.135 * 0.6) * s), at(b, R - deep(b) * 0.42, (deep(b) * 0.135 * 0.6) * s)], 30, { is: IS.fire, many: 8 }); }
    if (n % 4 === 0 && d > 12) { const G = F.frame(at(m, R - d, 0), at(m + Math.PI / 2, 1, 0), at(m, -1, 0)); if (n % 2) F.mast(G, 520 * (d / 38)); else F.gun(G, 120, { long: 2.8 }); }
  }
  // Two orange bands on each cheek.
  for (const s of [-1, 1]) for (const a of [0.5, 0.53]) { const d = deep(a), w = d * 0.135; F.quad(...[[a, 0.5, 0.875], [a + 0.02, 0.5, 0.875], [a + 0.02, 0.73, 1.0], [a, 0.73, 1.0]].map(([b, t, z]) => at(b, R - d * t, s * (w * z + 0.42))), { is: IS.red, luck: 0.6, out: [0, 0, s] }); }
};
// The hull that carries it: a long block, stepped, with its engines behind and a slot out of which the blade comes.
const carrier = (F, dice) => {
  const a = HORNS[0], X = [Math.cos(-a), 0, 0], fore = way.unit([Math.cos(a), Math.sin(a), 0]), up = way.unit([-Math.sin(a), Math.cos(a), 0]), root = at(a, R - 21, 0), P = (x, y, z) => way.add(way.add(way.add(root, fore, x), up, y), [0, 0, 1], z);
  const ring = (x, k, w) => [[-22, 0.5], [-13, 0.95], [-4, 1], [-4, 0.8], [2, 0.8], [2, 1], [13, 0.86], [21, 0.42], [21, -0.42], [13, -0.86], [2, -1], [2, -0.8], [-4, -0.8], [-4, -1], [-13, -0.95], [-22, -0.5]].map(([y, z]) => P(x, y * k, z * w)), lengths = [[34, 0.3, 4.6], [16, 0.72, 7.4], [2, 0.96, 10], [-22, 1.06, 12], [-48, 1.0, 12], [-52, 0.88, 11], [-66, 0.84, 10.4], [-70, 0.66, 8.4]];
  const plate = { size: 300, what: { panes: 0.24, machines: 0.12 } }, blue = { size: 330, is: IS.blue, what: { panes: 0.3 } }, T = (out) => ({ ...TRENCH, out }), u = up, d = up.map((v) => -v);
  F.loft(lengths.map(([x, k, w]) => ring(x, k, w)), [blue, plate, T(u), T([0, 0, 1]), T(d), PALE, blue, { size: 220, what: { machines: 0.4, panes: 0.2 } }, blue, PALE, T(d), T([0, 0, -1]), T(u), plate, blue, { size: 260, is: IS.works, what: { machines: 0.4 } }], [{ size: 160, is: IS.works, what: { machines: 0.4 } }, { size: 170, is: IS.works, what: { machines: 0.4 } }]);
  for (const [y, z, k] of [[12, -4.4, 210], [12, 4.4, 210], [-10, -4.6, 250], [-10, 4.6, 250], [1, 0, 270]]) nozzle(F, P(-70.5, y * 0.8, z * 0.86), fore.map((v) => -v), k, true);
  // Along its back: two long decks, guns, and masts laid back.
  for (const [x0, x1, y0, y1, z] of [[-50, -4, 21, 26, 3.4], [-40, -16, 26, 30, 2.4]]) { const A = [P(x0, y0, -z), P(x1, y0, -z), P(x1, y0, z), P(x0, y0, z)], B = [P(x0 + 2, y1, -z * 0.8), P(x1 - 4, y1, -z * 0.8), P(x1 - 4, y1, z * 0.8), P(x0 + 2, y1, z * 0.8)]; for (let k = 0; k < 4; k += 1) F.clad(A[k], A[(k + 1) % 4], B[(k + 1) % 4], B[k], { away: P((x0 + x1) / 2, (y0 + y1) / 2, 0), size: 170, what: { panes: 0.7 } }); F.clad(...B, { out: up, size: 150, what: { machines: 0.4 } }); }
  for (let x = -46; x < -4; x += 8) for (const z of [-4, 4]) F.gun(F.frame(P(x, 22.4, z), fore, up), 60, { long: 2.8 }); for (const [x, l] of [[-37, 420], [-30, 300], [-22, 360]]) F.mast(F.frame(P(x, 29.8, 0), fore, way.unit(way.add(up, fore, -0.5))), l);
  for (const s of [-1, 1]) for (const x of [-1, 0.6]) F.block(F.frame(P(x - 32, 8, s * 11.1), fore, way.unit(way.add([0, 0, s], up, 0.1))), 0, 0, 46, 620, -30, 40, { is: IS.red, cut: 2 });
};

export const SCYTHE = {
  stage: { place: "p:alpha-centauri:4", bars: { air: 1, warmth: 0.8, water: 0.9, life: 1 }, R: 6371, high: 152, at: { lng: -40, lat: 2 }, sun: [0.42, 0.24, 0.72], eye: [92, -20, 142], look: [-6, -74, 0], lens: 60, wide: 125, stain: 40, below: [0.34, 0.15, 0.06] },
  make: (stage) => {
    const dice = sameDice(88), F = forge({ metre: M, dice, closed: true }); crescent(F, dice); carrier(F, dice); stand(stage, F, { pale: 1.05, warm: true, more: `{ float in_ = ${R.toFixed(1)} - length(o.xy), front_ = smoothstep(75., 20., o.x); own += mix(vec3(1.5, .30, .03), vec3(1.8, 1.1, .45), exp(-in_ / .7)) * (exp(-in_ / 1.1) * 1.6 + exp(-in_ / 3.4) * .5) * step(-.3, in_) * step(o.y, -20.) * front_ * (.7 + .6 * cloudy(vec3(o.xy * 1.4, 3.), 4)); }` });
    // The edge itself, and the curtain of heat between it and the ground.
    const g = new THREE.BufferGeometry(), p = [], u = [], index = [], many = 160; for (let n = 0; n <= many; n += 1) { const a = -0.5 + (1.24 * n) / many, x = Math.sin(a) * R, y = -Math.cos(a) * R; p.push(x, y, 0, x, -stage.high, 0); u.push(a, 0, a, 1); if (n) { const k = n * 2; index.push(k - 2, k - 1, k, k, k - 1, k + 1); } } g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(u, 2)); g.setIndex(index);
    stage.body.add(plain(g, new THREE.ShaderMaterial({ ...ADDED, side: THREE.DoubleSide, vertexShader: "varying vec2 q; varying vec3 o; void main() { q = uv; o = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: `varying vec2 q; varying vec3 o; ${NOISE} void main() { float n = cloudy(vec3(o.x / 5., o.y / 34., 3.), 5), fine = cloudy(vec3(o.x / 1.3, o.y / 40., 8.), 4), side = smoothstep(-.5, -.25, q.x) * smoothstep(.74, .4, q.x), a = (pow(1. - q.y, 5.) * .9 + .16 + .5 * pow(q.y, 7.)) * (.25 + 1.5 * pow(n, 2.) + .9 * pow(fine, 3.)) * side; vec3 l = mix(vec3(1.5, .42, .07), vec3(1.9, 1.15, .5), pow(1. - q.y, 9.)) * a; gl_FragColor = vec4(1. - exp(-l * .95), 0.); }` })));
    const rim = [], hue = []; const lip = (r, w) => { for (let n = 0; n < 260; n += 1) { const a = -0.6 + (1.9 * n) / 260, b = -0.6 + (1.9 * (n + 1)) / 260; rim.push({ a: at(a, r, 0), b: at(b, r, 0), wide: w, much: 1.25 * Math.min(1, (1.3 - a) * 1.5), tint: [1, 0.46, 0.1] }); } }; lip(R + 0.1, 3.2); stage.lines(rim);
    // The trench: as far behind it as he can see, molten where it is new.
    stage.over(`
      float back = 58. - q.x, w0 = cloudy(vec3(q.x / 30., q.y / 30., 2.), 5) - .5, w1 = cloudy(vec3(q / 7., 6.), 6) - .5, y = q.y + 9. * sin(q.x / 190.) * smoothstep(0., 160., back) + w0 * 3.2 + w1 * 1.6, l = abs(y), age = clamp(back / 900., 0., 1.), on = smoothstep(-6., 5., back + w1 * 6.);
      float width = 5.2 + 1.6 * w0 * 2., melt = smoothstep(width, width * .72, l) * on, lip_ = smoothstep(width + 5.5, width + .4, l) * (1. - melt) * on, burnt = smoothstep(46. + 40. * w0, 8., l) * smoothstep(-4., 60., back) * (.6 + .8 * (w1 + .5));
      vec3 rock = vec3(.045, .036, .03); c = rock * (max(0., mu) * 1.6 + .1) * burnt; hold = clamp(burnt, 0., .93);
      float crust_ = cloudy(vec3(q.x / 3.4, y / 1.9, 4.) + w0 * 2., 6), hot = melt * mix(1.35, .5, sqrt(age)) * (.35 + 1.5 * smoothstep(.66 - .3 * (1. - age), .3, crust_)); vec3 fire = mix(vec3(1.1, .10, .008), vec3(1.7, .62, .10), smoothstep(.35, 1., hot)) * hot + vec3(1.6, 1.2, .7) * smoothstep(1., 1.7, hot) * .7;
      c = mix(c, rock * .4, melt * .9); hold = max(hold, melt); c += fire * 1.5; c = mix(c, vec3(.10, .07, .05) * (max(0., mu) * 1.5 + .2), lip_ * .8); hold = max(hold, lip_ * .85); c += vec3(1., .22, .03) * exp(-l / 9.) * on * mix(.42, .10, age);
      c = seenAs(c * 1.1); c *= mix(hold, 1., step(.02, dot(fire, vec3(1.)))); c *= smoothstep(2600., 1500., back);`, { up_: 0.4, order: -4 });
    // Smoke, blown to one side.
    stage.over(`
      float back = 20. - q.x, y = q.y - 6.; vec2 w = vec2(q.x, y); float drift = -y - 4., grown = clamp(back / 130., 0., 1.), reach_ = 26. + 105. * grown, wide_ = smoothstep(reach_, reach_ * .25, abs(drift - reach_ * .55) * 1.55) * smoothstep(8., 60., back);
      float h = smoke(q), e = max(1.2, foot * 1.2), hx = smoke(q + vec2(e, 0.)), hy = smoke(q + vec2(0., e)); vec3 f = normalize(n - (ea * (hx - h) + so * (hy - h)) / e * 4.5); float lit = smoothstep(-.15, .9, dot(f, sun));
      hold = clamp((h * 2.6 - .55) * wide_, 0., .95); c = mix(vec3(.12, .10, .09), vec3(.34, .29, .25), h) * (vec3(1., .86, .7) * lit * 1.5 + .10) + vec3(1., .26, .04) * exp(-max(0., drift) / 13.) * .4 * h; c = seenAs(c) * hold * smoothstep(2200., 1200., back); hold *= smoothstep(2200., 1200., back);`, { up_: 7, order: -3.9, head: "float smoke(vec2 q) { vec2 w = vec2(q.x * .8 + q.y * .55, q.y); float a = cloudy(vec3(w / 42., 3.), 5); return cloudy(vec3(w / 17., 1.) + a * 2.2, 7); }" });
  },
};
