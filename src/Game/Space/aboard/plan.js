/*! Open Historia — the inside of a ship: its rooms, and where everybody has their place © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. Metres: x to the right, y up, z towards the engines; the ship flies towards -z. Each inside is as long and as wide as fits into the hull of its ship (fly/ships.js, at its length
// in runtime/space/shipSizes.js): the Bastion's and the Orionis's 19 metres, the Anvil's 9. The Kestrel and the Splinter are under three metres wide outside, wings and all left out, and have only a cockpit.
// Nothing here knows whose ship it is, so that a pirate's can have the same inside.

/** Half as wide as it is inside, how high its walls stand before they lean in, how high the ceiling is, and half as wide as that is. */
export const WIDE = 2.2, WALL = 1.95, HIGH = 2.42, LID = 1.62;
/** The hull narrows towards the bow: how much of its width is left at z. */
export const BEGINS = -9.2, NARROWS = -6.6, BOW = 0.7;
export const wideAt = (z) => (z >= NARROWS ? 1 : 1 - (1 - BOW) * ((NARROWS - z) / (NARROWS - BEGINS)));
/** Between two rooms: a wall with a way through its middle. */
export const DOOR = Object.freeze({ half: 0.62, high: 2.12, thick: 0.09 });

// Where somebody can be. `turn`: which way they look (walker.js: 0 towards the bow, growing to the right). `how`: "stand", "sit" (a chair), "bench" (a low seat, at ease), "lie" (on their back),
// "work" (standing, both hands on what is before them). `seat`: how high they sit or lie. `way`: the point in the open they come to it from. `job`: whose it is.
const Q = Math.PI / 2;
const inside = ({ rooms, spots, ...more }) => Object.freeze({ ...more, rooms: Object.freeze(rooms.map(Object.freeze)), spots: Object.freeze(spots.map(Object.freeze)), doors: Object.freeze(rooms.slice(1).map(({ from }) => from)), stern: rooms.at(-1).to });
const BRIDGE = [
  { key: "helm", room: "bridge", job: "pilot", x: -0.46, z: -7.58, turn: -0.2, how: "sit", seat: 0.5, way: [-0.12, -6.55] },
  { key: "guns", room: "bridge", job: "gunner", x: 0.46, z: -7.58, turn: 0.2, how: "sit", seat: 0.5, way: [0.55, -6.55] },
], ENGINES = [
  { key: "bench", room: "engines", job: "engineer", x: 1.12, z: 6.75, turn: Q, how: "work", way: [0.55, 6.75] },
  { key: "core", room: "engines", job: "engineer", x: -0.75, z: 7.15, turn: 2.55, how: "stand", way: [-0.55, 6.6] },
], moved = (rows, by) => rows.map((one) => ({ ...one, z: one.z + by, way: [one.way[0], one.way[1] + by] }));
// What stands there as a model of its own (things.js, vesper.js): `y` is its middle, `size` how much larger than its model, `turn` as three.js has it.
const CONSOLE = 1.9, CORE = 1.22, COMPUTER = { what: "vesper", x: -1.28, y: 1.6, z: -6.75, size: 0.27, turn: 0.75 }, AHEAD = [{ what: "console", x: 0, y: 0.341 * CONSOLE, z: -9.08 + 0.432 * CONSOLE, size: CONSOLE, turn: 0 }, COMPUTER, { what: "jelly", x: 0.02, y: 1.349, z: -8.9, size: 0.065, turn: 0 },
  { what: "arms", x: 1.44, y: 0.804, z: -5.5, size: 1.05, turn: -Q }, { what: "aura", x: -2.02, y: 1.42, z: -6.45, size: 0.3, turn: Q }], coreAt = (z, what = "core") => ({ what, x: 0, y: 0.953 * CORE, z, size: CORE, turn: Math.PI });
// (`core`: where the hyperdrive's core stands; `bed`: how far the sick bed is from where the Bastion has it. The same in hull.js.)
const LONG = {
  core: 8.45, bed: 0,
  things: [...AHEAD, coreAt(8.45), { what: "lab", x: -1.8, y: 0.708, z: 4.84, size: 0.78, turn: Q }, { what: "cell", x: -1.93, y: 1.053, z: 1.5, size: 0.27, turn: Q }],
  rooms: [{ key: "bridge", from: BEGINS, to: -4.4 }, { key: "mess", from: -4.4, to: 1 }, { key: "quarters", from: 1, to: 5.6 }, { key: "engines", from: 5.6, to: 9.8 }],
  spots: [
    ...BRIDGE,
    { key: "galley", room: "mess", job: "", x: -1.2, z: -2.6, turn: -Q, how: "work", way: [-0.7, -2.6] },
    { key: "bench1", room: "mess", job: "", x: 1.72, z: -2.55, turn: -Q, how: "bench", seat: 0.46, way: [0.35, -3.45] },
    { key: "bench2", room: "mess", job: "", x: 1.72, z: -1.45, turn: -Q, how: "bench", seat: 0.46, way: [0.35, -0.55] },
    { key: "lockers", room: "mess", job: "", x: -0.55, z: 0.15, turn: 2.4, how: "stand", way: [-0.35, -0.2] },
    { key: "bedside", room: "quarters", job: "doctor", x: -0.98, z: 3.5, turn: -Q, how: "work", way: [-0.5, 3.5] },
    { key: "sickbed", room: "quarters", job: "", x: -1.77, z: 2.92, turn: Math.PI, how: "lie", seat: 0.7, way: [-0.6, 2.6] },
    { key: "bunks", room: "quarters", job: "", x: 0.5, z: 4.4, turn: 2.1, how: "stand", way: [0.1, 4.4] },
    ...ENGINES,
  ],
};
// Panels with a screen and strips of light on the walls of the Orionis: beside the ways through, on the bridge, and across the stern.
const panel = (x, z, turn, size, low) => ({ what: "wall", x: x + Math.sin(turn) * 0.79 * size, y: low + 0.245 * size, z: z + Math.cos(turn) * 0.79 * size, size, turn }), PANELS = [
  panel(0, 9.72, Math.PI, 2.6, 0.12), ...[-1, 1].flatMap((s) => [panel(s * 1.44, -4.28, 0, 1.12, 1.05), panel(s * 1.44, 1.12, 0, 1.12, 1.05), panel(s * 1.44, 0.88, Math.PI, 1.12, 1.05)]),
];
export const INSIDES = Object.freeze({
  bastion: inside({ ...LONG, key: "bastion" }),
  // (Thirty-two metres outside: the same four rooms fit into it, white and blue all through. `white`: no room of it has warm light.)
  orionis: inside({ ...LONG, key: "orionis", white: true, things: [...LONG.things, ...PANELS] }),
  // The sick bed stands on the bridge, where the larger ship has its star chart.
  anvil: inside({
    key: "anvil", core: -1.55, bed: -8.7,
    things: [...AHEAD, coreAt(-1.55, "jump")],
    rooms: [{ key: "bridge", from: BEGINS, to: -4.4 }, { key: "engines", from: -4.4, to: -0.2 }],
    spots: [
      ...BRIDGE,
      { key: "bedside", room: "bridge", job: "doctor", x: -0.98, z: -5.2, turn: -Q, how: "work", way: [-0.5, -5.2] },
      { key: "sickbed", room: "bridge", job: "", x: -1.77, z: -5.78, turn: Math.PI, how: "lie", seat: 0.7, way: [-0.6, -6.1] },
      ...moved(ENGINES, -10),
      { key: "by the desk", room: "engines", job: "", x: -1.3, z: -3.75, turn: 2.2, how: "stand", way: [-0.75, -3.7] },
      { key: "by the core", room: "engines", job: "", x: 1.25, z: -2.15, turn: -0.9, how: "stand", way: [0.75, -2.9] },
    ],
  }),
});
/** The inside of a kind of ship, or null where it has only a cockpit. */
export const insideOf = (kind) => INSIDES[kind] || null;
export const roomAt = ({ rooms }, z) => rooms.find((one) => z >= one.from && z < one.to) || (z < 0 ? rooms[0] : rooms.at(-1));
/** How many can be up and about at once: as many as there are places, but for the sick bed. */
export const roomFor = ({ spots }) => spots.length - 1;
export const spotBy = ({ spots }, key) => spots.find((one) => one.key === key);
/** The way on foot from one place to another: points one after the other, the last of them the place itself. `from`: { x, z, spot }. */
export const wayTo = (its, from, key) => {
  const to = spotBy(its, key), start = from.spot ? spotBy(its, from.spot).way : [from.x, from.z], points = []; if (from.spot) points.push(start);
  const lo = Math.min(start[1], to.way[1]), hi = Math.max(start[1], to.way[1]), doors = its.doors.filter((z) => z > lo && z < hi); if (to.way[1] < start[1]) doors.reverse();
  // (A little past the wall on each side, so that nobody cuts its corner.)
  for (const z of doors) { const s = Math.sign(to.way[1] - start[1]); points.push([0, z - s * 0.5], [0, z + s * 0.5]); }
  points.push(to.way, [to.x, to.z]); return points;
};
