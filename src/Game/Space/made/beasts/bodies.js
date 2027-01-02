/*! Open Historia — made worlds: the animals of the great swamp, how they are built © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One place, one family: all three have the dark wet skin of the swamp, the violet caps of its mushrooms grow on them, and what shines on them is the cyan of its drops. Metres; the nose looks to -z, 0 is the middle of the trunk.
import { mix } from "../noise.js";
import { blend, createNet, PART, tone } from "./net.js";

const TURN = Math.PI * 2, bump = (v, at, wide) => Math.exp(-(((v - at) / wide) ** 2)), CYAN = "#7ceef4";
const CAP = { top: blend(tone("#7a4cc8"), tone("#5b34a4"), tone("#3c2278")), under: blend(tone("#3f8f96", 0.25), tone("#1c3d48")) };
/** Four legs of one sort: `r(v)`: how thick, from the hip (0) to the foot (1). */
const legs = (net, r, dyed, [around, rings] = [8, 14]) => { for (let n = 0; n < 4; n += 1) net.tube((v) => [0, -v, 0], (v) => [r(v), r(v)], [around, rings], { along: "y", part: PART.leg + n, dyed, way: (_, v) => v }); };
const eyes = (net, [x, y, z], r, { part = PART.head, white = "#06090c", glow = 0.5 } = {}) => { for (const s of [-1, 1]) { net.ball([x * s, y, z], [r, r, r], [10, 7], { part, dyed: () => tone(white) }); net.ball([(x + r * 0.46) * s, y + r * 0.30, z - r * 0.42], [r * 0.44, r * 0.44, r * 0.44], [10, 7], { part, always: 1, dyed: () => tone(CYAN, glow) }); } };

/** The reedwalker: a grazer on stilts, taller than a man, with a garden of small caps on its back. */
const walker = (fine) => {
  const net = createNet(fine), skin = blend(tone("#2f6872"), tone("#265260"), tone("#233f54")), belly = tone("#8a86b4"), full = (v) => Math.sin(Math.PI * (0.04 + 0.92 * v ** 0.82)) ** 0.62;
  // (On the flank a row of spots that shine: they tell the others that something comes.)
  net.tube((v) => [0, 0.10 * Math.sin(v * Math.PI) - 0.05 * v, mix(-0.86, 0.92, v)], (v, a) => [0.33 * full(v), (Math.sin(a) > 0 ? 0.34 : 0.40) * full(v)], [40, 72], { part: 0, dyed: (u, v, up) => { const c = up < -0.25 ? blend(skin(v), belly)(Math.min(1, (-0.25 - up) * 1.9)) : skin(v), n7 = v * 7, spot = up > 0 && v > 0.13 && v < 0.87 ? Math.max(0, 1 - Math.hypot((n7 - Math.round(n7)) * 2.7, (up - 0.16) * 5.2)) ** 0.5 : 0; return [...[0, 1, 2].map((k) => mix(c[k], tone(CYAN)[k], spot * 0.8)), spot]; } });
  for (const [x, y, z, r, h] of [[0.02, 0.33, -0.30, 0.17, 0.10], [-0.14, 0.36, 0.02, 0.21, 0.13], [0.15, 0.34, 0.16, 0.16, 0.09], [-0.02, 0.37, 0.40, 0.19, 0.11], [0.10, 0.29, 0.62, 0.11, 0.07], [-0.13, 0.28, 0.66, 0.09, 0.06]]) { net.tube((v) => [x * (0.9 + 0.1 * v), mix(y - 0.12, y + 0.03, v), z], () => [r * 0.22, r * 0.22], [7, 2], { along: "y", dyed: () => tone("#39485c") }); net.cap([x, y, z], r, h, CAP, {}); }
  // (A tail like a reed, with a light at its end.)
  net.tube((v) => [0, -0.04 - 0.55 * v * v, 0.86 + 0.50 * v], (v) => [0.055 * (1 - v) + 0.012 + 0.030 * bump(v, 0.94, 0.06), 0.055 * (1 - v) + 0.012 + 0.030 * bump(v, 0.94, 0.06)], [8, 14], { dyed: (_, v) => blend(skin(1), tone("#2a5f68"), tone(CYAN, 0.9))(v ** 3), sways: 1 });
  net.tube((v) => [0, 0, -v], (v) => { const r = 0.15 * (1 - v) ** 1.5 + 0.068 + 0.02 * bump(v, 0.5, 0.3); return [r, r * 1.12]; }, [14, 22], { part: PART.neck, dyed: (_, v, up) => blend(skin(v * 0.4), belly)(Math.max(0, -up - 0.2) * 0.9) });
  // The head: long and narrow, a soft snout for reeds, two fronds laid back.
  net.tube((v) => [0, 0.05 - 0.10 * v * v, mix(0.10, -0.52, v)], (v) => { const r = 0.105 * Math.sin(Math.PI * (0.10 + 0.84 * v ** 0.7)) ** 0.6 * (1 - 0.35 * v); return [r, r * 1.05]; }, [16, 18], { part: PART.head, dyed: (_, v, up) => blend(skin(0), tone("#34606a"), tone("#8a86b4"))(v * 0.8 + Math.max(0, -up) * 0.2) });
  for (const s of [-1, 1]) net.sheet((u, v) => { const w = 0.055 * Math.sin(Math.PI * (0.12 + 0.88 * v)) * (1 - 0.3 * v); return [s * (0.07 + 0.16 * v) + (u - 0.5) * w * 0.6, 0.12 + 0.16 * v - 0.10 * v * v + Math.abs(u - 0.5) * 0.03, 0.04 + 0.36 * v + (u - 0.5) * w * 1.4]; }, [3, 9], { part: PART.head, dyed: (_, v) => blend(tone("#2b5560"), tone("#6a4ab0"), tone(CYAN, 0.7))(v), sways: 0.35 });
  eyes(net, [0.083, 0.085, -0.13], 0.036);
  legs(net, (v) => 0.030 + 0.125 * (1 - v) ** 2.6 + 0.018 * bump(v, 0.5, 0.055) + 0.070 * bump(v, 1.0, 0.035), (_, v) => blend(skin(0.6), tone("#28505e"), tone("#3a7f86"), tone("#1e3842"))(v));
  return net.done();
};

/** The mirelurk: long, low and wide. In the water one sees two eyes and a row of dead twigs, and the twigs are its back. */
const lurker = (fine) => {
  const net = createNet(fine), back = blend(tone("#3a3158"), tone("#43366a"), tone("#2a2c48")), belly = tone("#6d6a92"), girth = (v) => Math.sin(Math.PI * Math.min(1, 0.16 + v * 0.60)) ** 0.9 * (1 - v ** 2.4) + 0.02;
  net.tube((v) => [0, 0.02 - 0.16 * v ** 2, mix(-1.18, 2.35, v)], (v, a) => { const s = Math.sin(a); return [0.52 * girth(v), (s > 0 ? 0.31 : 0.25) * girth(v) * (1 + 0.55 * v)]; }, [26, 46], { dyed: (u, v, up) => { const c = blend(back(v), belly)(Math.max(0, -up - 0.15) * 1.1), stripe = bump(up, 0.10, 0.12) * (Math.sin(v * 46 + Math.cos(u * TURN) * 1.5) > 0.2 ? 1 : 0); return [...[0, 1, 2].map((k) => mix(c[k], tone("#6a55b8")[k], stripe * 0.75)), 0]; }, sways: 0 });
  // (Twigs along its back, as on the dead trees here, shorter towards the tail.)
  for (let n = 0; n < 13; n += 1) { const t = n / 12, z = mix(-0.82, 1.75, t), high = (0.16 + 0.24 * Math.sin(Math.PI * (0.15 + t * 0.7))) * (n % 3 === 1 ? 1.3 : 0.85), x = (n % 2 ? 1 : -1) * 0.10 * (1 - t), lean = (n % 2 ? 1 : -1) * 0.10; const foot = 0.31 * girth((z + 1.18) / 3.53) * (1 + 0.1) - 0.04 - 0.16 * ((z + 1.18) / 3.53) ** 2; net.tube((v) => [x + lean * v, foot + high * v, z + 0.16 * v * v], (v) => [0.034 * (1 - v) + 0.006, 0.042 * (1 - v) + 0.006], [6, 5], { along: "y", dyed: (_, v) => blend(tone("#2a2440"), tone("#5a4a86"), tone("#9f8fd0"))(v) }); }
  net.tube((v) => [0, 0, -v], (v) => [0.40 - 0.02 * v, 0.24 - 0.01 * v], [22, 5], { part: PART.neck, dyed: (_, v, up) => blend(back(0), belly)(Math.max(0, -up - 0.15) * 1.1) });
  // The head: flat as a spade and wide at the cheeks.
  const wide = (v) => 0.40 * Math.sqrt(Math.max(0, 1 - (Math.max(0, v - 0.28) / 0.72) ** 2.6)) * (0.90 + 0.14 * bump(v, 0.25, 0.2));
  net.sheet((u, v) => { const a = u * Math.PI, w = wide(v), high = (0.20 - 0.11 * v) * (0.25 + 0.75 * Math.sqrt(Math.max(0, 1 - v ** 5))); return [Math.cos(a) * w, Math.max(0, Math.sin(a)) ** 0.8 * high + 0.015, mix(0.12, -0.84, v)]; }, [Math.round(20 * fine) + 4, Math.round(18 * fine) + 4], { part: PART.head, out: (_, v) => [0, -0.05, mix(0.05, -0.74, v)], dyed: (u, v) => { const up = Math.sin(u * Math.PI); return blend(tone("#55488c"), back(0), back(0.4))(up); } });
  net.sheet((u, v) => [mix(-1, 1, u) * wide(v) * 0.985, 0.012, mix(0.12, -0.84, v)], [6, 10], { part: PART.head, out: () => [0, 1, -0.3], dyed: (_, v) => blend(tone("#39d6e0", 1), tone("#4a3f74", 0.25))(v * 1.3) });
  net.sheet((u, v) => { const a = Math.PI + u * Math.PI; return [Math.cos(a) * wide(v) * 0.94, Math.sin(a) * (0.13 - 0.08 * v) * (0.3 + 0.7 * Math.sqrt(Math.max(0, 1 - v ** 5))) - 0.005, mix(0.10, -0.79, v)]; }, [Math.round(16 * fine) + 4, Math.round(14 * fine) + 4], { part: PART.jaw, out: (_, v) => [0, 0.08, mix(0.05, -0.70, v)], dyed: (_, v) => blend(belly, tone("#57507e"))(v) });
  net.sheet((u, v) => [mix(-1, 1, u) * wide(v) * 0.92, -0.008, mix(0.10, -0.79, v)], [6, 10], { part: PART.jaw, out: () => [0, -1, -0.3], dyed: (_, v) => blend(tone("#39d6e0", 1), tone("#4a3f74", 0.25))(v * 1.3) });
  // (Teeth like thorns, above and below, all round the rim.)
  if (fine > 0.5) for (const [part, s] of [[PART.head, -1], [PART.jaw, 1]]) for (let n = 0; n < 17; n += 1) { const q = (n + (s > 0 ? 0.5 : 0)) / 17, side = q < 0.5 ? -1 : 1, v = 0.30 + 0.685 * (1 - Math.abs(q - 0.5) * 2) ** 0.72, x = side * wide(v) * (s > 0 ? 0.86 : 0.91), z = mix(0.12, -0.84, v) * (s > 0 ? 0.94 : 0.99), long = 0.045 + 0.035 * (n % 3 === 0 ? 1 : 0); net.tube((t) => [x * (1 - 0.06 * t), s * long * t, z + 0.02 * t], (t) => [0.013 * (1 - t) + 0.001, 0.013 * (1 - t) + 0.001], [5, 2], { along: "y", part, dyed: () => tone("#d9d4ea"), way: () => 0 }); }
  // (A collar of fronds behind its head, and two feelers with a light at the end, which other animals take for a drop of the mushrooms.)
  for (let n = 0; n < 9; n += 1) { const a = mix(-0.25, Math.PI + 0.25, n / 8), c = Math.cos(a), s = Math.sin(a), long = 0.30 + 0.12 * (n % 2); net.sheet((u, v) => { const w = (u - 0.5) * 0.13 * Math.sin(Math.PI * (0.25 + 0.75 * v)), r = 0.24 + long * v; return [c * r * 1.45 - s * w, s * r * 0.85 - 0.04 + c * w, 0.10 + 0.34 * v * v + Math.abs(u - 0.5) * 0.05]; }, [2, 7], { part: PART.head, sways: 0.2, dyed: (_, v) => blend(tone("#2a2148"), tone("#6a4ab0"), tone(CYAN, 0.75))(v ** 1.5) }); }
  for (const s of [-1, 1]) net.tube((v) => [s * (0.24 + 0.34 * v), 0.06 + 0.30 * Math.sin(v * 2.4), -0.62 - 0.42 * v], (v) => { const r = 0.016 * (1 - v) + 0.005 + 0.026 * bump(v, 0.95, 0.05); return [r, r]; }, [6, 14], { part: PART.lamp, dyed: (_, v) => blend(tone("#2a2148"), tone("#4a3a86"), tone(CYAN, 1))(v ** 3) });
  eyes(net, [0.20, 0.155, -0.26], 0.058, { glow: 0.95 });
  legs(net, (v) => 0.045 + 0.085 * (1 - v) ** 1.5 + 0.075 * bump(v, 1.0, 0.07), (_, v) => blend(back(0.2), tone("#3c3262"), tone("#5a4e98"))(v), [9, 12]);
  return net.done();
};

/** The lampkin: as high as a man's knee, all eyes, with a cap on its head and a drop of light before its face. */
const lampkin = (fine) => {
  const net = createNet(fine), fur = blend(tone("#3a7a7e"), tone("#2b5f68"), tone("#234a58")), belly = tone("#a9a2cc");
  net.tube((v) => [0, 0.02 * Math.sin(v * Math.PI), mix(-0.15, 0.24, v)], (v) => { const r = 0.155 * Math.sin(Math.PI * (0.10 + 0.86 * v ** 0.9)) ** 0.55; return [r, r * 1.02]; }, [18, 16], { dyed: (_, v, up) => blend(fur(v), belly)(Math.max(0, -up - 0.1) * 1.1) });
  net.tube((v) => [0, 0.01 + 0.12 * v, 0.22 + 0.14 * v], (v) => [0.045 * (1 - v) + 0.010 + 0.020 * bump(v, 0.9, 0.12), 0.045 * (1 - v) + 0.010 + 0.020 * bump(v, 0.9, 0.12)], [7, 7], { dyed: (_, v) => blend(fur(1), tone("#6a4ab0"), tone(CYAN, 0.5))(v), sways: 0.6 });
  net.tube((v) => [0, 0, -v], () => [0.085, 0.085], [12, 4], { part: PART.neck, dyed: (_, v, up) => blend(fur(0), belly)(Math.max(0, -up - 0.1) * 1.1) });
  net.ball([0, 0.03, -0.05], [0.145, 0.130, 0.135], [20, 14], { part: PART.head, dyed: (_, v) => blend(fur(0), fur(0), belly)(v * 1.15) }); net.ball([0, -0.02, -0.165], [0.050, 0.034, 0.034], [10, 7], { part: PART.head, dyed: () => belly });
  eyes(net, [0.082, 0.045, -0.140], 0.046, { glow: 0.22 }); net.cap([0, 0.115, -0.02], 0.215, 0.125, CAP, { part: PART.head });
  for (const [x, z] of [[0.10, 0.06], [-0.11, 0.02], [0.01, 0.12], [-0.03, -0.10]]) net.ball([x, 0.205 - 0.5 * (x * x + z * z) / 0.1, z - 0.02], [0.022, 0.012, 0.022], [7, 5], { part: PART.head, dyed: () => tone("#a68be0") });
  // (Its light: a stalk out of the cap, and the drop that hangs from it.)
  net.tube((v) => [0, 0.22 + 0.17 * Math.sin(v * 2.3), -0.04 - 0.27 * v], (v) => [0.009 * (1 - 0.5 * v) + 0.002, 0.009 * (1 - 0.5 * v) + 0.002], [6, 10], { along: "y", part: PART.lamp, way: (_, v) => v, dyed: (_, v) => blend(tone("#3c2278"), tone("#45878e", 0.3))(v) });
  net.sheet((u, v) => { const a = u * TURN, r = 0.040 * Math.sin(Math.PI * v ** 0.62) ** 0.9; return [Math.cos(a) * r, 0.345 - 0.115 * v, -0.31 + Math.sin(a) * r]; }, [Math.round(8 * fine) + 3, Math.round(7 * fine) + 3], { part: PART.lamp, way: () => 1, out: () => [0, 0.27, -0.31], dyed: () => tone("#8af2f8", 0.92) });
  legs(net, (v) => 0.022 + 0.030 * (1 - v) ** 1.4 + 0.026 * bump(v, 1.0, 0.09), (_, v) => blend(fur(0.6), tone("#234a58"), tone("#1a2e3a"))(v), [7, 9]);
  return net.done();
};

/** How each stands: `hips`: where the front and the hind legs begin [to the side, up, ahead]; `bones`: how long the upper and the lower leg are; `bend`: where the knees point, front and hind [to the side, up, ahead]; `neck`: where it begins and where its bend goes; `hinge`: where the jaw hangs; `stands`: how high the middle of the trunk is; `feet`: where the feet like to stand. */
export const FRAMES = Object.freeze({
  walker: { make: walker, hips: [[0.20, -0.16, 0.50], [0.20, -0.12, -0.56]], bones: [1.10, 1.10], bend: [[0, 0, -1], [0, 0, 1]], neck: [[0, 0.06, 0.66], [0, 0.55, 0.62]], hinge: [0, 0, 0], stands: 2.02, feet: [[0.25, 0.46], [0.25, -0.62]], far: [22, 260] },
  lurker: { make: lurker, hips: [[0.36, 0.0, 0.72], [0.34, -0.02, -0.52]], bones: [0.50, 0.50], bend: [[0.8, 1, 0], [0.8, 1, 0]], neck: [[0, 0.02, 1.02], [0, 0.02, 0.12]], hinge: [0, -0.01, -0.06], stands: 0.52, feet: [[0.84, 0.86], [0.80, -0.42]], far: [18, 200] },
  lampkin: { make: lampkin, hips: [[0.075, -0.09, 0.09], [0.08, -0.08, -0.13]], bones: [0.14, 0.14], bend: [[0.2, 0, -1], [0.2, 0, 1]], neck: [[0, 0.03, 0.03], [0, 0.05, 0.07]], hinge: [0, 0, 0], stands: 0.285, feet: [[0.095, 0.11], [0.10, -0.15]], far: [14, 120] },
});
