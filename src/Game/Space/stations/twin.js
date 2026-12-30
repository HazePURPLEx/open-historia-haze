/*! Open Historia — the white and gold ring station with four harbours, built in plates © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Its outline and its colours are those of the model the owner picked (docs/integration/space-stations/README.md); its surface is built anew. In metres: the axis of the ring along z, up; its middle at 0. It stands still.
import { armAt, at, band, body, grown, hoop, masts, piece, pool, RED, RIGHT, round, stood, TAU, WHITE } from "./rings.js";
import { createSlabs, little } from "./slabs.js";

// (Where the mouths of its harbours are: look.js HARBOURS.)
const MOUTH = 361, SIDE = 26.4;
/** Its spokes, in degrees, and the arms its harbours are at the end of: [which way, how far beside it]. */
const SPOKES = [0, 90, 180, 270], ARMS = [[45, SIDE], [135, -SIDE], [225, SIDE], [315, -SIDE]];
// The ring, cut across: [how far out, how high]. Outside it there stands a row of houses, some wide and some narrow: BLOCKS, in degrees from a spoke on; every second quarter has them the other way round.
const RIM = { over: [[209, 15.5], [222, 19.5], [240, 16.5], [244, 13]], under: [[244, -27], [234, -32], [214, -30], [209, -26]], high: [[205, 4], [206, 11], [209, 15.5]], deep: [[209, -26], [206, -20], [205, -14]] };
const LARGE = [[[246, 10.5], [258, 12.5], [265, 7], [267.5, -1]], [[267.5, -9], [266, -20], [258, -26.5], [246, -24]]], SMALL = [[246, 9.5], [257, 11.5], [264, 6], [266, -3], [265, -18], [257, -25], [246, -23]], LOW = [[246, 7], [258, 8], [261.5, 4], [261.5, -16], [257, -22], [246, -21]];
const BLOCKS = [[2.5, 20, "large"], [21, 24, "low"], [24.6, 28.6, "small"], [29.4, 33.8, "small"], [34.6, 38.4, "low"], [39, 45, "low"], [57, 60.4, "low"], [61, 65.2, "small"], [66, 69, "low"], [70, 87.5, "large"], [-1.8, 1.8, "low"]];
// The core, from its top to its foot. What stands between two of them is glass, or a groove.
const CORE = {
  cap: [[13, 133], [30, 133], [36, 129.5], [38.5, 123], [38.5, 109], [35, 104.5], [28, 104]], collar: [[29, 93], [43, 92.4], [45.5, 89.5]], drum: [[60, 56.5], [71.5, 56.5], [76.5, 51], [76.5, 28.5], [72, 22.5], [67, 22]], lip: [[67.5, -1], [71, -2], [71, -8], [66, -12]], skirt: [[66, -22], [64, -26], [47, -27.5]],
  belly: [[45, -72], [52, -77], [54.5, -83], [54.5, -112], [51, -117], [40, -119]], step: [[40.5, -142], [35, -158], [27, -163.5]], foot: [[28, -165], [27.5, -187], [22.5, -205.5], [9, -207]],
};

const SOFT = "vec3(1.3, .86, .46)", WARMS = "mix(vec3(1.15, .74, .38), vec3(.55, .9, 1.1), step(.88, dice(which_ + 7.)))";
// (It is the same seen in a mirror, so one harbour is worked out for all four: `d2_`: how far out along its arm, `s2_`: how far beside it.)
const LIGHT = `{ float r_ = length(o.xy), way_ = atan(o.y, o.x), d2_ = (abs(o.x) + abs(o.y)) * .70711, s2_ = abs((abs(o.y) - abs(o.x)) * .70711 - ${SIDE.toFixed(1)}); const vec3 WARM_ = vec3(1.25, 1.02, .72);
    if (what_.w > .5) { float d_ = o.z + ${MOUTH.toFixed(1)}; own += c * WARM_ * (d_ < .4 ? .6 : .8 * exp(-d_ * .2)); }
    else if (d2_ > 272. && s2_ < 40.) { own += c * ${SOFT} * (.55 * exp(-max(0., abs(o.z - 1.) - 9.) * .22) * smoothstep(280., 290., d2_) * smoothstep(326., 312., d2_) + .5 * exp(-max(0., 353. - d2_) * .16) + .35 * exp(-max(0., s2_ - 9.) * .14) * step(30., o.z)); }
    else if (r_ > 244.) { float turn_ = abs(fract(way_ / 1.570796) - .5) * 90.; own += c * ${SOFT} * .62 * exp(-max(0., abs(o.z + 5.) - 4.) * .3) * smoothstep(24., 26., turn_) * smoothstep(43.5, 42., turn_); if (o.z < -22.) ${pool(".2618", ".1309", "r_ - 245.", "5.", ".25")} }
    else if (r_ > 204.) { if (o.z < -24.) ${pool(".2618", ".1309", "243. - r_", "5.", ".25")} own += c * ${SOFT} * .5 * exp(-max(0., abs(o.z + 5.) - 9.) * .22) * smoothstep(213., 206., r_); }
    else if (r_ > 80.) own += c * ${SOFT} * .35 * exp(-max(0., abs(o.z) - 6.) * .2);
    else { own += c * ${SOFT} * .5 * (exp(-abs(o.z - 21.) * .16) + exp(-max(0., o.z - 56.) * .12) * step(56., o.z) + exp(-max(0., -2. - o.z) * .16) * step(o.z, -1.) + exp(-max(0., -72. - o.z) * .2) * step(o.z, -71.)); } }`;
/** For slabs.js slabsLit: white plates, gold stripes, warm windows; the works between them are dark, with small lights all over. */
export const TWIN = { light: LIGHT, dim: little(0.62, WARMS), skin: [0.6, 0.592, 0.568], shade: [0.2, 0.205, 0.215], edge: [0.82, 0.81, 0.78], glow: [2.9, 1.35, 0.35], cyan: 0, lit: 66 };
/** Its parts, as wheel.js gives them. */
export const twinParts = (levels = [0, 1]) => levels.map((level) => { const b = createSlabs({ seed: 91, fine: !level }), lamps = []; ring(b, lamps); for (const way of SPOKES) spoke(b, way * RIGHT); for (const [way, off] of ARMS) arm(b, armAt(way * RIGHT, off), lamps); core(b, lamps); return { level, turns: false, shapes: b.done(), lamps }; });

const BIG = { most: [17, 13], bare: 0.03, odd: 0.012, field: 4.4, gap: 0.14, bevel: 0.24, lift: [0.45, 0.65] }, SOME = { most: [9, 8], bare: 0.1, odd: 0.03, lift: [0.3, 0.6] };
const ring = (b, lamps) => {
  const BAYS = 96, STEP = TAU / BAYS, { fine } = b;
  for (const line of [RIM.over, RIM.under]) { band(b, "dark", grown(line, -0.3), { many: BAYS, fields: [6, 4] }); for (let n = 0; n < BAYS; n += 1) round(b, "skin", line, { many: 1, from: n * STEP, to: (n + 1) * STEP, plate: b.dice() < 0.14 ? SOME : BIG }); }
  // Its wall towards the axis: a gallery of windows in a dark wall.
  for (const line of [RIM.high, RIM.deep]) { band(b, "dark", grown(line, -0.3), { many: BAYS }); round(b, "shade", line, { many: BAYS, plate: SOME }); }
  band(b, "panes", [[206.2, 4], [206.2, -14]], { many: BAYS, fields: [4, 5], face: -1 }); for (const z of [4.1, -13.7]) band(b, "glow", [[205.6, z], [205.6, z - 0.4]], { many: BAYS, face: -1 });
  for (let n = 0; n < BAYS; n += 1) { const { along, out, up } = stood(n * STEP); b.box(n % 4 ? "shade" : "skin", at(206, n * STEP, -14.5), [along, up, out], [n % 4 ? 0.35 : 0.8, 19, 1.2], { bevel: 0.14, fields: [1, 5] }); }
  // The groove between the ring and the houses outside it, and what they stand on.
  for (const [z, s] of [[8, 1], [-21.5, -1]]) { band(b, "dark", [[243.5, z], [258, z]], { many: BAYS, fields: [4, 4], face: s }); band(b, "shade", [[244, z], [244, z + s * 6]], { many: BAYS, fields: [4, 2], face: s }); for (const [r, thick] of [[244.7, 0.35], [245.4, 0.2]]) hoop(b, "steel", r, z + s * 1.2, thick, { many: BAYS, sides: 8 }); }
  band(b, "shade", [[243.6, 13], [243.6, -27]], { many: BAYS, fields: [4, 8] }); band(b, "dark", [[258, 8], [258, -21.5]], { many: BAYS, fields: [4, 6] });
  for (let q = 0; q < 4; q += 1) for (const [a, c, kind] of BLOCKS) {
    const from = (q % 2 ? (q + 1) * 90 - c : q * 90 + a) * RIGHT, to = (q % 2 ? (q + 1) * 90 - a : q * 90 + c) * RIGHT;
    if (kind === "small") piece(b, "skin", SMALL, { from, to, inner: 246, many: 2, plate: BIG });
    else if (kind === "low") {
      piece(b, "shade", LOW, { from, to, inner: 246, many: 2, plate: { ...SOME, bare: 0.3 } }); const mid = (from + to) / 2, { along, out, up } = stood(mid); b.quad("panes", [[-1, -10], [1, -10], [1, -3], [-1, -3]].map(([s, z]) => { const v = at(262.3, mid, z); return [v[0] + along[0] * s * 4.6, v[1] + along[1] * s * 4.6, z]; }), { out, fields: [4, 2] });
      if (fine) for (const s of [-1, 1]) { const w = mid + (s * (to - from)) / 3; b.pipe("steel", [at(263, w, 5), at(263, w, -17)], 0.45, 10).pipe("shade", [at(263, w + 0.006, 6), at(263, w + 0.006, -18)], 0.28, 8); for (const z of [1, -12]) b.box("shade", at(261.8, w, z), [along, up, out], [1.5, 1.6, 1.8], { bevel: 0.15 }); }
    } else {
      // The wide ones: a band of windows from end to end, and a stripe of gold round each end.
      const stripe = 1.15 * RIGHT, many = 6; for (const line of LARGE) piece(b, "skin", line, { from: from + stripe * 1.4, to: to - stripe * 1.4, inner: 246, many, plate: BIG }); band(b, "glass", [[266.4, -1], [266.4, -9]], { many, from, to, fields: [4, 2] }); for (const z of [-0.9, -8.7]) band(b, "glow", [[266.9, z], [266.9, z - 0.3]], { many, from: from + stripe, to: to - stripe });
      for (const [r0, z, s] of [[266.4, -1, -1], [266.4, -9, 1]]) band(b, "shade", [[r0, z], [267.4, z]], { many, from, to, face: s });
      const whole = [...LARGE[0], ...LARGE[1]]; for (const [x, y] of [[from, from + stripe * 1.4], [to - stripe * 1.4, to]]) { const mid = (x + y) / 2; piece(b, "skin", grown(whole, 0.5), { from: x, to: y, inner: 246, plate: BIG }); piece(b, "gold", grown(whole, 0.95), { from: mid - stripe * 0.32, to: mid + stripe * 0.32, inner: 247, plate: { most: [9, 9], bare: 0, odd: 0, gap: 0.03 } }); }
      if (fine) for (let k = 1; k < many; k += 1) { const w = from + ((to - from) * k) / many, { along, out, up } = stood(w); b.box("shade", at(266.2, w, -9), [along, up, out], [0.3, 8, 0.9], { bevel: 0.08 }); }
    }
  }
  // Hatches with light in them on the top of the ring, and boxes beside them; floodlights at the foot of it.
  for (let n = 0; n < 32; n += 1) { const deg = n * 11.25 + 5.6; if ([0, 90].some((k) => Math.abs((deg % 90) - k) < 9) || Math.abs((deg % 90) - 45) < 9) continue; const way = (deg + 2 * (b.dice() - 0.5)) * RIGHT, { along, out, up } = stood(way), r = 224 + 8 * b.dice(), foot = at(r, way, 19 - (r - 222) * 0.17); b.box("shade", foot, [along, up, out], [4, 1.5, 3], { bevel: 0.4, fields: [3, 2] }); b.quad("panes", [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => foot.map((v, i) => v + along[i] * s * 3.2 + out[i] * t * 2.2 + up[i] * 1.56)), { out: up, fields: [3, 2] }); if (fine) for (let k = 0; k < 3; k += 1) { const v = foot.map((x, i) => x + along[i] * (6 + k * 2.2) + out[i] * (b.dice() - 0.5) * 5); b.box(k ? "shade" : "skin", v, [along, up, out], [0.9, 0.9 + b.dice(), 0.8 + b.dice()], { bevel: 0.12 }); } }
  for (let n = 0; n < 24; n += 1) { const way = (n + 0.5) * (TAU / 24), { along, out } = stood(way); lamps.push([...at(244.6, way, -30.4), 2.4, WHITE]); if (fine) b.box("shade", at(244.6, way, -28.2), [along, [0, 0, -1], out], [0.7, 1.7, 0.8], { bevel: 0.12 }); }
};

// A spoke: a girder with a channel along its top, thick at both ends, a strut under it, and the collar over the ring it holds.
const spoke = (b, way) => {
  const it = armAt(way), { p, along, out, up } = it, { fine } = b;
  body(b, it, "skin", { from: 64, to: 84, half: 26, low: -21, high: 29, slant: 7, then: { half: 23, low: -20, high: 24 }, plate: SOME, row: [[-4, 6]], window: "panes" });
  body(b, it, "skin", { from: 84, to: 163, half: 18.6, low: -19, high: 13, slant: [4, 0.5], under: "shade", over: "shade", plate: BIG, row: [[-7, 1]], ends: [false, false] });
  for (const s of [-1, 1]) { body(b, armAt(way, s * 13.6), "skin", { from: 84, to: 163, half: 5, low: 13, high: 18.2, slant: [0.2, 1.2], plate: { ...BIG, most: [15, 9] } }); if (fine) for (const [off, r] of [[6.6, 0.55], [5.2, 0.3], [4.3, 0.3]]) b.pipe("steel", [p(84, s * off, 14.4), p(163, s * off, 14.4)], r, 10); }
  for (let d = 92; d < 160; d += 11) { b.box("shade", p(d, 0, 13), [out, up, along], [3.6, 2, 3], { bevel: 0.4, fields: [2, 2] }); b.quad("panes", [p(d - 3, -2.4, 15.1), p(d + 3, -2.4, 15.1), p(d + 3, 2.4, 15.1), p(d - 3, 2.4, 15.1)], { out: up, fields: [2, 2] }); b.box("shade", p(d + 5.5, 0, 13), [out, up, along], [0.8, 5.6, 8.4], { bevel: 0.2, fields: [1, 5] }); }
  body(b, it, "skin", { from: 163, to: 186, half: 22, low: -26, high: 23.6, slant: 5, plate: SOME, row: [[-8, 2]], window: "panes" }); body(b, it, "shade", { from: 184, to: 188, half: 20, low: -24, high: 21, plate: SOME }); body(b, it, "skin", { from: 187.5, to: 203.5, half: 26.8, low: -31, high: 25, slant: 7, over: "shade", plate: SOME });
  // Over the ring: dark works between two ribs, with light in them.
  body(b, it, "shade", { from: 204.6, to: 246, half: 22, low: -34, high: 21.6, slant: 3, plate: { ...SOME, bare: 0.25 } }); for (const s of [-1, 1]) { body(b, armAt(way, s * 17), "skin", { from: 205, to: 245, half: 5.4, low: -35.4, high: 23.4, slant: 2, plate: SOME }); for (const d of [214, 234]) { b.box("shade", p(d, s * 6, 21.8), [out, up, along], [6, 1.6, 4.2], { bevel: 0.5 }); b.quad("panes", [p(d - 5, s * 6 - 3.4, 23.5), p(d + 5, s * 6 - 3.4, 23.5), p(d + 5, s * 6 + 3.4, 23.5), p(d - 5, s * 6 + 3.4, 23.5)], { out: up, fields: [4, 3] }); } }
  const low = (d) => -18 - 66 * Math.max(0, 1 - (d - 48) / 114) ** 1.2; for (let k = 0; k < 7; k += 1) { const d0 = 48 + (k * 114) / 7, d1 = 48 + ((k + 1) * 114) / 7; body(b, it, k % 2 ? "shade" : "skin", { from: d0, to: d1 - 0.8, half: k % 2 ? 6 : 6.8, low: low(d0) - 9, high: low(d0), then: { half: k % 2 ? 6 : 6.8, low: low(d1) - 9, high: low(d1) }, slant: 1.6, plate: SOME }); }
  body(b, it, "shade", { from: 217, to: 238, half: 5.4, low: -41.6, high: -33, slant: [2, 0.4], plate: SOME });
};

// An arm that ends in a harbour: the harbour itself goes through the end of it.
const arm = (b, it, lamps) => {
  const { p, along, out, up } = it, HIGH = 32.6, LOW = -30.6, { fine } = b;
  body(b, it, "shade", { from: 204.6, to: 248, half: 21, low: -36, high: 25.6, slant: 6, plate: { ...SOME, bare: 0.25 } }); body(b, it, "shade", { from: 246, to: 276, half: 30, low: -36, high: 27, slant: 8, plate: { ...SOME, bare: 0.2 }, row: [[-8, 4]], window: "panes" }); for (const d of [212, 226, 240, 254, 268]) body(b, it, d < 246 ? "shade" : "skin", { from: d - 1.6, to: d + 1.6, half: d < 246 ? 22.4 : 31.4, low: -37.4, high: d < 246 ? 27 : 28.6, slant: d < 246 ? 6.4 : 8.4, plate: SOME });
  body(b, it, "skin", { from: 276, to: 286, half: 36, low: LOW, high: HIGH, slant: 13, plate: BIG }); body(b, it, "shade", { from: 286, to: 318, half: 34, low: LOW + 1, high: HIGH - 0.4, slant: 12, over: "skin", under: "skin", plate: SOME, row: [[-12, -5], [3, 12]], ends: [false, false] });
  // (Ribs over the windows, and gold before the last piece.)
  for (const s of [-1, 1]) for (const d of [294, 302, 310]) b.box("shade", p(d, s * 33.6, -14), [out, up, along.map((v) => v * s)], [0.5, 28, 1.3], { bevel: 0.14, fields: [1, 6] });
  body(b, it, "skin", { from: 318, to: 334, half: 36, low: LOW, high: HIGH, slant: 13, plate: BIG, ends: [4, 1] }); body(b, it, "gold", { from: 334, to: 337.4, half: 36.7, low: LOW - 0.7, high: HIGH + 0.7, slant: 13, plate: { most: [9, 12], bare: 0, odd: 0 }, ends: [1.4, 1.4] }); body(b, it, "skin", { from: 337.4, to: 352, half: 36, low: LOW, high: HIGH, slant: 13, plate: BIG, ends: [1, false] });
  // The end of it, round the harbour's mouth: plates from the round of the harbour to the edge of the arm.
  { const c = 13, rim = (a) => { const x = Math.cos(a), y = Math.sin(a), h = 36, t = (y > 0 ? HIGH : -LOW) + (y > 0 ? -1 : 1), k = Math.min(h / Math.max(1e-6, Math.abs(x)), t / Math.max(1e-6, Math.abs(y)), (h + t - c) / (Math.abs(x) + Math.abs(y))); return p(352, x * k, 1 + y * k); }, many = 32; for (let n = 0; n < many; n += 1) { const a = (n / many) * TAU, e = ((n + 1) / many) * TAU, q = [p(352, 29.4 * Math.cos(a), 1 + 29.4 * Math.sin(a)), p(352, 29.4 * Math.cos(e), 1 + 29.4 * Math.sin(e)), rim(e), rim(a)]; b.quad("dark", q.map((v) => v.map((x, k) => x - out[k] * 0.2)), { out }); b.slab("skin", q, out, { lift: 0.3 }); } }
  // Its back: a dark spine with light in it, dishes and masts; the same below, smaller.
  body(b, it, "shade", { from: 270, to: 346, half: 10, low: HIGH - 1, high: HIGH + 3.6, slant: [0.2, 1.4], plate: SOME }); for (const d of [282, 294, 306, 340]) { b.box("shade", p(d, 0, HIGH + 3.6), [out, up, along], [4.4, 1.2, 5.4], { bevel: 0.4 }); b.quad("panes", [p(d - 3.6, -4.6, HIGH + 4.9), p(d + 3.6, -4.6, HIGH + 4.9), p(d + 3.6, 4.6, HIGH + 4.9), p(d - 3.6, 4.6, HIGH + 4.9)], { out: up, fields: [3, 3] }); }
  if (fine) for (const s of [-1, 1]) { b.pipe("steel", [p(277, s * 12, HIGH + 1), p(333, s * 12, HIGH + 1)], 0.7, 10).pipe("shade", [p(277, s * 13.6, HIGH + 0.8), p(333, s * 13.6, HIGH + 0.8)], 0.4, 8); for (let d = 280; d < 334; d += 9) b.box("shade", p(d, s * 12.6, HIGH + 0.3), [out, up, along], [0.5, 1.6, 2], { bevel: 0.1 }); }
  const ROWS = [[0, 0, 1, 1.5], [3.2, 1, 0.72, 1.2], [-2.9, 1.6, 0.8, 1.3], [1.2, -3.2, 0.6, 1.1], [-2.2, -2.8, 0.48, 1], [4.8, -1.8, 0.34, 1], [0.4, 3.6, 0.42, 1.1]], mid = p(326, 0, 0); b.box("shade", p(326, 0, HIGH + 3), [out, up, along], [6, 5, 7], { bevel: 1, fields: [3, 2] }); masts(b, mid, it, HIGH + 7.6, 78, ROWS, lamps); b.box("shade", p(326, 0, LOW + 0.6), [out, it.down, along], [6, 5.4, 7], { bevel: 1, fields: [3, 2] }); masts(b, mid, it, LOW - 4.6, -76, ROWS, lamps);
  body(b, it, "shade", { from: 262, to: 300, half: 8, low: LOW - 6, high: LOW + 1, slant: [2, 0.2], plate: SOME }); for (const s of [-1, 1]) for (const d of [322, 349]) lamps.push([...p(d, s * 36.8, 1), 2.4, d > 340 ? RED : WHITE]);
};

const core = (b, lamps) => {
  const { fine } = b, sides = (r) => (r > 60 ? 48 : r > 40 ? 36 : 24);
  for (const [name, line] of Object.entries(CORE)) { const r = Math.max(...line.map((v) => v[0])), many = sides(r); band(b, "dark", grown(line, -0.25), { many: many * 2, fields: [2, 3] }); round(b, ["lip", "skirt", "step", "collar"].includes(name) ? "shade" : "skin", line, { many, plate: ["cap", "drum", "belly"].includes(name) ? { ...BIG, most: [11, 24], bare: 0.05 } : SOME }); }
  // Floors of windows between them, with posts before them.
  const glass = (r, top, low, many, fields, name = "panes", posts = 0.5) => { band(b, name, [[r, top], [r, low]], { many, fields }); for (let n = 0; n < many; n += 1) { const { along, out, up } = stood((n / many) * TAU); b.box(n % 3 ? "shade" : "skin", at(r - 0.2, (n / many) * TAU, low), [along, up, out], [n % 3 ? posts * 0.6 : posts, top - low, 1.2], { bevel: 0.14, fields: [1, 4] }); } for (const z of [top - 0.3, low + 0.6]) band(b, "glow", [[r + 0.15, z], [r + 0.15, z - 0.35]], { many: many * 2 }); };
  glass(29.5, 104, 93, 24, [3, 3]); glass(67.6, 22, -1, 48, [3, 6], "panes", 0.8); glass(63, -12, -22, 48, [3, 3]); glass(45.6, -27.5, -72, 36, [3, 13], "panes", 0.8); glass(38.6, -119, -142, 24, [3, 7], "panes", 1.2);
  // The dome: steps of dark wall with windows, and four great ribs over it.
  for (const [r, top, low] of [[46, 89.5, 81], [52.5, 79.5, 70.5], [59, 69, 57]]) { band(b, "shade", [[r - 6.8, top + 1.2], [r, top]], { many: 72, fields: [2, 2] }); round(b, "shade", [[r - 0.6, top + 0.6], [r + 0.7, top - 0.4], [r + 0.7, top - 2.2]], { many: 36, plate: { ...SOME, bare: 0, odd: 0 } }); band(b, "glass", [[r, top - 2], [r, low + 1.4]], { many: 48, fields: [2, 2] }); band(b, "glow", [[r + 0.8, top - 2.2], [r + 0.5, top - 2.6]], { many: 72 }); round(b, "shade", [[r + 0.7, low + 1.8], [r + 0.7, low]], { many: 36, plate: { ...SOME, bare: 0, odd: 0 } }); if (fine) for (let n = 0; n < 48; n += 1) { const { along, out, up } = stood(((n + 0.5) / 48) * TAU); b.box("shade", at(r, ((n + 0.5) / 48) * TAU, low + 1), [along, up, out], [0.3, top - low - 2, 0.8], { bevel: 0.08 }); } }
  for (const way of SPOKES) { const it = armAt(way * RIGHT), { p, along, out, up } = it, line = [[43, 90], [53, 89], [66, 73], [73, 58], [79, 54], [79, 26]], wide = 10.6; for (const s of [-1, 1]) for (let k = 0; k < line.length - 1; k += 1) { const [a, c] = [line[k], line[k + 1]], l = Math.hypot(c[0] - a[0], c[1] - a[1]), n = [(a[1] - c[1]) / l, (c[0] - a[0]) / l], way_ = out.map((v, i) => v * n[0] + up[i] * n[1]), q = (h0, h1, inn = 0) => [p(c[0] - n[0] * inn, h0 * s, c[1] - n[1] * inn), p(c[0] - n[0] * inn, h1 * s, c[1] - n[1] * inn), p(a[0] - n[0] * inn, h1 * s, a[1] - n[1] * inn), p(a[0] - n[0] * inn, h0 * s, a[1] - n[1] * inn)]; b.quad("dark", q(5, wide, 0.2), { out: way_ }); b.plated("skin", q(5, wide), way_, SOME); b.quad(k % 2 ? "panes" : "shade", q(0, 5, 1.6), { out: way_, fields: [2, Math.max(2, Math.round(l / 3))] }); for (const [h, face] of [[5, -1], [wide, 1]]) b.quad("shade", [p(c[0] - 10, h * s, c[1] - 8), p(c[0], h * s, c[1]), p(a[0], h * s, a[1]), p(a[0] - 10, h * s, a[1] - 8)], { out: along.map((v) => v * s * face), fields: [3, 3] }); } }
  // Lit squares on the shelf of the drum, white shields and gold round the lower drum, ribs and pipes down the stem.
  for (let n = 0; n < 24; n += 1) { const way = ((n + 0.5) / 24) * TAU, { along, out, up } = stood(way); if (n % 6 > 0 && n % 6 < 5 && n % 2) { b.box("shade", at(66, way, 56.6), [along, up, out], [4, 1.2, 2.6], { bevel: 0.3 }); b.quad("panes", [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => at(66, way, 57.9).map((v, i) => v + along[i] * s * 3.2 + out[i] * t * 1.9)), { out: up, fields: [3, 1] }); } }
  round(b, "gold", [[55.2, -108.5], [55.2, -111.5]], { many: 36, plate: { bare: 0, odd: 0 } }); round(b, "gold", [[39.1, 110.6], [39.1, 108.6]], { many: 36, plate: { bare: 0, odd: 0 } }); round(b, "gold", [[76.6, 31], [76.6, 28.6]], { many: 48, plate: { bare: 0, odd: 0 } });
  for (let n = 0; n < 8; n += 1) { const way = ((n + 0.5) / 8) * TAU, it = armAt(way); body(b, it, "skin", { from: 36, to: 42.5, half: 5.4, low: -141, high: -120, slant: 1.4, plate: SOME, ends: [false, true] }); body(b, it, "shade", { from: 43, to: 49, half: 3.2, low: -70, high: -29, slant: 1, plate: SOME, ends: [false, true] }); body(b, armAt(way + TAU / 16), "skin", { from: 24, to: 29.6, half: 2.6, low: -186, high: -166, slant: 0.8, plate: SOME, ends: [false, true] }); if (fine) for (const s of [-4.6, 4.6, 5.8]) b.pipe("steel", [it.p(47, s, -29), it.p(47, s, -71)], 0.5, 8); }
  for (const [r, z, thick] of [[72.4, 23.4, 0.5], [68.8, -0.4, 0.4], [47.2, -28.6, 0.5]]) hoop(b, "steel", r, z, thick, { many: 96, sides: 8 });
  // A wood of masts on its head and under its foot.
  { const it = armAt(0); round(b, "shade", [[1, 136], [16, 136], [18, 134.6], [18, 132.6]], { many: 24, plate: SOME }); band(b, "panes", [[22, 134.4], [22, 133]], { many: 24, fields: [2, 1] }); for (let n = 0; n < 12; n += 1) { const w = (n / 12) * TAU, v = at(25, w, 133.4); b.box(n % 3 ? "shade" : "gold", v, [stood(w).along, it.up, stood(w).out], [2.4, 2.4 + 2 * b.dice(), 2.2], { bevel: 0.4 }); }
    masts(b, [0, 0], it, 135.6, 198, [[-6, 4, 1, 2], [8, -3, 0.98, 1.9], [2, 8, 0.62, 1.7], [-9, -6, 0.7, 1.7], [5, 5, 0.46, 1.6], [-2, -10, 0.52, 1.6], [11, 6, 0.36, 1.4], [-12, 3, 0.4, 1.4], [0, 0, 0.55, 2.4], [4, -10, 0.34, 1.4], [-5, 11, 0.3, 1.5], [12, -5, 0.44, 1.3], [-14, -3, 0.24, 1.6]], lamps); masts(b, [0, 0], it, -206, -280, [[0, 0, 1, 1.9], [4, 3, 0.7, 1.4], [-4, 2, 0.62, 1.4], [2, -5, 0.52, 1.2], [-3, -4.6, 0.42, 1.2], [8, -1, 0.34, 1], [-8, 0, 0.3, 1], [1, 7.4, 0.38, 1]], lamps); }
  for (let n = 0; n < 12; n += 1) lamps.push([...at(77.6, (n + 0.5) * (TAU / 12), 40), 2, n % 3 ? WHITE : RED]);
};
