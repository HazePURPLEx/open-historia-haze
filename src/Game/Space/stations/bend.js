/*! Open Historia — a street that goes round the inside of a wheel © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Everything in the street is worked out as if it were flat: x along the rim, y up from the street, z across it, in metres. These turn that into where it stands
// inside a wheel whose street is `r` from its axis. The axis lies along z, r above the street at x = 0. Pure.
export const bend = (r, [x, y, z]) => { const a = x / r; return [(r - y) * Math.sin(a), r - (r - y) * Math.cos(a), z]; };
/** A way there: [along, up, across] as it points at x. */
export const bendWay = (r, x, [u, v, w]) => { const a = x / r, c = Math.cos(a), s = Math.sin(a); return [u * c - v * s, u * s + v * c, w]; };
/** Back again. */
export const unbend = (r, [x, y, z]) => { const a = Math.atan2(x, r - y); return [a * r, r - Math.hypot(x, r - y), z]; };
