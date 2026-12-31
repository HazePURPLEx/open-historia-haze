/*! Open Historia — made worlds: where people walk and what they do in a street that was made beforehand © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. The Liss' shopping street (scripts/space-age/made-worlds/street/street.py) in the words of made/crowd/place.js: createCrowd({ made, place: streetPlace(made), people, … }).
const FRONT = [[-3.85, 7, 0.5], [-1.62, 10.7, 1.02], ...[16.4, 22, 27.6, 33.2, 38.8, 44.4, 50].map((y) => [-1.75, y, 1.2])], RADIUS = 1.91, MID = 1.365;
/** A spot in a shop's own directions: `w` along its bent counter, `q` metres out from where the counter bends round. `inwards`: whoever stands there looks into the shop. */
const spot = ([x, y, turn], w, q, inwards) => { const a = Math.sin(w) * q, b = MID - Math.cos(w) * q; return { at: [x + a * Math.cos(turn) - b * Math.sin(turn), -(y + a * Math.sin(turn) + b * Math.cos(turn))], turn: Math.PI - turn - w + (inwards ? Math.PI : 0) }; };
const talks = [[0.2, -14.2], [1.5, -21.4], [0.1, -29.6], [1.4, -41.2], [0.6, -47.5], [17.6, -29.5], [17.5, -47]];

// Tables on the other bank, [x, y, how many] as in street.py, each with three chairs; two of them are for whoever comes.
const chairs = [[17.4, 28.5, 4], [18.6, 40.4, 4], [18.8, 48.6, 3]].flatMap(([x, y, many]) => Array.from({ length: many }, (_, k) => [0, 1].map((j) => { const a = ((j + k) % 3) * (Math.PI * 2 / 3) + 0.4; return { does: "cafe", at: [x + (k % 2) * 2 + Math.cos(a) * 0.82, -(y + k * 1.9 + Math.sin(a) * 0.82)], turn: Math.atan2(-Math.cos(a), -Math.sin(a)) }; })).flat());

/** `made`: made/scene.js's world with a `street`, once it is ready. */
export const streetPlace = (made) => {
  const solid = made.solid(), points = [], ways = [], open = (x, z, room) => { const to = solid.clear(x, z, room, 0); return Math.hypot(to.x - x, to.z - z) < 1e-3; };
  /** A way along z in the middle of what is free there: each two metres it looks how far that is to both sides of `x`. */
  const along = (x, from, to, [least, most]) => {
    const rows = []; for (let z = from; z >= to; z -= 2) { let a = x, b = x; for (const dz of [-0.8, 0, 0.8]) { let l = x, r = x; while (l > least && open(l - 0.1, z + dz, 0.3)) l -= 0.1; while (r < most && open(r + 0.1, z + dz, 0.3)) r += 0.1; a = dz === -0.8 ? l : Math.max(a, l); b = dz === -0.8 ? r : Math.min(b, r); } rows.push([z, a, b]); }
    return rows.map(([z, a, b], k) => { const mid = (a + b) / 2, half = Math.min((b - a) / 2, 1.5), n = points.push([mid, 0, z, 0]) - 1; if (k) ways.push([n - 1, n, 0.6 + Math.max(0.8, 2 * Math.min(half, rows[k - 1][3]))]); rows[k].push(half); return n; });
  };
  const near = (row, z) => row.reduce((a, b) => (Math.abs(points[b][2] - z) < Math.abs(points[a][2] - z) ? b : a)), street = along(0.35, 6, -54, [-0.8, 2.3]), bank = along(17.5, -22, -58, [16.9, 18.6]); let last = near(street, -37);
  for (const x of [2.6, 4.4, 6.2, 8, 9.7, 11.4, 13.2, 15, 16.6]) { points.push([x, made.ground(x, -37), -37, 0]); ways.push([last, points.length - 1, 2.6]); last = points.length - 1; } ways.push([last, near(bank, -37), 2]);
  const spots = [
    { does: "stall", at: [-3.35, -5.75], turn: 2.3 }, ...FRONT.slice(1).map((shop) => ({ does: "stall", ...spot(shop, 0, RADIUS - 1.35, false) })),
    { does: "counter", at: [-1.32, -5.5], turn: -1.75 }, { does: "counter", at: [-1.33, -4.74], turn: -1.5 }, ...chairs, ...FRONT.slice(1).flatMap((shop) => [-0.35, 0.3].map((w) => ({ does: "counter", ...spot(shop, w, RADIUS + 0.42, true) }))),
    ...[-3.6, -13.2, -21.8, -28.7, -46.5].map((z) => ({ does: "view", at: [2.5, z], turn: Math.PI / 2 })), ...[-24, -33, -52].map((z) => ({ does: "view", at: [17, z], turn: -Math.PI / 2 })),
    ...talks.flatMap(([x, z], ring) => [-1, 1].map((s) => ({ does: "talk", ring: ring + 1, at: [x + 0.42 * s, z + 0.2 * s], turn: s > 0 ? -1.12 : 2.02 }))),
    .../* (a step and a half from where the ways end: that long they take to come into sight) */ [[-0.4, 8, Math.PI], [1.7, 8, Math.PI], [0.7, -56.4, 0], [17.5, -60.2, 0], [17.7, -19.9, Math.PI]].map(([x, z, turn]) => ({ does: "door", at: [x, z], turn })),
  ].map(({ at: [x, z], ...rest }) => ({ x, y: 0, z, ...rest }));
  return { points, ways, spots, open };
};
