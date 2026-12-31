/*! Open Historia — the trial of a colony one walks in: how high its ground is, and where people go © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. Pure. town.py beside this has shaped the place; here it is what one walks on. (x to the right, z towards him: town.py's y is -z.)
const smooth = (a, b, v) => { const k = Math.min(1, Math.max(0, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
export const PAD = { x: 8, z: 38 }, HOUSE = { wide: 9, long: 14 }, PARK = { x: 37, z: -30 }, OUT = 9.6, LOCK = 16.6, NEAR = 12.3, FAR = -48;
/** town.py's `level`: sand with ripples. */
export const level = (x, z) => {
  const y = -z, f = 0.07 * Math.sin(x * 0.23 + 1.1) * Math.sin(y * 0.19) + 0.05 * Math.sin(x * 0.11 - y * 0.07), r = 0.01 * smooth(0, 8, Math.min(x + 14, 48 - x, y + 48, 40 - y)) * Math.sin((x * 0.35 + y) * 6.3 + 1.2 * Math.sin(x * 0.8) + 0.8 * Math.sin(y * 0.37));
  const wall = Math.max(Math.abs(x) - 9.6, -16.9 - y, y - 49), pad = Math.hypot(x - PAD.x, z - PAD.z) - 8.4; return -0.012 + (f + r + 0.05) * smooth(0, 5, Math.min(wall, pad));
};
/** Whether somebody there is under the roof: in the street, or between its two doors. */
export const inside = (x, z) => (Math.abs(x) < OUT && z < NEAR && z > FAR) || (Math.abs(x) < 2.2 && z >= NEAR && z < LOCK + 0.2);
/** Which way it looks: `way` quarter turns; its door is at `z` 0, 1 when it isn't turned. */
export const facing = (way) => [{ x: 0, z: 1 }, { x: 1, z: 0 }, { x: 0, z: -1 }, { x: -1, z: 0 }][way & 3];
/** A point of the ground as the building has it: x across, z towards its door. */
export const local = (site, x, z) => { const to = facing(site.way), dx = x - site.x, dz = z - site.z; return { x: dx * to.z - dz * to.x, z: dx * to.x + dz * to.z }; };
/** And back. */
export const placed = (site, x, z) => { const to = facing(site.way); return { x: site.x + x * to.z + z * to.x, z: site.z - x * to.x + z * to.z }; };
export const covers = (site, x, z, more = 0) => { const on = local(site, x, z); return Math.abs(on.x) < site.wide / 2 + more && Math.abs(on.z) < site.long / 2 + more; };

/** Of the ground under a building ({ x, z, way, wide, long }) the highest: that is where its floor lies. */
export const footing = (site) => { let most = -1; for (let a = -site.wide / 2; a <= site.wide / 2; a += 0.75) for (let b = -site.long / 2; b <= site.long / 2 + 0.8; b += 0.75) { const on = placed(site, a, b); most = Math.max(most, level(on.x, on.z)); } return most - 0.02; };
/** `house()`: { x, y, z, way } of the glasshouse that stands, or null. */
export const groundOf = (house) => (x, z) => { if (inside(x, z)) return 0.014; if (Math.hypot(x - PAD.x, z - PAD.z) < 8.1) return 0.035; const h = house(), on = h && local(h, x, z); if (h && Math.abs(on.x) < HOUSE.wide / 2 && on.z < HOUSE.long / 2 + 0.95 && on.z > -HOUSE.long / 2) return h.y + (Math.abs(on.x) < (on.z > HOUSE.long / 2 - 0.1 ? 1.2 : 0.75) ? 0.085 : 0.03); return level(x, z); };

/** The street under the glass, in the words of made/crowd/place.js. */
export const streetPlace = (made) => {
  const solid = made.solid(), points = [], ways = [], open = (x, z, room) => { const to = solid.clear(x, z, room, 0); return Math.hypot(to.x - x, to.z - z) < 1e-3; }, rows = [];
  for (let z = 10; z >= -44; z -= 2) { let a = 0, b = 0; for (const dz of [-0.8, 0, 0.8]) { let l = 0, r = 0; while (l > -2.6 && open(l - 0.1, z + dz, 0.3)) l -= 0.1; while (r < 2.6 && open(r + 0.1, z + dz, 0.3)) r += 0.1; a = dz === -0.8 ? l : Math.max(a, l); b = dz === -0.8 ? r : Math.min(b, r); } const half = Math.min((b - a) / 2, 1.6), n = points.push([(a + b) / 2, 0.014, z, 0]) - 1; if (n) ways.push([n - 1, n, 0.6 + Math.max(0.8, 2 * Math.min(half, rows[n - 1]))]); rows.push(half); }
  const seats = [[3.55, 7.6], [3.25, 10.3], [3.6, 13], [3.3, 43.6], [-3.4, 25.4]].flatMap(([x, y]) => [0, 1, 2].map((k) => { const a = k * 2.1 + 0.8 + y; return { does: "cafe", at: [x + Math.cos(a) * 0.74, -(y + Math.sin(a) * 0.74)], turn: Math.atan2(-Math.cos(a), -Math.sin(a)) }; }));
  const talks = [[-0.9, 6.5], [1.2, -1.6], [-1.3, -8], [0.9, -17], [-0.8, -26], [1.1, -33.5], [-0.6, -41]];
  const spots = [...seats, ...talks.flatMap(([x, z], ring) => [-1, 1].map((s) => ({ does: "talk", ring: ring + 1, at: [x + 0.42 * s, z + 0.2 * s], turn: s > 0 ? -1.12 : 2.02 }))),
    ...[[-2.75, -2.1], [-2.7, -3.4], [2.9, -3], [-3.3, -15], [3.3, -21], [-3.3, -27], [3.3, -33], [-3.2, -39]].map(([x, z]) => ({ does: "counter", at: [x, z], turn: x > 0 ? Math.PI / 2 : -Math.PI / 2 })),
    ...[[-1.2, -45.6], [1.6, -45.6]].map(([x, z]) => ({ does: "view", at: [x, z], turn: 0 }))].map(({ at: [x, z], ...rest }) => ({ x, y: 0.014, z, ...rest })).filter((one) => one.does === "cafe" || open(one.x, one.z, 0.25));
  return { points, ways, spots, open };
};
/** Where the two in suits go: from the door past the free ground to the ship. */
export const fieldPlace = (made) => {
  const solid = made.solid(), open = (x, z, room) => { const to = solid.clear(x, z, room, 0); return Math.hypot(to.x - x, to.z - z) < 1e-3; }, line = [[1.6, 21], [6, 22.5], [11.4, 20], [12.6, 11], [12.8, 0], [12.8, -11], [12.8, -22], [12.8, -33]], points = line.map(([x, z]) => [x, level(x, z), z, 0]), ways = points.slice(1).map((_, n) => [n, n + 1, 1.6]);
  const spots = [[14.2, 6, 1.57], [14.2, -8, 1.57], [14.2, -26, 1.9], [11.4, -30, -1.57], [4.4, 24, 2.9], [11, 24, 2.7]].map(([x, z, turn]) => ({ does: "view", x, y: level(x, z), z, turn })).filter((one) => open(one.x, one.z, 0.25)); return { points, ways, spots, open };
};
