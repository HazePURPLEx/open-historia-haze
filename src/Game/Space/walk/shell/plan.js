/*! Open Historia — the city of the Ouranth, where everything stands © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The city lies in a long valley and climbs both its sides in terraces, each a street with houses on one side and a view on the other. The avenue on the valley's floor leads north to the crown: two great horns that stand
// so that the dim star is held between them. Metres; x east, z south; turns from the north to the right. Pure.
import { hash } from "../../ground/land.js";

const mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** The dim star: how high its middle stands over the horizon and how far it reaches from there, in degrees. */
export const HEART = Object.freeze({ high: 10.2, half: 7.0 });
/** The crown, and the round place before it. */
export const CROWN = Object.freeze({ z: -640, r: 190 }), SOUTH = 1150;
/** The terraces: how many, how far from one to the next, how high each step is; how much of it is street. */
export const TIERS = Object.freeze({ many: 11, deep: 56, step: 17, street: 14 });
const half = (z) => mix(38, CROWN.r, smooth(420, CROWN.z, z));
/** A line round the valley, `off` metres up its sides: from the south-east round the crown to the south-west. `t` from 0 to 1. Gives [x, z, the way out of the valley]. */
export const round = (off) => { const side = SOUTH - CROWN.z, bow = Math.PI * (CROWN.r + off), all = side * 2 + bow; return { long: all, at(s) { if (s < side || s > all - side) { const east = s < side, z = SOUTH - (east ? s : all - s), w = half(z) + off, dz = 4, lean = (half(z + dz) - half(z - dz)) / (2 * dz), l = Math.hypot(1, lean); return [(east ? 1 : -1) * w, z, (east ? 1 : -1) / l, -lean / l]; } const a = (s - side) / (CROWN.r + off); return [Math.cos(a) * (CROWN.r + off), CROWN.z - Math.sin(a) * (CROWN.r + off), Math.cos(a), -Math.sin(a)]; } }; };
/** How far up the sides a place lies: 0 at the foot of the first terrace, below 0 on the valley's floor. */
export const up = (x, z) => (z > CROWN.z ? Math.abs(x) - half(z) : Math.hypot(x, z - CROWN.z) - CROWN.r);
export const levelOf = (off) => (off < 0 ? 0 : Math.min(TIERS.many, 1 + Math.floor(off / TIERS.deep)));
/** Every line that a terrace ends on, drawn as short straight pieces: { points: [x, z, out x, out z], long: how far along each lies, at(u) } for terrace `t` (1 is the lowest). What stands along a wall goes by `u`, as its niches do (look.js). */
const drawn = new Map(), BIT = 9; export const wallOf = (t) => {
  if (!drawn.has(t)) { const line = round((t - 1) * TIERS.deep), n = Math.round(round(0).long / BIT), points = Array.from({ length: n + 1 }, (_, k) => line.at((k / n) * line.long)), long = [0]; for (let k = 1; k <= n; k += 1) long.push(long[k - 1] + Math.hypot(points[k][0] - points[k - 1][0], points[k][1] - points[k - 1][1]));
    drawn.set(t, { points, long, all: long[n], at(u) { let lo = 0, hi = n; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (long[m] <= u) lo = m; else hi = m; } const f = (u - long[lo]) / (long[hi] - long[lo]), a = points[lo], c = points[hi]; return a.map((v, k) => mix(v, c[k], f)); } }); } return drawn.get(t);
};
/** The stairs up through all the terraces: where on the valley's axis they lie, and at which angles round the crown, from the east. */
export const STAIRS = Object.freeze([880, 560, 240, -80, -400]), ANGLES = Object.freeze([0.18, 0.36, 0.64, 0.82].map((v) => v * Math.PI));
/** `straight`: how far one reaches from its wall, and half its width; `arms`: the two that lie along the lowest wall, from a landing: half the landing, how long each is, how wide. */
export const STAIR = Object.freeze({ long: 27, half: 6.5, landing: 4, arm: 31, wide: 6 });
/** Each flight: the middle of its top edge, the way out of the valley, the level of its foot. */
export const FLIGHTS = Object.freeze(Array.from({ length: TIERS.many }, (_, n) => { const line = round(n * TIERS.deep), side = SOUTH - CROWN.z, r = CROWN.r + n * TIERS.deep; return [...STAIRS.flatMap((v) => [line.at(SOUTH - v), line.at(line.long - (SOUTH - v))].map((at) => [at, !n])), ...ANGLES.map((v) => [line.at(side + v * r), false])].map(([[x, z, ox, oz], arms]) => Object.freeze({ x, y: n * TIERS.step, z, ox, oz, arms, tier: n, turn: Math.atan2(-ox, oz) })); }).flat());
/** How high one stands on a flight at x, z, or -Infinity beside it. */
const onFlight = ({ x, y, z, ox, oz, arms }, px, pz) => { const dx = px - x, dz = pz - z, out = -(dx * ox + dz * oz), along = Math.abs(dx * oz - dz * ox); if (arms) return out < -0.5 || out > STAIR.wide || along > STAIR.landing + STAIR.arm ? -Infinity : y + TIERS.step * Math.min(1, 1 - (along - STAIR.landing) / STAIR.arm); return out < -0.5 || out > STAIR.long || along > STAIR.half ? -Infinity : y + TIERS.step * Math.min(1, 1 - out / STAIR.long); };
/** Whether a stair or a bridge comes to the edge of terrace `t` at x, z, `by` metres to either side. */
const cameUp = Array.from({ length: TIERS.many + 1 }, (_, t) => FLIGHTS.filter((one) => one.tier === t - 1).map((one) => [one.x, one.z, one.arms ? STAIR.landing : STAIR.half]));
export const opens = (t, x, z, by = 0) => { for (const [fx, fz, half_] of cameUp[t] || []) { const wide = half_ + by; if (Math.abs(fx - x) < wide && Math.abs(fz - z) < wide && Math.hypot(fx - x, fz - z) < wide) return true; } for (const one of BRIDGES) if (Math.abs(z - one.z) < 5.4 + by && one.y === t * TIERS.step && Math.abs(Math.abs(x) - one.half) < 9) return true; return false; };
/** How high the ground is at x, z for somebody whose feet are at `y`: on a bridge or under it. */
export const groundOf = (x, z, y = -Infinity) => {
  const off = up(x, z), level = levelOf(off); let high = level * TIERS.step; const by = HALO.r + 9 - Math.hypot(x - HALO.x, z - HALO.z); if (by > 0) high = Math.max(high, HALO.y + 1.2 * Math.min(1, by / 3));
  const R = Math.hypot(x, z - CROWN.z); if (R < STEPS.from) return Math.min(STEPS.high, ((STEPS.from - R) / (STEPS.from - STEPS.to)) * STEPS.high);
  if (off > -STAIR.long - 9) for (const one of FLIGHTS) if (one.tier === level && Math.abs(one.x - x) < 40 && Math.abs(one.z - z) < 40) high = Math.max(high, onFlight(one, x, z));
  for (const one of BRIDGES) if (Math.abs(z - one.z) < BRIDGE && Math.abs(x) < one.half) { const deck = deckOf(one, x); if (y > deck - 2.5) high = Math.max(high, deck); } return high;
};
/** Bridges from one side of the valley to the other: where, from which terrace. */
export const BRIDGES = Object.freeze([[690, 2], [330, 3], [-30, 2]].map(([z, tier]) => Object.freeze({ z, y: tier * TIERS.step, half: half(z) + (tier - 1) * TIERS.deep + 1 })));
/** What stands on the terraces. `kind`: which of built.js KINDS. The nearer to the crown the higher; great towers stand alone or in threes, never in a row. */
export const GREAT = Object.freeze([[3, 1, 470], [4, 1, 60], [2, -1, 280], [4, -1, 760], [5, -1, -120], [3, -1, -470], [4, 1, -420], [6, 1, 330], [7, -1, 420], [7, 1, -160], [6, -1, -560], [5, 1, 800], [8, 1, 620], [8, -1, 120]].map(([tier, east, z], n) => Object.freeze({ tier, east, z, kind: n % 3 === 1 ? "wing" : n % 3 ? "needle" : "spire", s: [1.0, 0.92, 0.78, 0.86, 1.08, 1.12, 0.96, 1.05, 0.9, 1.15, 1.2, 0.8, 0.95, 1.0][n] })));
/** No two neighbours are of quite the same pearl. */
const TONES = ["#ffffff", "#fbf3ee", "#f3ecfb", "#fdeef0", "#e9eef8", "#e3dcea", "#f6e9da"];
/** The halo: a ring of feathers on horns, under which the oldest of the sleepers hang; a great open place under it. */
export const HALO = Object.freeze({ x: -238, z: 330, y: 3 * TIERS.step, r: 74 });
const WIDE = { bud: 21, home: 25, tall: 25, row: 58, front: 56, front2: 48, hall: 62, slim: 24 };
/** Where along the line `off` metres up something comes through the houses of terrace `tier`: stairs, and bridges over them. */
const ways = (off, tier) => { const side = SOUTH - CROWN.z, all = round(off).long, r = CROWN.r + off, both = [...STAIRS, ...BRIDGES.filter((one) => one.y > tier * TIERS.step).map(({ z }) => z)].map((z) => SOUTH - z); return [...both, ...ANGLES.map((v) => side + v * r), ...both.map((v) => all - v)]; };
export const STANDING = Object.freeze((() => {
  const out = []; for (let tier = 1; tier <= TIERS.many; tier += 1) {
    const off = (tier - 1) * TIERS.deep, mid = off + TIERS.street + 17, line = round(mid), open = ways(mid, tier), far = tier === TIERS.many ? 2 : 1; let s = 12; for (let n = 0; s + WIDE.bud < line.long - 12; n += 1) { // (The last before the wall across the valley is one that has room.)
     
      const d = (m) => hash(n, tier, m), [x0, z0] = line.at(s), near = 1 - smooth(250, 1500, Math.hypot(x0, z0 - CROWN.z)), pick = d(701), first = pick < 0.09 * far ? "slim" : pick < 0.13 + 0.03 * near ? "hall" : pick < 0.26 ? "tall" : pick < 0.50 ? "front" : pick < 0.68 ? "front2" : pick < 0.77 ? "row" : pick < 0.90 ? "home" : "bud", left = line.long - 12 - s, kind = WIDE[first] <= left ? first : left > WIDE.home ? "home" : "bud", wide = WIDE[kind], at = line.at(s + wide / 2), [x, z, ox, oz] = at; const way = open.find((v) => s + wide > v - 9 && s < v + 9); if (way !== undefined) { s = way + 9.5; continue; } const room = Math.min(...open.map((v) => Math.abs(v - s - wide / 2))) - STAIR.half - 1.5; s += wide + 2 + 13 * d(702) ** 4;
      if (Math.hypot(x - HALO.x, z - HALO.z) < HALO.r + 22 || GREAT.some((one) => one.tier === tier && Math.sign(x) === one.east && Math.abs(z - one.z) < 34 + wide / 2)) continue;
      out.push(Object.freeze({ kind, hex: TONES[Math.floor(d(706) * TONES.length)], x: x + ox * (d(703) - 0.5) * 5, y: tier * TIERS.step, z: z + oz * (d(703) - 0.5) * 5, turn: Math.atan2(-ox, oz) + (d(704) - 0.5) * 0.12, s: Math.min(room / (wide / 2), (kind.startsWith("front") ? 0.92 + 0.14 * d(705) : 0.74 + 0.62 * d(705) ** 1.6) * (kind === "slim" || kind === "tall" ? 0.85 + 0.45 * near : 1)) }));
    }
  } for (const { tier, east, z, kind, s } of GREAT) { const w = half(z) + (tier - 1) * TIERS.deep + TIERS.street + 24; out.push(Object.freeze({ kind, x: east * w, y: tier * TIERS.step, z, turn: east > 0 ? -Math.PI / 2 : Math.PI / 2, s })); } return out;
})());
/** The steps up to the round hall: from how far off its middle to how far, and how high. */
export const STEPS = Object.freeze({ from: 128, to: 92, high: 12.6 });
/** Inside it: how high its floor lies, how far it reaches, how high the small star hangs; half as wide as its gate, and how high. */
export const HALL = Object.freeze({ floor: 12.6, r: 66, ember: 50, gate: 6.5, high: 23 });
/** Half as wide as one can walk on them; how high the way is at x. */
export const BRIDGE = 4.7, deckOf = ({ y, half: h }, x) => y + h * 0.10 * (1 - (x / h) ** 2);
/** The wall across the mouth of the valley (end.js), and the gate in its middle that is always shut: half as wide as the house over it is; how many storeys of windows stand over the niches of each terrace, the lowest first; where that ends. */
export const END = Object.freeze({ first: 38, storey: 4.2, storeys: Object.freeze([15, 13, 11, 10, 9, 8, 7, 7, 6, 6, 5]) }), topOf = (t) => t * TIERS.step + TIERS.step + END.storeys[t - 1] * END.storey;
/** Its round towers: two beside the gate, and others where it steps up. `s`: how wide against the two (their foot reaches 19 m); `high`: up to the roof. */
export const TOWERS = Object.freeze([-1, 1].flatMap((side) => [{ x: side * 48, y: 0, high: 118, s: 1, luck: 0.31 + side * 0.2 }, ...[[3, 0.72, 34], [5, 0.86, 62], [8, 0.70, 30], [11, 0.95, 48]].map(([t, s, more]) => ({ x: side * (END.first + (t - 1) * TIERS.deep), y: (t - 1) * TIERS.step, high: topOf(t) - (t - 1) * TIERS.step + more * (0.8 + 0.4 * hash(t, side, 813)), s, luck: hash(t, side, 814) }))]).map((one) => Object.freeze({ z: SOUTH - 2, ...one })));
/** The feet of the two horns before the gate, each on a round step `r` wide. */
export const GATE_HORNS = Object.freeze([-1, 1].map((side) => Object.freeze({ x: side * 30, z: SOUTH - 9, r: 7 })));
/** Whether nothing of that stands at x, z, `by` metres round it: there the terraces' rails, lamps, porches and seats leave off. */
const clearOfEnd = (by) => ({ x, z }) => TOWERS.every((one) => Math.hypot(x - one.x, z - one.z) > 19 * one.s + by) && GATE_HORNS.every((one) => Math.hypot(x - one.x, z - one.z) > one.r + by);
/** The lamps along the avenue and the terraces' edges. */
export const POSTS = Object.freeze(Array.from({ length: 34 }, (_, n) => SOUTH - 40 - n * 44).flatMap((z) => [-1, 1].map((side) => Object.freeze({ x: side * (half(z) * 0.44), y: 0, z, turn: side > 0 ? -Math.PI / 2 : Math.PI / 2 }))));
export const EDGES = Object.freeze(Array.from({ length: TIERS.many }, (_, n) => { const t = n + 1, wall = wallOf(t), out = []; for (let u = 9; u < wall.all; u += 18) { const [x, z, ox, oz] = wall.at(u); if (!opens(t, x, z, 1)) out.push(Object.freeze({ x: x + ox * 0.35, y: t * TIERS.step, z: z + oz * 0.35, turn: Math.atan2(-ox, oz) })); } return out; }).flat().filter(clearOfEnd(0.6)));
/** The niches in the walls that hold the terraces: the middle of each, its foot. */
export const NICHE = 6; export const NICHES = Object.freeze(Array.from({ length: TIERS.many }, (_, n) => { const wall = wallOf(n + 1), out = []; for (let k = 0; (k + 1) * NICHE < wall.all; k += 1) { const [x, z, ox, oz] = wall.at((k + 0.5) * NICHE); if (FLIGHTS.some((one) => one.tier === n && Math.hypot(one.x - x, one.z - z) < (one.arms ? STAIR.landing + STAIR.arm : STAIR.half) + 4) || Math.hypot(x - HALO.x, z - HALO.z) < HALO.r + 9) continue; out.push(Object.freeze({ x, y: n * TIERS.step, z, turn: Math.atan2(-ox, oz) })); } return out; }).flat().filter(clearOfEnd(1)));
/** The rail along each terrace's edge, a piece every three metres. */
export const RAILS = Object.freeze(Array.from({ length: TIERS.many }, (_, n) => { const t = n + 1, wall = wallOf(t), out = []; for (let u = 1.5; u < wall.all; u += 3) { const [x, z, ox, oz] = wall.at(u); if (!opens(t, x, z, 1.4)) out.push(Object.freeze({ x: x + ox * 0.2, y: t * TIERS.step, z: z + oz * 0.2, turn: Math.atan2(-ox, oz) })); } return out; }).flat().filter(clearOfEnd(0)));
/**
 * What stands about in the streets: `sleeper` in glass on a step of slate (a little less red in its `hex` for each, by which look.js knows one from the other), `seat`, `table` with stools, `stall`. On both sides of the avenue between its lamps and the walls, and along the edge of each terrace, where one sits and looks out.
 */
export const ABOUT = Object.freeze((() => {
  const out = [], put = (kind, x, y, z, turn, d) => out.push(Object.freeze({ kind, x, y, z, turn: turn + (d - 0.5) * 0.3, s: kind === "sleeper" ? 0.9 + 0.35 * d : 1, ...(kind === "sleeper" && { hex: `#${(255 - Math.floor(hash(out.length, 5, 797) * 24)).toString(16)}ffff` }) }));
  for (let n = 0; n < 104; n += 1) for (const s of [-1, 1]) { const z = SOUTH - 60 - n * 15, w = half(z), d = (m) => hash(n, s + 3, 780 + m), kind = d(1) < 0.44 ? "sleeper" : d(1) < 0.62 ? "seat" : d(1) < 0.86 ? "stall" : null, turn = (s > 0 ? -1 : 1) * Math.PI / 2; if (!kind || z < CROWN.z + 175 || STAIRS.some((v) => Math.abs(v - z) < STAIR.landing + STAIR.arm + 4)) continue; put(kind, s * (w * 0.44 + (w * 0.56 - 6) * (0.32 + 0.4 * d(2))), 0, z, kind === "seat" ? -turn : turn, d(3)); }
  for (let t = 1; t <= TIERS.many; t += 1) { const wall = wallOf(t); for (let k = 0; k * 9 + 16 < wall.all; k += 1) { const d = (m) => hash(k, t, 790 + m), kind = d(1) < 0.24 ? "seat" : d(1) < 0.42 ? "sleeper" : d(1) < 0.60 ? "stall" : d(1) < 0.74 ? "table" : null; if (!kind) continue; const [x, z, ox, oz] = wall.at(k * 9 + 16 + 2 * d(2)), off = kind === "seat" ? 2.0 : 3.2 + 1.2 * d(4), px = x + ox * off, pz = z + oz * off, turn = Math.atan2(-ox, oz); if (opens(t, x, z, 6) || Math.hypot(px - HALO.x, pz - HALO.z) < HALO.r + 12) continue; put(kind, px, t * TIERS.step, pz, kind === "stall" ? turn + Math.PI : turn, d(3)); } }
  // (Round the steps of the hall they stand closest, a ring of them, open where the avenue comes in.)
  for (let n = 0; n < 40; n += 1) { const a = ((n + 0.5) / 40) * Math.PI * 2, R = 138; if (Math.abs(a - Math.PI) < 0.24) continue; put("sleeper", Math.sin(a) * R, 0, CROWN.z - Math.cos(a) * R, a, 0.5 + 0.5 * hash(n, 1, 799)); } return out.filter(clearOfEnd(3));
})());
export const EDGE = 1500;
