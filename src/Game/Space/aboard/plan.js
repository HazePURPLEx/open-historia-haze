/*! Open Historia — the inside of a ship: its rooms, and where everybody has their place © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. Metres: x to the right, y up, z towards the engines; the ship flies towards -z. It is as long and as wide as fits into the Bastion's hull (fly/ships.js at the
// 6.4 metres a length that a ship stands on its pad with, walk-test/cast.js). Nothing here knows whose ship it is, so that a pirate's can have the same inside.

/** Half as wide as it is inside, how high its walls stand before they lean in, how high the ceiling is, and half as wide as that is. */
export const WIDE = 2.2, WALL = 1.95, HIGH = 2.42, LID = 1.62;
/** From the bow to the stern: [{ key, name, from, to }]. */
export const ROOMS = Object.freeze([
  { key: "bridge", name: "Bridge", from: -9.2, to: -4.4 },
  { key: "mess", name: "Mess", from: -4.4, to: 1 },
  { key: "quarters", name: "Medical bay and bunks", from: 1, to: 5.6 },
  { key: "engines", name: "Engine room", from: 5.6, to: 9.8 },
].map(Object.freeze));
export const roomAt = (z) => ROOMS.find((one) => z >= one.from && z < one.to) || ROOMS[z < 0 ? 0 : ROOMS.length - 1];
/** The hull narrows towards the bow: how much of its width is left at z. */
export const NARROWS = -6.6, BOW = 0.7;
export const wideAt = (z) => (z >= NARROWS ? 1 : 1 - (1 - BOW) * ((NARROWS - z) / (NARROWS - ROOMS[0].from)));
/** Between two rooms: a wall with a way through its middle. */
export const DOORS = Object.freeze([-4.4, 1, 5.6]), DOOR = Object.freeze({ half: 0.62, high: 2.12, thick: 0.09 });

// Where somebody can be. `turn`: which way they look (walker.js: 0 towards the bow, growing to the right). `how`: "stand", "sit" (a chair), "bench" (a low seat, at ease), "lie" (on their back),
// "work" (standing, both hands on what is before them). `seat`: how high they sit or lie. `way`: the point in the open they come to it from. `job`: whose it is.
const Q = Math.PI / 2;
export const SPOTS = Object.freeze([
  { key: "helm", room: "bridge", job: "pilot", x: -0.86, z: -7.5, turn: 0, how: "sit", seat: 0.5, way: [-0.12, -6.55] },
  { key: "captain", room: "bridge", job: "", x: 0.86, z: -7.5, turn: 0, how: "sit", seat: 0.5, way: [0.12, -6.55] },
  { key: "guns", room: "bridge", job: "gunner", x: 1.28, z: -5.5, turn: Q, how: "sit", seat: 0.5, way: [0.55, -5.5] },
  { key: "galley", room: "mess", job: "", x: -1.2, z: -2.6, turn: -Q, how: "work", way: [-0.7, -2.6] },
  { key: "bench1", room: "mess", job: "", x: 1.72, z: -2.55, turn: -Q, how: "bench", seat: 0.46, way: [0.35, -3.45] },
  { key: "bench2", room: "mess", job: "", x: 1.72, z: -1.45, turn: -Q, how: "bench", seat: 0.46, way: [0.35, -0.55] },
  { key: "lockers", room: "mess", job: "", x: -0.55, z: 0.15, turn: 2.4, how: "stand", way: [-0.35, -0.2] },
  { key: "bedside", room: "quarters", job: "doctor", x: -0.98, z: 3.5, turn: -Q, how: "work", way: [-0.5, 3.5] },
  { key: "sickbed", room: "quarters", job: "", x: -1.77, z: 2.92, turn: Math.PI, how: "lie", seat: 0.7, way: [-0.6, 2.6] },
  { key: "bunks", room: "quarters", job: "", x: 0.5, z: 4.4, turn: 2.1, how: "stand", way: [0.1, 4.4] },
  { key: "bench", room: "engines", job: "engineer", x: 1.12, z: 6.75, turn: Q, how: "work", way: [0.55, 6.75] },
  { key: "core", room: "engines", job: "engineer", x: -0.75, z: 7.15, turn: 2.55, how: "stand", way: [-0.55, 6.6] },
].map(Object.freeze));
export const spotBy = (key) => SPOTS.find((one) => one.key === key);
/** The way on foot from one place to another: points one after the other, the last of them the place itself. `from`: { x, z, spot }. */
export const wayTo = (from, key) => {
  const to = spotBy(key), start = from.spot ? spotBy(from.spot).way : [from.x, from.z], points = []; if (from.spot) points.push(start);
  const lo = Math.min(start[1], to.way[1]), hi = Math.max(start[1], to.way[1]), doors = DOORS.filter((z) => z > lo && z < hi); if (to.way[1] < start[1]) doors.reverse();
  // (A little past the wall on each side, so that nobody cuts its corner.)
  for (const z of doors) { const s = Math.sign(to.way[1] - start[1]); points.push([0, z - s * 0.5], [0, z + s * 0.5]); }
  points.push(to.way, [to.x, to.z]); return points;
};
