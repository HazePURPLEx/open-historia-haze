/*! Open Historia — made worlds: where shoals find room in the water round an island © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `shallows: [{ kind, many, shoals: how many of them, at: [x, z], r, room: how wide each turns, water: [least, most] metres deep there, … }]`: the places are looked for once, before he walks, so that a beach or a rock that is moved
// doesn't leave fish lying on dry land. The rest of a row is that of a shoal (shoals.js). `standsIn`: what stands in the water, [x, z, how wide] (not a vault that spans it).
import { hash } from "../noise.js";

export const standsIn = (say, rows) => (say.finds || []).flatMap(({ shape, at, size = 1 }) => { const block = rows?.()?.[shape]?.block; if (!block) return []; if (typeof block === "number") return [[at[0], at[1], block * size]]; const wide = Math.max(...block.map((one) => (Array.isArray(one) ? Math.hypot(one[0], one[1]) + one[2] : Math.hypot(one.x, one.z) + Math.hypot(one.w, one.d)))); return wide * size > 24 ? [] : [[at[0], at[1], wide * size]]; });
export const shoalsIn = ({ shoals, at, r, room = 2.4, water, deep = [0.3, 1.2], ...more }, { depth, stands = [], seed }) => {
  const found = []; for (let n = 0; n < shoals * 60 && found.length < shoals; n += 1) {
    const a = hash(n, 1, seed) * Math.PI * 2, d = r * Math.sqrt(hash(n, 2, seed)), x = at[0] + Math.cos(a) * d, z = at[1] + Math.sin(a) * d, here = depth(x, z); if (here < water[0] || here > water[1]) continue;
    let least = here; for (const far of [0.9, 1.8]) for (let k = 0; k < 8; k += 1) least = Math.min(least, depth(x + Math.cos((k * Math.PI) / 4) * room * far, z + Math.sin((k * Math.PI) / 4) * room * far)); if (least < water[0] * 0.8) continue;
    if (stands.some(([p, q, wide]) => Math.hypot(p - x, q - z) < wide + room * 1.4) || found.some((one) => Math.hypot(one.ring.at[0] - x, one.ring.at[1] - z) < room * 4)) continue; const low = Math.max(deep[0] + 0.15, Math.min(deep[1], least - 0.25)); found.push({ ...more, deep: [Math.min(deep[0], low - 0.1), low], ring: { at: [x, z], r: room } });
  } return found;
};
