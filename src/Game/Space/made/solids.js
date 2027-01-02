/*! Open Historia — made worlds: what is solid of a shape, said in a few words © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. Every shape of a kit says beside itself what of it stops somebody (stops.js): rounds [x, z, r] and boxes { x, z, w, d, turn, y, high }, `w` and `d` half as wide and half as deep, in the shape's own measures.
// Whatever looks solid is solid: walls, glass, columns, counters, rims. What is seldom needed by hand is made here. scripts/space-age/city-life/solid.mjs finds what was forgotten.
/** A box from corner to corner. */
export const wall = (x0, z0, x1, z1, more = {}) => ({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: Math.abs(x1 - x0) / 2, d: Math.abs(z1 - z0) / 2, ...more });
/** A wall between two points, so thick. */
export const along = ([ax, az], [bx, bz], thick = 0.3, more = {}) => ({ x: (ax + bx) / 2, z: (az + bz) / 2, w: Math.hypot(bx - ax, bz - az) / 2, d: thick / 2, turn: Math.atan2(bz - az, bx - ax), ...more });
/** A wall along a bent line, `at(t)` from 0 to 1 gives [x, z]. */
export const bent = (at, many, thick = 0.3, more = {}) => Array.from({ length: many }, (_, k) => along(at(k / many), at((k + 1) / many), thick, more));
/** A wall that goes all the way round (its inside is closed off, so nothing fills it): `at(a)` gives [x, z] at an angle. */
export const round = (at, many, thick = 0.6) => bent((t) => at(t * Math.PI * 2), many, thick);
