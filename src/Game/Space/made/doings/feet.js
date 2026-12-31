/*! Open Historia — made worlds: what stands somewhere, as the map draws it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
const RAD = Math.PI / 180;
/** From a description's `finds` and what of each shape stands on the ground (`feet`: by shape, [x, z, half as wide, half as deep] or [x, z, r]): the `houses` of doings/cityWalk.js, where they lie. */
export const feetOf = ({ finds }, feet) => finds.flatMap(({ shape, at: [x, z], turn = 0, size = 1 }) => (feet[shape] || []).map(([a, b, w, d]) => { const t = turn * RAD, c = Math.cos(t), s = Math.sin(t); return [x + (a * c - b * s) * size, z + (a * s + b * c) * size, w * size, ...(d ? [d * size, t] : [])]; }));
