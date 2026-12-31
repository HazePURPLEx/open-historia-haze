/*! Open Historia — made worlds: what stops somebody in a shop: its walls, its counters, its tables © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. Each shop as it is shaped in scripts/space-age/made-worlds/inside/: x to the right as he looks in, z inwards, metres. Rings stand along each line; he slides along them (made/stops.js).
const R = 0.3, EVERY = 0.42;
/** Rings along a line. */
export const along = (x0, z0, x1, z1, r = R, every = EVERY) => { const l = Math.hypot(x1 - x0, z1 - z0), many = Math.max(1, Math.ceil(l / every)); return Array.from({ length: many + 1 }, (_, k) => [x0 + ((x1 - x0) * k) / many, z0 + ((z1 - z0) * k) / many, r]); };
/** Round the room: its sides, its back, the window; its door, 1.8 wide, is open. */
const ROOM = [...along(-4.88, 2, -4.88, 10.2), ...along(4.88, 2, 4.88, 10.2), ...along(-4.4, 10.42, 4.4, 10.42), ...along(-4.7, 1.82, 1.5, 1.82), ...along(4.02, 1.82, 4.7, 1.82)];
const INSIDE = {
  food: [...along(-2.7, 7.1, 1.9, 7.1, 0.36), ...along(-2.6, 7.35, 1.8, 7.35, 0.3), ...along(-4, 9.98, 4, 9.98), ...along(-4, 2.30, 1.3, 2.30), [-2.35, 4.15, 0.62], [0.35, 4.35, 0.62], [4.2, 2.75, 0.3], [3.95, 5.6, 0.2]],
  clothes: [...along(-1.2, 7.42, 1.4, 7.42, 0.37), ...along(-4, 2.55, 1.2, 2.55, 0.42), ...along(-1.7, 9.95, 2.1, 9.95), [-2, 5, 1.04], [1.35, 4.75, 0.68], ...along(-2.2, 8.45, -2.2, 10, 0.12, 0.2), ...along(2.6, 8.45, 2.6, 10, 0.12, 0.2), ...along(-4.4, 8.35, -2.9, 8.35, 0.24), ...along(2.9, 8.35, 4.4, 8.35, 0.24), [3.35, 7.35, 0.42], [3.45, 5.55, 0.36], [-3.75, 7.05, 0.34]],
};
/** Each shop's own list, [x, z, how wide], as inside/insides.js places it: there a shop lies mirrored, its x runs the other way. All stands on the floor and is higher than he steps. */
export const SHOP_SOLIDS = Object.fromEntries(Object.entries(INSIDE).map(([name, own]) => [name, [...ROOM, ...own].map(([x, z, r]) => [-x, z, r])]));
/** What stops him in all shops of a world, for made/stops.js `fixed`: `units` as in inside/insides.js. */
export const stopsOf = (units) => units.flatMap(([name, x, z, turn]) => { const c = Math.cos(turn), s = Math.sin(turn); return (SHOP_SOLIDS[name] || []).map(([a, b, r]) => ({ x: x + a * c - b * s, z: z + a * s + b * c, y: 0, r, high: 3.2 })); });
