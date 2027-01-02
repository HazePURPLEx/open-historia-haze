/*! Open Historia — made worlds: what is solid in the Liss' houses © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In a front's own measures (liss/fronts.js): x along it, z into the house. The rooms behind it (liss/rooms.js) are said here too, so that whoever puts up the front has all of the house. The form: made/solids.js.
import { along, bent, wall } from "../../solids.js";
import { FOR_TWO, WINDOW } from "./venues.js";

const both = (rows) => rows.flatMap((one) => [one, Array.isArray(one) ? [-one[0], ...one.slice(1)] : { ...one, x: -one.x, turn: -(one.turn || 0) }]);
/** A counter bent towards whoever comes (rooms.js `counter`). */
const counter = ({ z, r, wide = 0.95, deep = 0.8 }) => bent((t) => { const a = (t - 0.5) * wide, o = r + 0.11 - deep / 2; return [Math.sin(a) * o, z + r - Math.cos(a) * o]; }, 6, deep + 0.22);
/** A soft seat round a table, open to one side (rooms.js `booth`, `table`): `turn` as there. */
const booth = (x, z, turn, r = 1.15) => [[x, z, 0.62], ...bent((t) => { const a = turn + Math.PI + (t - 0.5) * Math.PI * 1.25; return [x + Math.sin(a) * (r + 0.09), z - Math.cos(a) * (r + 0.09)]; }, 8, 0.72)];

/** The gun shop: glass on both sides of the mouth, walls, two stands, the counter, the recesses behind it. */
export const ARMS = [
  ...both([wall(3.1, 1.32, 10, 1.92), ...[0, 1, 2, 3].map((k) => wall(2.74 - k * 0.32, -0.12 + k * 0.5, 3.45, 0.42 + k * 0.5)), wall(8.12, 1.9, 10, 19.2), wall(4.6, 18.55, 9, 19.2)]),
  wall(-9, 18.0, 9, 19.2), [-3.1, 8, 0.62], [3.1, 8, 0.62], ...counter({ z: 13.6, r: 6.2 }),
];
/** The restaurant: open in the middle, a low rail to both sides, seats round the tables, tables for two, the counter. */
export const FOOD = [
  ...both([wall(2.72, 1.18, 10, 1.9), wall(8.42, 1.9, 10, 19.2), /* (A table along the window, its chairs, a bush by the wall, and tables for two in the hall: inside/plate.py ALONG, PAIRS.) */ wall(3.84, 1.9, 8.42, 2.28), ...WINDOW.map((x) => [x, 2.7, 0.29]), [7.85, 11.6, 0.3], ...FOR_TWO.flatMap(([x, z]) => [[x, z, 0.55], [x, z - 0.85, 0.27], [x, z + 0.85, 0.27]]), ...[5.2, 9.4].flatMap((z) => booth(6.2, z, -Math.PI / 2))]), wall(-9, 18.75, 9, 19.2), ...counter({ z: 13.4, r: 9, wide: 0.92 }),
];
/** The dance club: the wave over its front, the mouth of its door, the bar on the left and what stands behind it, the stage, seats on the right. */
const STAGE = 8, across = (z) => 6.6 * Math.sqrt(Math.max(0, 1 - ((21 - z) / 4.09) ** 2));
export const CLUB = [
  ...both([wall(5.3, -0.95, 30, 1.95), ...[0, 1, 2, 3, 4].map((k) => wall(4.6 - k * 0.42, -0.78 + k * 0.52, 5.6, -0.1 + k * 0.52)), wall(18.2, 1.9, 30, 22), wall(6.15, 1.9, 17.4, 2.62), wall(9.3, 19.86, 19, 22)]), wall(-10, 20.0, 10, 22),
  ...Array.from({ length: STAGE }, (_, k) => { const z = 16.91 + (4.09 * k) / STAGE, w = across(z + 4.09 / STAGE * 0.75); return wall(-w, z, w, 21); }),
  wall(-14.7, 3.68, -13.6, 16.32), wall(-17.6, 4.1, -16.9, 15.9), ...Array.from({ length: 9 }, (_, k) => [-13.0, 4.8 + k * 1.3, 0.2]), ...[5.4, 9.6, 13.8].flatMap((z) => booth(14.6, z, -Math.PI / 2)),
];
/** The three horns of a teleporter: one steps in between them. */
export const TELERING = [0, 1, 2].flatMap((k) => [0, 0.25, 0.5].map((t) => { const a = (k / 3) * Math.PI * 2 + 0.52 + 0.5 * t, r = 1.72 - 1.25 * t ** 2.4; return [Math.cos(a) * r, Math.sin(a) * r, 0.12]; }));
export const JOBBOARD = [[0, 0.05, 0.5], along([-1.2, 0.1], [1.2, 0.1], 0.3)], HALTSIGN = [wall(-0.34, -0.1, 0.34, 0.1)], OUTTABLE = [[0, 0, 0.58], ...[0, 1, 2, 3].map((k) => { const a = (k * Math.PI) / 2 + 0.785; return [Math.cos(a) * 1.17, Math.sin(a) * 1.17, 0.27]; })];
