/*! Open Historia — the ring of docks round the Liss' world: where everything on it lies © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The one plan of it. The map of space, the flight and the sky over every island draw the same ring from this, so whatever hangs over a place hangs there from everywhere. Pure.
// Lengths: 1000 is from the middle of the planet to its sea (`mil`). Ways are as the flight has them: x to 90 east, y north, z to 0 east.
//
// It goes round once in 126 pieces, seven times the same row of 18: a gate (an upright ring, as the one in their city), gardens under glass, harbours like open shells, quarters with towers,
// two houses of light (folded lasers) and half way to the next gate a crown. Seven, as there are seven seas. `UNIT`: how many mil one length of kit.js is; `LONG`: a piece, in those.
export const OUT = 1450, PIECES = 126, ARCS = 7, ROW = PIECES / ARCS, UNIT = 4 / 3, LONG = (Math.PI * 2 * OUT) / PIECES / UNIT;
/** Its axis: the same as the map's drawing had it (world/homesGl.js AXIS, there with x and z the other way about). */
export const AXIS = (() => { const v = [-0.10, 0.93, 0.30], l = Math.hypot(...v); return Object.freeze(v.map((c) => c / l)); })();
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a); return a.map((c) => c / l); };
const E1 = Object.freeze(unit(cross(AXIS, [0, 0, 1]))), E2 = Object.freeze(cross(AXIS, E1));
/** What each of the 18 is. */
const KINDS = Object.freeze(["gate", "city", "harbour", "harbour", "garden", "garden", "light", "garden", "city", "crown", "city", "garden", "light", "garden", "garden", "harbour", "harbour", "city"]);
export const kindOf = (n) => KINDS[((n % ROW) + ROW) % ROW];
const TURN = Math.PI * 2;
/** A place on the ring's circle: `a` radians round, `out` from the middle, `up` along its axis. */
export const pointOf = (a, out = OUT, up = 0) => { const c = Math.cos(a) * out, s = Math.sin(a) * out; return [0, 1, 2].map((k) => E1[k] * c + E2[k] * s + AXIS[k] * up); };
/** How a thing stands there: { x: along the ring, y: its axis, z: outward }, each one long. */
export const frameOf = (a) => { const z = pointOf(a, 1), x = cross(AXIS, z); return { x, y: [...AXIS], z }; };
export const angleOf = (n) => (n / PIECES) * TURN;
/** All of its pieces: { n, kind, a (radians round) }. */
export const PLAN = Object.freeze(Array.from({ length: PIECES }, (_, n) => Object.freeze({ n, kind: kindOf(n), a: angleOf(n) })));

/** The fleets that cruise round the world (sailing.js): `a`: where each begins, `lead`: which way round, `winds`: how often it goes over the ring and under it on the way, `begins`: where in that. */
export const FLEETS = Object.freeze([{ a: 0.4, lead: 1, winds: 1, begins: 0.9 }, { a: 2.6, lead: -1, winds: 2, begins: 0.2 }, { a: 4.6, lead: 1, winds: 1, begins: 3.6 }].map(Object.freeze));
/** The watch posts, far out. */
export const POSTS = Object.freeze(Array.from({ length: 7 }, (_, n) => Object.freeze({ a: ((n + 0.5) / 7) * TURN + 0.17, up: [520, -610, 380, -430, 640, -350, -560][n], out: 1950 })));
/** The shield, when it is up: over the clouds and under the ring. */
export const SHIELD = 1270;
/** A way on the map (degrees east and north) as one of these. */
export const wayOf = (lng, lat) => { const a = (lng * Math.PI) / 180, b = (lat * Math.PI) / 180; return [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)]; };
