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
export const groundOf = (x, z) => (Math.hypot(x - HALO.x, z - HALO.z) < HALO.r + 6 ? Math.max(3, levelOf(up(x, z))) : levelOf(up(x, z))) * TIERS.step;
/** Ways straight up through all the terraces: how far along the lowest line each begins (measured along any line by the same share of its length would drift, so it is kept as a place on the valley's axis, or an angle round the crown). */
export const STAIRS = Object.freeze([880, 560, 240, -80, -400]);
const stairAt = (z, s, off) => { const side = SOUTH - CROWN.z; return s < side ? STAIRS.some((v) => Math.abs(z - v) < 11) : s > side * 2 + Math.PI * (CROWN.r + off) - side ? STAIRS.some((v) => Math.abs(z - v) < 11) : [0.18, 0.36, 0.64, 0.82].some((v) => Math.abs((s - side) / (CROWN.r + off) - v * Math.PI) * (CROWN.r + off) < 11); };
export const FLIGHTS = Object.freeze(Array.from({ length: TIERS.many - 1 }, (_, n) => { const off = (n + 1) * TIERS.deep, side = SOUTH - CROWN.z, out = []; for (const v of STAIRS) for (const east of [1, -1]) out.push([SOUTH - v, east]); const line = round(off), rows = out.map(([s, east]) => line.at(east > 0 ? s : line.long - s)).concat([0.18, 0.36, 0.64, 0.82].map((v) => line.at(side + v * Math.PI * (CROWN.r + off)))); return rows.map(([x, z, ox, oz]) => Object.freeze({ x, y: (n + 1) * TIERS.step, z, turn: Math.atan2(-ox, oz) })); }).flat());
/** What stands on the terraces. `kind`: which of built.js KINDS. The nearer to the crown the higher; great towers stand alone or in threes, never in a row. */
export const GREAT = Object.freeze([[3, 1, 470], [4, 1, 60], [2, -1, 330], [4, -1, 760], [5, -1, -120], [3, -1, -470], [4, 1, -420], [6, 1, 330], [7, -1, 420], [7, 1, -160], [6, -1, -560], [5, 1, 800], [8, 1, 620], [8, -1, 120]].map(([tier, east, z], n) => Object.freeze({ tier, east, z, kind: n % 3 === 1 ? "wing" : n % 3 ? "needle" : "spire", s: [1.0, 0.92, 0.78, 0.86, 1.08, 1.12, 0.96, 1.05, 0.9, 1.15, 1.2, 0.8, 0.95, 1.0][n] })));
/** No two neighbours are of quite the same pearl. */
const TONES = ["#ffffff", "#fbf3ee", "#f3ecfb", "#fdeef0", "#e9eef8", "#e3dcea", "#f6e9da"];
/** The halo: a ring of feathers on horns, under which the oldest of the sleepers hang; a great open place under it. */
export const HALO = Object.freeze({ x: -238, z: 330, y: 3 * TIERS.step, r: 74 });
const WIDE = { bud: 21, home: 25, tall: 25, row: 58, front: 56, front2: 48, hall: 62, slim: 24 };
export const STANDING = Object.freeze((() => {
  const out = [], side = SOUTH - CROWN.z; for (let tier = 1; tier <= TIERS.many; tier += 1) {
    const off = (tier - 1) * TIERS.deep, mid = off + TIERS.street + 17, line = round(mid), far = tier === TIERS.many ? 2 : 1; let s = 12; for (let n = 0; s < line.long - 20; n += 1) {
      const d = (m) => hash(n, tier, m), [x0, z0] = line.at(s), near = 1 - smooth(250, 1500, Math.hypot(x0, z0 - CROWN.z)), pick = d(701), kind = pick < 0.09 * far ? "slim" : pick < 0.13 + 0.03 * near ? "hall" : pick < 0.26 ? "tall" : pick < 0.50 ? "front" : pick < 0.68 ? "front2" : pick < 0.77 ? "row" : pick < 0.90 ? "home" : "bud", wide = WIDE[kind], at = line.at(s + wide / 2), [x, z, ox, oz] = at; s += wide + 2 + 13 * d(702) ** 4;
      if (Math.hypot(x - HALO.x, z - HALO.z) < HALO.r + 22 || stairAt(z, s - wide / 2, mid) || GREAT.some((one) => one.tier === tier && Math.sign(x) === one.east && Math.abs(z - one.z) < 34 + wide / 2)) continue;
      out.push(Object.freeze({ kind, hex: TONES[Math.floor(d(706) * TONES.length)], x: x + ox * (d(703) - 0.5) * 5, y: tier * TIERS.step, z: z + oz * (d(703) - 0.5) * 5, turn: Math.atan2(-ox, oz) + (d(704) - 0.5) * 0.12, s: (kind.startsWith("front") ? 0.92 + 0.14 * d(705) : 0.74 + 0.62 * d(705) ** 1.6) * (kind === "slim" || kind === "tall" ? 0.85 + 0.45 * near : 1) }));
    }
  } void side; for (const { tier, east, z, kind, s } of GREAT) { const w = half(z) + (tier - 1) * TIERS.deep + TIERS.street + 24; out.push(Object.freeze({ kind, x: east * w, y: tier * TIERS.step, z, turn: east > 0 ? -Math.PI / 2 : Math.PI / 2, s })); } return out;
})());
/** Bridges from one side of the valley to the other: where, from which terrace. */
export const BRIDGES = Object.freeze([[690, 2], [330, 3], [-30, 2]].map(([z, tier]) => Object.freeze({ z, y: tier * TIERS.step, half: half(z) + (tier - 1) * TIERS.deep + 1 })));
/** The lamps along the avenue and the terraces' edges. */
export const POSTS = Object.freeze(Array.from({ length: 34 }, (_, n) => SOUTH - 40 - n * 44).flatMap((z) => [-1, 1].map((side) => Object.freeze({ x: side * (half(z) * 0.44), y: 0, z, turn: side > 0 ? -Math.PI / 2 : Math.PI / 2 }))));
export const EDGES = Object.freeze(Array.from({ length: TIERS.many - 1 }, (_, n) => { const off = (n + 1) * TIERS.deep + 1.2, line = round(off), out = []; for (let s = 9; s < line.long; s += 18) { const [x, z] = line.at(s); out.push(Object.freeze([x, (n + 2) * TIERS.step + 2.1, z])); } return out; }).flat());
export const EDGE = 1000;
